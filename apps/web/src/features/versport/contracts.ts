import type { CompetitionTrack } from '@versport/shared';
import type { QualificationConfigV1, ScoringConfigV1, TieBreakerRulesV1 } from '@versport/shared';
import type { Audience } from './routes';
import type { MembersAdapter } from './event-admin/member-contracts';
import type { ScoreDetailV1, ThemeConfigV1 } from '@versport/shared';
import type { NewsCommand, NewsStatus, ThemeDraft } from './event-admin/contracts';

export const presets = ['Athletic', 'Sport Tech', 'Future', 'Energy', 'Universal'] as const;
export type Preset = (typeof presets)[number];
export type ThemeMode = 'light' | 'dark';
export const eventFonts = [
  'Noto Sans Thai',
  'Prompt',
  'Sarabun',
  'Barlow Condensed',
  'Inter',
] as const;
export type EventFont = (typeof eventFonts)[number];

export interface EventSocialCardSettings {
  backgroundMode: 'auto' | 'custom' | 'hero_banner' | 'solid';
  backgroundColor?: string;
  accentColor?: string;
  backgroundBlur: number;
  overlayOpacity: number;
  headerTitle?: string;
  headerSubtitle?: string;
  bannerLabel?: string;
  footerTagline?: string;
  showEventLogo: boolean;
  showTeamLogos: boolean;
  showVenue: boolean;
  showVersportBadge: boolean;
}

export interface EventTheme {
  preset: Preset;
  mode: ThemeMode;
  brand?: string;
  font?: EventFont;
  assets?: Partial<
    Record<
      'logo' | 'banner' | 'favicon' | 'socialCardLogo' | 'socialCardBg',
      { name: string; src: string }
    >
  >;
  socialCard?: EventSocialCardSettings;
  publishedColors?: Pick<
    ThemeConfigV1,
    'secondary_color' | 'accent_color' | 'background_color' | 'surface_color'
  >;
}

export interface SportEvent {
  slug: string;
  title: string;
  shortTitle?: string;
  institution: string;
  description?: string;
  startsAt?: string;
  endsAt?: string;
  registrationOpenAt?: string;
  registrationCloseAt?: string;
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
    status: NewsStatus;
    publishedAt: string;
    pinned: boolean;
    isTicker?: boolean;
    tickerExpiresAt?: string | null;
  };
  sports: Entity & {
    slug: string;
    sportCategory?: 'team' | 'individual';
    competitionTrack?: CompetitionTrack;
    description: string;
    venueId: string;
    active: boolean;
    quota?: number;
    minAthletesPerTeam?: number;
    maxAthletesPerTeam?: number;
    defaultMatchDurationMin?: number;
    contactInfo?: string;
    ruleUrl: string;
    rulebookMetadata?: { name: string; size: number };
    imageUrl?: string;
  };
  divisions: Entity & {
    sportId: string;
    format: 'knockout' | 'round_robin' | 'group_knockout' | 'ranking' | 'esports';
    scoreType: ScoreType;
    thirdPlace: 'single' | 'shared';
    tieBreakerRules?: TieBreakerRulesV1;
    scoringConfig?: ScoringConfigV1 | null;
    qualificationConfig?: QualificationConfigV1 | null;
  };
  teams: Entity & { abbreviation: string; color: string; description: string; logoUrl?: string };
  entries: Entity & {
    teamId: string;
    divisionId: string;
    athleteId?: string | null;
    seedNumber?: number | null;
    groupName?: string | null;
    status?: EntryStatus;
  };
  venues: Entity & {
    notes: string;
    latitude?: number | null;
    longitude?: number | null;
    mapUrl: string;
    googleMapsUrl?: string | null;
    qrCodeToken?: string;
  };
  members: Entity & {
    userId: string;
    username: string;
    email: string;
    role: 'event_admin' | 'scorekeeper' | 'team_manager';
    active: boolean;
    sportIds: string[];
    teamId?: string;
    invited?: boolean;
    protected?: boolean;
    accountActive?: boolean;
  };
  placements: Entity & {
    divisionId: string;
    teamId: string;
    rank: number;
    entryId?: string;
    medalType?: MedalType;
    points?: number;
  };
}

