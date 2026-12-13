import { Injectable } from '@nestjs/common';
import sharp from 'sharp';
import type { LiveMatchStatePayload } from '../interfaces/realtime.interfaces';
import { LiveStateService } from './live-state.service';

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sanitizeColor(hex: string | null | undefined, fallback: string): string {
  if (hex && HEX_COLOR_RE.test(hex.trim())) {
    return hex.trim();
  }
  return fallback;
}

function truncateLabel(value: string, maxLen: number): string {
  const trimmed = value.trim();
  if (trimmed.length <= maxLen) return trimmed;
  return `${trimmed.slice(0, maxLen - 1)}…`;
}

/**
 * Server-Side Match Result Social Card Generator (FR-09.2, BR-007, Guardrail #1 Zero-Chromium).
 * Renders a 1200x630 OpenGraph / Social Share PNG using pure SVG + `sharp` (libvips).
 */
@Injectable()
export class SocialCardService {
  constructor(private readonly liveStateService: LiveStateService) {}

  async generateMatchSocialCardPng(slug: string, matchId: string): Promise<Buffer> {
    const match = await this.liveStateService.getPublicLiveMatch(slug, matchId);
    const svg = this.buildSocialCardSvg(match);
    return sharp(Buffer.from(svg, 'utf8')).png({ compressionLevel: 6 }).toBuffer();
  }

  buildSocialCardSvg(match: LiveMatchStatePayload): string {
    const teamA = match.entries[0];
    const teamB = match.entries[1];

    const nameA = escapeXml(truncateLabel(teamA?.teamName ?? 'TBD', 24));
    const nameB = escapeXml(truncateLabel(teamB?.teamName ?? 'TBD', 24));
    const shortA = escapeXml(truncateLabel(teamA?.shortName ?? teamA?.teamName ?? 'TBD', 10));
    const shortB = escapeXml(truncateLabel(teamB?.shortName ?? teamB?.teamName ?? 'TBD', 10));
    const colorA = sanitizeColor(teamA?.colorHex, '#3B82F6');
    const colorB = sanitizeColor(teamB?.colorHex, '#EF4444');

    const scoreA = escapeXml(
      teamA?.scoreDisplay ??
        (teamA?.scoreNumeric !== null && teamA?.scoreNumeric !== undefined
          ? String(teamA.scoreNumeric)
          : '-'),
    );
    const scoreB = escapeXml(
      teamB?.scoreDisplay ??
        (teamB?.scoreNumeric !== null && teamB?.scoreNumeric !== undefined
          ? String(teamB.scoreNumeric)
          : '-'),
    );

    const headerTitle = escapeXml(truncateLabel(`${match.sportName} · ${match.divisionName}`, 52));
    const subTitle = escapeXml(
      truncateLabel(
        `${match.eventSlug.toUpperCase()}  |  ROUND ${match.roundNumber} · MATCH #${match.matchNumber}${match.stage ? ` (${match.stage})` : ''}`,
        68,
      ),
    );
    const venueLabel = escapeXml(
      truncateLabel(match.venueName ?? 'Official Competition Venue', 44),
    );

    const badgeText = match.isProvisional ? 'PROVISIONAL' : 'OFFICIAL RESULT';
    const badgeFill = match.isProvisional ? '#D97706' : '#16A34A';
    const statusLabel = escapeXml(match.status.toUpperCase());

    return [
      '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">',
      '  <defs>',
      '    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">',
      '      <stop offset="0%" stop-color="#0F172A"/>',
      '      <stop offset="100%" stop-color="#1E293B"/>',
      '    </linearGradient>',
      '  </defs>',
      '  <rect width="1200" height="630" fill="url(#bg)"/>',
      '  <rect x="40" y="36" width="1120" height="558" rx="24" fill="#111827" stroke="#334155" stroke-width="2"/>',
      // Top bar
      `  <text x="80" y="96" fill="#94A3B8" font-family="sans-serif" font-size="22" font-weight="600">${subTitle}</text>`,
      `  <text x="80" y="142" fill="#F8FAFC" font-family="sans-serif" font-size="36" font-weight="700">${headerTitle}</text>`,
      // Official / Provisional pill (BR-007)
      `  <rect x="910" y="68" width="210" height="44" rx="22" fill="${badgeFill}"/>`,
      `  <text x="1015" y="97" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="18" font-weight="700">${badgeText}</text>`,
      // Status tag
      `  <text x="1015" y="140" text-anchor="middle" fill="#CBD5E1" font-family="sans-serif" font-size="16" font-weight="600">STATUS: ${statusLabel}</text>`,
      // Divider
      '  <line x1="80" y1="172" x2="1120" y2="172" stroke="#334155" stroke-width="1.5"/>',
      // Team A card
      '  <rect x="80" y="210" width="440" height="270" rx="18" fill="#1E293B"/>',
      `  <rect x="80" y="210" width="440" height="14" rx="7" fill="${colorA}"/>`,
      `  <text x="300" y="278" text-anchor="middle" fill="#94A3B8" font-family="sans-serif" font-size="22" font-weight="700">${shortA}</text>`,
      `  <text x="300" y="318" text-anchor="middle" fill="#F8FAFC" font-family="sans-serif" font-size="28" font-weight="700">${nameA}</text>`,
      `  <text x="300" y="438" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="108" font-weight="800">${scoreA}</text>`,
      // VS emblem
      '  <circle cx="600" cy="345" r="44" fill="#0F172A" stroke="#475569" stroke-width="2"/>',
      '  <text x="600" y="356" text-anchor="middle" fill="#E2E8F0" font-family="sans-serif" font-size="28" font-weight="800">VS</text>',
      // Team B card
      '  <rect x="680" y="210" width="440" height="270" rx="18" fill="#1E293B"/>',
      `  <rect x="680" y="210" width="440" height="14" rx="7" fill="${colorB}"/>`,
      `  <text x="900" y="278" text-anchor="middle" fill="#94A3B8" font-family="sans-serif" font-size="22" font-weight="700">${shortB}</text>`,
      `  <text x="900" y="318" text-anchor="middle" fill="#F8FAFC" font-family="sans-serif" font-size="28" font-weight="700">${nameB}</text>`,
      `  <text x="900" y="438" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="108" font-weight="800">${scoreB}</text>`,
      // Footer
      '  <line x1="80" y1="518" x2="1120" y2="518" stroke="#334155" stroke-width="1.5"/>',
      `  <text x="80" y="562" fill="#94A3B8" font-family="sans-serif" font-size="20">Venue: ${venueLabel}</text>`,
      '  <text x="1120" y="562" text-anchor="end" fill="#64748B" font-family="sans-serif" font-size="20" font-weight="700">VERSPORT PLATFORM</text>',
      '</svg>',
    ].join('\n');
  }
}
