import { Injectable } from '@nestjs/common';
import { EventStatus, ResultStatus, type Prisma } from '@versport/database';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import type { PlatformReportQuery } from '../dto/platform-reports.schemas';
import type {
  PlatformEventReportRow,
  PlatformOverviewReport,
} from '../interfaces/platform-reports.interfaces';

/**
 * Platform Cross-Institution Analytics & Executive Report Service
 * (FR-16.1, PERM-PLT-01, ROLE-05 — Super Admin Only, Zero PII).
 */
@Injectable()
export class PlatformReportsService {
  constructor(private readonly prisma: TenantPrismaService) {}

  async getOverviewReport(query: PlatformReportQuery): Promise<PlatformOverviewReport> {
    const where: Prisma.EventWhereInput = {
      ...(query.status ? { status: query.status as EventStatus } : {}),
    };

    if (query.year !== undefined) {
      const yearStart = new Date(Date.UTC(query.year, 0, 1));
      const yearEnd = new Date(Date.UTC(query.year + 1, 0, 1));
      where.OR = [
        { startDate: { gte: yearStart, lt: yearEnd } },
        { AND: [{ startDate: null }, { createdAt: { gte: yearStart, lt: yearEnd } }] },
      ];
    }

    const events = await this.prisma.platform.event.findMany({
      where,
      select: {
        id: true,
        slug: true,
        name: true,
        institutionName: true,
        status: true,
        startDate: true,
        endDate: true,
        _count: {
          select: {
            teams: true,
            athletes: true,
            matches: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const eventIds = events.map((e) => e.id);
    const officialCountsByEventId = new Map<string, number>();

    if (eventIds.length > 0 && typeof this.prisma.platform.match?.groupBy === 'function') {
      const grouped = await this.prisma.platform.match.groupBy({
        by: ['eventId'],
        where: {
          eventId: { in: eventIds },
          resultStatus: ResultStatus.official,
        },
        _count: { _all: true },
      });
      for (const row of grouped) {
        officialCountsByEventId.set(row.eventId, row._count._all);
      }
    }

    const byStatus = { draft: 0, pending: 0, active: 0, suspended: 0, archived: 0 };
    const institutions = new Set<string>();
    let totalTeams = 0;
    let totalAthletes = 0;
    let totalMatches = 0;
    let officialMatches = 0;

    const rows: PlatformEventReportRow[] = events.map((ev) => {
      byStatus[ev.status] += 1;
      institutions.add(ev.institutionName.trim().toLowerCase());

      const teamsCount = ev._count?.teams ?? 0;
      const athletesCount = ev._count?.athletes ?? 0;
      const matchesCount = ev._count?.matches ?? 0;
      const officialCount = officialCountsByEventId.get(ev.id) ?? 0;

      totalTeams += teamsCount;
      totalAthletes += athletesCount;
      totalMatches += matchesCount;
      officialMatches += officialCount;

      const progressPercent =
        matchesCount > 0 ? Number(((officialCount / matchesCount) * 100).toFixed(1)) : 0;

      return {
        eventId: ev.id,
        slug: ev.slug,
        name: ev.name,
        institutionName: ev.institutionName,
        status: ev.status,
        startDate: ev.startDate ? ev.startDate.toISOString() : null,
        endDate: ev.endDate ? ev.endDate.toISOString() : null,
        teamsCount,
        athletesCount,
        matchesCount,
        officialMatchesCount: officialCount,
        progressPercent,
      };
    });

    const completionRatePercent =
      totalMatches > 0 ? Number(((officialMatches / totalMatches) * 100).toFixed(1)) : 0;

    return {
      generatedAt: new Date().toISOString(),
      filters: {
        year: query.year ?? null,
        status: (query.status as EventStatus | undefined) ?? null,
      },
      totals: {
        totalEvents: rows.length,
        totalInstitutions: institutions.size,
        byStatus,
        totalTeams,
        totalAthletes,
        totalMatches,
        officialMatches,
        completionRatePercent,
      },
      events: rows,
    };
  }

  formatReportAsCsv(report: PlatformOverviewReport): string {
    const header = [
      'Event ID',
      'Slug',
      'Event Name',
      'Institution',
      'Status',
      'Teams',
      'Athletes',
      'Matches',
      'Official Matches',
      'Progress (%)',
    ];
    const escape = (val: string | number | null): string => {
      const str = val === null ? '' : String(val);
      return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
    };

    const lines = [header.join(',')];
    for (const row of report.events) {
      lines.push(
        [
          row.eventId,
          row.slug,
          row.name,
          row.institutionName,
          row.status,
          row.teamsCount,
          row.athletesCount,
          row.matchesCount,
          row.officialMatchesCount,
          row.progressPercent,
        ]
          .map(escape)
          .join(','),
      );
    }
    return lines.join('\n');
  }
}