export type MedalType = 'gold' | 'silver' | 'bronze' | 'none';
export interface PlacementInput {
  entryId: string;
  rank: number;
  medalType: MedalType;
  points?: number;
}

export type SetupKind = keyof SetupRecords;
export type VenueDraft = Pick<SetupRecords['venues'], 'id'> &
  Partial<Omit<SetupRecords['venues'], 'id' | 'notes' | 'mapUrl'>> & {
    notes?: string | null;
    mapUrl?: string | null;
  };
export type SetupRecordInput<K extends SetupKind> = K extends 'venues'
  ? VenueDraft
  : SetupRecords[K];
export type EntryStatus = 'active' | 'withdrawn' | 'disqualified';
export type MatchStatus = 'scheduled' | 'live' | 'finished' | 'postponed' | 'cancelled';
export type ResultStatus =
  'pending' | 'live_provisional' | 'submitted' | 'verified' | 'official' | 'disputed';
export type ScoreType = 'points' | 'sets' | 'time' | 'esports';
export type ScoreValue =
  | { type: 'points'; home: number; away: number }
  | { type: 'sets'; sets: { home: number; away: number }[] }
  | { type: 'time'; homeSeconds: number; awaySeconds: number }
  | { type: 'esports'; home: number; away: number; map: string };

export interface RankedEntry {
  entryId: string;
  slot: number;
  teamId?: string;
  teamName?: string;
  scoreNumeric: number | null;
  rankPosition: number | null;
}

export interface Match {
  id: string;
  divisionId: string;
  homeId: string;
  awayId: string;
  venueId: string;
  round: string;
  roundNumber?: number;
  matchNumber?: number;
  entries?: (MatchSlot & { advancedFromMatchId?: string })[];
  bracketConfigured?: boolean;
  stage?: string | null;
  groupName?: string | null;
  isBye?: boolean;
  nextMatchId?: string | null;
  nextSlot?: number | null;
  loserNextMatchId?: string | null;
  loserNextSlot?: number | null;
  startsAt: string | null;
  updatedAt?: string;
  duration: number;
  matchStatus: MatchStatus;
  resultStatus: ResultStatus;
  score: ScoreValue | null;
  scoreDisplay: string | null;
  scoreSummary?: [number, number];
  rankedEntries?: RankedEntry[];
  locked: boolean;
  version: number;
  exception?: 'walkover' | 'forfeit' | 'disqualified' | 'cancelled' | 'postponed';
  exceptionReason?: string;
  reportedBy?: string;
  verifiedBy?: string;
  reportedById?: string;
  selfVerified?: boolean;
  winnerEntryId?: string;
  loserEntryId?: string;
  obsOverlayToken?: string;
  scoreEntryBlockedReason?: string;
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
  totalPoints: number;
}

export interface StandingRow {
  rank: number;
  teamName: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  points: number;
  needsManualTieBreak: boolean;
}

export type PublicRecords = Pick<
  SetupRecords,
  'sports' | 'divisions' | 'teams' | 'venues' | 'news' | 'entries'
>;
export interface PublicMediaItem {
  id: string;
  url: string;
  caption?: string | null;
  createdAt: string;
}

export type PublicDataSection =
  | 'sports'
  | 'venues'
  | 'teams'
  | 'news'
  | 'tickers'
  | 'media'
  | 'matches'
  | 'medals'
  | 'entries'
  | 'placements';

export type EventData = { [K in keyof PublicRecords]: PublicRecords[K][] } & {
  event: SportEvent;
  matches: Match[];
  opponentNames?: Record<string, string>;
  scorekeeperMembershipId?: string;
  bracket: BracketSlot[];
  medals: MedalRow[];
  medalsByDivision?: Record<string, MedalRow[]>;
  standingsByDivision?: Record<string, StandingRow[]>;
  placementsByDivision?: Record<string, SetupRecords['placements'][]>;
  tickers?: SetupRecords['news'][];
  media?: PublicMediaItem[];
  unavailableSections?: PublicDataSection[];
};

