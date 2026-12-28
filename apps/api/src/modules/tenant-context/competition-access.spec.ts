import { competitionAccess, resultAccess } from './competition-access';
import type {
  EventMembershipContext,
  ResolvedEventContext,
} from './interfaces/tenant-context.interfaces';

describe('Competition access', () => {
  const actor = { id: 'current', isSuperAdmin: false };
  const event: ResolvedEventContext = {
    id: 'one',
    slug: 'demo',
    name: 'Demo',
    institutionName: 'QA',
    status: 'active',
    isPublic: false,
  };
  const scorer: EventMembershipContext = {
    id: 'membership',
    userId: actor.id,
    eventId: event.id,
    role: 'scorekeeper',
    assignedSportIds: ['football'],
    teamId: null,
    isActive: true,
  };
  const manager: EventMembershipContext = {
    ...scorer,
    id: 'manager',
    role: 'team_manager',
    teamId: 'red',
    assignedSportIds: [],
  };

  it('does not accept inactive, foreign-event or foreign-user grants', () => {
    const access = competitionAccess(event.id, actor, [
      { ...scorer, isActive: false },
      { ...manager, eventId: 'other' },
      { ...scorer, role: 'event_admin', userId: 'other' },
    ]);
    expect(access.admin).toBe(false);
    expect(access.sportIds).toEqual([]);
    expect(access.teamIds).toEqual([]);
    expect(access.where).not.toEqual({});
  });

  it('combines active teams and sports without granting administrator privileges', () => {
    const access = competitionAccess(event.id, actor, [
      scorer,
      manager,
      { ...manager, teamId: 'blue' },
      { ...scorer, assignedSportIds: ['tennis'] },
    ]);
    expect(access.admin).toBe(false);
    expect(access.sportIds).toEqual(['football', 'tennis']);
    expect(access.teamIds).toEqual(['red', 'blue']);
    expect(access.where.OR).toHaveLength(2);
  });

  it('keeps event administrators and the existing platform override unrestricted', () => {
    expect(competitionAccess(event.id, actor, [{ ...scorer, role: 'event_admin' }]).admin).toBe(
      true,
    );
    expect(competitionAccess(event.id, { ...actor, isSuperAdmin: true }, []).where).toEqual({});
  });

  it('only exposes full results to ordinary members for published active or archived events', () => {
    expect(resultAccess(event, actor, [manager]).fullResults).toBe(false);
    for (const status of ['draft', 'pending', 'suspended', 'active', 'archived'] as const) {
      expect(resultAccess({ ...event, status, isPublic: true }, actor, [scorer]).fullResults).toBe(
        status === 'active' || status === 'archived',
      );
    }
  });
});
