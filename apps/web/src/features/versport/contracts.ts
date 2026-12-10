import type { Audience } from './routes';

export const presets = ['Athletic', 'Sport Tech', 'Future', 'Energy', 'Universal'] as const;
export type Preset = (typeof presets)[number];
export type ThemeMode = 'light' | 'dark';
export const eventFonts = ['Noto Sans Thai', 'Barlow Condensed', 'Inter'] as const;
export type EventFont = (typeof eventFonts)[number];

export interface EventTheme {
  preset: Preset;
  mode: ThemeMode;
  brand?: string;
  font?: EventFont;
  assets?: Partial<Record<'logo' | 'banner' | 'favicon', { name: string; src: string }>>;
}

export interface SportEvent {
  slug: string;
  title: string;
  shortTitle?: string;
  institution: string;
  startsAt?: string;
  endsAt?: string;
  teamLabel: string;
  theme: EventTheme;
  status: 'draft' | 'active' | 'pending' | 'suspended' | 'archived';
  visibility: 'public' | 'private';
}

export interface Entity {
  id: string;
  name: string;
}

export interface SetupRecords {
  news: Entity & {
    slug: string;
    category: string;
    summary: string;
    body: string;
    coverUrl?: string;
    status: 'draft' | 'scheduled' | 'published';
    publishedAt: string;
    pinned: boolean;
  };
  sports: Entity & {
    slug: string;
    description: string;
    venueId: string;
    active: boolean;
    quota: number;
    ruleUrl: string;
    imageUrl?: string;
  };
  divisions: Entity & {
    sportId: string;
    format: 'knockout' | 'round_robin' | 'group_knockout';
    scoreType: ScoreType;
    thirdPlace: 'single' | 'shared';
    tieBreakers?: string;
  };
  teams: Entity & { abbreviation: string; color: string; description: string; logoUrl?: string };
  entries: Entity & { teamId: string; divisionId: string; seed?: number };
  venues: Entity & { notes: string; latitude?: number; longitude?: number; mapUrl: string };
  members: Entity & {
    email: string;
    role: 'event_admin' | 'scorekeeper' | 'team_manager';
    active: boolean;
    sportIds: string[];
    teamId?: string;
  };
  accounts: Entity & { email: string; active: boolean; eventSlug?: string };
  placements: Entity & { divisionId: string; teamId: string; rank: 1 | 2 | 3 };
}

export type SetupKind = keyof SetupRecords;
export type MatchStatus = 'scheduled' | 'live' | 'finished' | 'postponed' | 'cancelled';
export type ResultStatus =
  'pending' | 'live_provisional' | 'submitted' | 'verified' | 'official' | 'disputed';
export type ScoreType = 'points' | 'sets' | 'time' | 'esports';
export type ScoreValue =
  | { type: 'points'; home: number; away: number }
  | { type: 'sets'; sets: { home: number; away: number }[] }
  | { type: 'time'; homeSeconds: number; awaySeconds: number }
  | { type: 'esports'; home: number; away: number; map: string };

export interface Match {
  id: string;
  divisionId: string;
  homeId: string;
  awayId: string;
  venueId: string;
  round: string;
  startsAt: string | null;
  updatedAt?: string;
  duration: number;
  matchStatus: MatchStatus;
  resultStatus: ResultStatus;
  score: ScoreValue | null;
  scoreDisplay: string | null;
  locked: boolean;
  version: number;
  exception?: 'walkover' | 'forfeit' | 'disqualified' | 'cancelled' | 'postponed';
  exceptionReason?: string;
  reportedBy?: string;
  verifiedBy?: string;
}

export interface BracketSlot {
  matchId: string;
  label: string;
  home: string;
  away: string;
  nextMatchId: string;
  nextSlot?: 'home' | 'away';
  loserNextMatchId?: string;
  loserNextSlot?: 'home' | 'away';
  bye?: boolean;
}

export interface MedalRow {
  teamId: string;
  team: string;
  rank: number;
  gold: number;
  silver: number;
  bronze: number;
}

export type PublicRecords = Pick<
  SetupRecords,
  'sports' | 'divisions' | 'teams' | 'venues' | 'news' | 'entries'
>;
export type EventData = { [K in keyof PublicRecords]: PublicRecords[K][] } & {
  event: SportEvent;
  matches: Match[];
  opponentNames?: Record<string, string>;
  bracket: BracketSlot[];
  medals: MedalRow[];
  medalsByDivision?: Record<string, MedalRow[]>;
};

export interface ManagementData extends EventData {
  members: SetupRecords['members'][];
  placements: SetupRecords['placements'][];
}

export interface Workspace {
  slug: string;
  audience: Exclude<Audience, 'auth' | 'public'>;
  label: string;
}

export interface Session {
  name: string;
  email: string;
  workspaces: Workspace[];
}

export interface MatchDraft {
  id?: string;
  divisionId: string;
  homeId: string;
  awayId: string;
  venueId: string;
  round: string;
  startsAt: string | null;
  duration: number;
  matchStatus: MatchStatus;
  exception?: Match['exception'];
  exceptionReason?: string;
}

export interface ImpactPreview {
  revision: number;
  affected: string[];
}

export type AdapterErrorCode =
  | 'UNAVAILABLE'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'CONFLICT'
  | 'UNKNOWN_OUTCOME';
export class AdapterError extends Error {
  constructor(
    public readonly code: AdapterErrorCode,
    message: string,
    public readonly fields: string[] = [],
  ) {
    super(message);
    this.name = 'AdapterError';
  }
}

// Frontend view and command interfaces are provisional until each transport contract reaches G2.
export interface VersportAdapter {
  directory(): Promise<SportEvent[]>;
  publicEvent(slug: string): Promise<EventData>;
  session(): Promise<Session | null>;
  signIn(email: string, password: string): Promise<Session>;
  signOut(): Promise<void>;
  recover(
    action: 'activate' | 'forgot-password' | 'reset-password' | 'change-password',
    fields: { email?: string; token?: string; password?: string; currentPassword?: string },
  ): Promise<void>;
  management(slug: string): Promise<ManagementData>;
  assigned(slug: string): Promise<EventData>;
  ownTeam(slug: string): Promise<EventData>;
  platform(): Promise<{ events: SportEvent[]; accounts: SetupRecords['accounts'][] }>;
  saveEvent(event: SportEvent, originalSlug?: string, cloneFrom?: string): Promise<void>;
  saveTheme(slug: string, theme: Pick<SportEvent, 'title' | 'teamLabel' | 'theme'>): Promise<void>;
  saveRecord<K extends SetupKind>(slug: string, kind: K, record: SetupRecords[K]): Promise<void>;
  removeRecord(slug: string, kind: SetupKind, id: string): Promise<void>;
  saveMatch(slug: string, draft: MatchDraft): Promise<void>;
  saveBracket(slug: string, divisionId: string, slots: BracketSlot[]): Promise<void>;
  saveScore(
    slug: string,
    command: { matchId: string; score: ScoreValue; version: number; commandId: string },
  ): Promise<void>;
  verify(slug: string, matchId: string, version: number): Promise<void>;
  previewUnlock(slug: string, matchId: string): Promise<ImpactPreview>;
  unlock(slug: string, matchId: string, revision: number, reason: string): Promise<void>;
}