export interface ManagementData extends EventData {
  members: SetupRecords['members'][];
  placements: SetupRecords['placements'][];
}

export type TeamWorkspaceData = {
  event: Pick<SportEvent, 'slug' | 'title' | 'teamLabel' | 'theme' | 'status' | 'visibility'>;
  teamOptions: Entity[];
  teams: SetupRecords['teams'][];
  entries: Pick<SetupRecords['entries'], 'id' | 'divisionId'>[];
  divisions: (Pick<SetupRecords['divisions'], 'id' | 'name' | 'sportId'> &
    Partial<Pick<SetupRecords['divisions'], 'format' | 'scoreType' | 'thirdPlace'>>)[];
  sports: (Entity &
    Partial<
      Pick<
        SetupRecords['sports'],
        | 'sportCategory'
        | 'competitionTrack'
        | 'description'
        | 'venueId'
        | 'minAthletesPerTeam'
        | 'maxAthletesPerTeam'
        | 'ruleUrl'
        | 'contactInfo'
      >
    >)[];
  venues: Entity[];
  opponents: Record<string, Pick<SetupRecords['teams'], 'name' | 'logoUrl'>>;
  matches: Pick<
    Match,
    | 'id'
    | 'divisionId'
    | 'homeId'
    | 'awayId'
    | 'venueId'
    | 'round'
    | 'matchNumber'
    | 'startsAt'
    | 'matchStatus'
    | 'resultStatus'
    | 'scoreDisplay'
    | 'rankedEntries'
  >[];
  placements: Pick<SetupRecords['placements'], 'id' | 'divisionId' | 'rank' | 'medalType'>[];
  medals: MedalRow[];
};

export interface Workspace {
  slug: string;
  audience: Exclude<Audience, 'auth' | 'public'>;
  label: string;
  eventName?: string;
  institutionName?: string;
  eventStatus?: 'draft' | 'pending' | 'active' | 'suspended' | 'archived';
  teamName?: string | null;
  teamNames?: string[];
  assignedSports?: string[];
}

export interface Session {
  name: string;
  email: string;
  username?: string;
  isActive?: boolean;
  mustChangePassword?: boolean;
  mfaEnabled?: boolean;
  isSuperAdmin?: boolean;
  lastLoginAt?: string | null;
  passwordChangedAt?: string | null;
  workspaces: Workspace[];
}

export interface MatchSlot {
  entryId: string;
  slot: number;
}

export interface UpdateScheduleMatch {
  venueId?: string | null;
  roundNumber?: number;
  matchNumber?: number;
  startAt?: string | null;
  durationMinutes?: number;
  status?: MatchStatus;
  entries?: MatchSlot[];
  overrideConflict?: boolean;
  overrideReason?: string;
}

export interface CreateScheduleMatch extends UpdateScheduleMatch {
  divisionId: string;
  roundNumber: number;
  matchNumber: number;
}

export interface UpdateBracketMatch {
  roundNumber?: number;
  matchNumber?: number;
  stage?: string | null;
  groupName?: string | null;
  entries?: MatchSlot[];
  isBye?: boolean;
  nextMatchId?: string | null;
  nextSlot?: number | null;
  loserNextMatchId?: string | null;
  loserNextSlot?: number | null;
}

export interface CreateBracketMatch extends UpdateBracketMatch {
  divisionId: string;
  roundNumber: number;
  matchNumber: number;
}

export interface ImpactPreview {
  matchId: string;
  version: number;
  impactHash: string;
  downstreamMatches: Pick<Match, 'id' | 'round' | 'matchStatus' | 'resultStatus'>[];
  affectedPlacements: SetupRecords['placements'][];
}

export interface ResultCommand {
  version: number;
  client_request_id?: string;
  note?: string;
}

export interface ScoreEntryInput {
  entryId: string;
  scoreNumeric: number;
  scoreDisplay?: string | null;
  scoreDetail?: ScoreDetailV1 | null;
}

export interface ResultScoreCommand extends Omit<ResultCommand, 'note'> {
  entries: ScoreEntryInput[];
}

export interface ResultExceptionCommand {
  version: number;
  exceptionType: 'walkover' | 'dq' | 'cancelled' | 'postponed';
  reason: string;
  winnerEntryId?: string;
  disqualifiedEntryId?: string;
  newStartAt?: string | null;
  newVenueId?: string | null;
  overrideConflict?: boolean;
}

export interface UnlockCommand {
  version: number;
  expectedImpactHash: string;
  confirmCascade: true;
  reason: string;
  client_request_id?: string;
}

export type AdapterErrorCode =
  | 'UNAVAILABLE'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'CONFLICT'
  | 'RATE_LIMITED'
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
export interface VersportAdapter extends MembersAdapter {
  directory(): Promise<SportEvent[]>;
  publicEvent(slug: string): Promise<EventData>;
  management(slug: string): Promise<ManagementData>;
  listEntryParticipants?(slug: string, teamId: string): Promise<Entity[]>;
  assigned(slug: string, matchId?: string): Promise<EventData>;
  saveAssignedScore(slug: string, matchId: string, command: ResultScoreCommand): Promise<void>;
  submitAssignedResult(slug: string, matchId: string, command: ResultScoreCommand): Promise<void>;
  ownTeam(slug: string, teamId?: string): Promise<TeamWorkspaceData>;
  saveTheme(
    slug: string,
    theme: ThemeDraft,
    baseline: ThemeDraft,
    onAssetSaved?: (
      key: keyof NonNullable<EventTheme['assets']>,
      asset: NonNullable<NonNullable<EventTheme['assets']>[typeof key]>,
    ) => void,
  ): Promise<SportEvent>;
  saveNews(
    slug: string,
    newsId: string | undefined,
    command: NewsCommand,
    coverPreview?: string | null,
    onProgress?: (id: string, coverUrl?: string) => void,
  ): Promise<void>;
  deleteNews(slug: string, newsId: string): Promise<void>;
  takeNewsReceipt(slug: string): NewsStatus | 'deleted' | undefined;
  saveRecord<K extends SetupKind>(
    slug: string,
    kind: K,
    record: SetupRecordInput<K>,
  ): Promise<void>;
  removeRecord(slug: string, kind: SetupKind, id: string): Promise<void>;
  replacePlacements(
    slug: string,
    divisionId: string,
    placements: PlacementInput[],
    expectedPlacements: SetupRecords['placements'][],
  ): Promise<void>;
  createScheduleMatch(slug: string, command: CreateScheduleMatch): Promise<void>;
  updateScheduleMatch(slug: string, matchId: string, command: UpdateScheduleMatch): Promise<void>;
  createBracketMatch(slug: string, command: CreateBracketMatch): Promise<void>;
  updateBracketMatch(slug: string, matchId: string, command: UpdateBracketMatch): Promise<void>;
  saveProvisional(slug: string, matchId: string, command: ResultScoreCommand): Promise<void>;
  submitResult(slug: string, matchId: string, command: ResultScoreCommand): Promise<void>;
  verifyResult(slug: string, matchId: string, command: ResultCommand): Promise<void>;
  officializeResult(slug: string, matchId: string, command: ResultCommand): Promise<void>;
  recordResultException(
    slug: string,
    matchId: string,
    command: ResultExceptionCommand,
  ): Promise<void>;
  previewUnlock(slug: string, matchId: string): Promise<ImpactPreview>;
  unlock(slug: string, matchId: string, command: UnlockCommand): Promise<void>;
  rotateVenueQr?(slug: string, venueId: string): Promise<{ qrCodeToken: string }>;
  rotateMatchObsToken?(slug: string, matchId: string): Promise<{ obsOverlayToken: string }>;
}
