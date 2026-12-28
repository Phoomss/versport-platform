import { Injectable, Optional } from '@nestjs/common';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { StorageService } from '../../../infrastructure/storage/storage.service';
import type { LiveMatchEntrySlot, LiveMatchStatePayload } from '../interfaces/realtime.interfaces';
import { LiveStateService } from './live-state.service';

const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1080;
const LEFT_TEAM_CX = 224;
const RIGHT_TEAM_CX = 856;
const CREST_CY = 536;
const LOGO_SIZE = 150;
const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const MAX_ASSET_BYTES = 5 * 1024 * 1024;
const DEFAULT_ACCENT = '#B4F02B';
const DEFAULT_WIRE_COLOR = '#A3E635';
const DEFAULT_BG_COLOR = '#0B0E0B';
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const fontDirectory = resolve(__dirname, '../../../../../worker/assets/fonts');

const THAI_MONTHS = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
] as const;

type TextBox = {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  size: number;
  color: string;
  bold?: boolean;
  align?: 'left' | 'center' | 'right';
};

type StatusPresentation = {
  headline: string;
  bannerPrefix: string;
  pillText: string;
  pillBg: string;
  pillFg: string;
};

type LoadedEventLogo = {
  data: Buffer;
  width: number;
  height: number;
};

function escapeMarkup(value: string): string {
  return value
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function sanitizeColor(hex: string | null | undefined, fallback: string): string {
  return hex && HEX_COLOR_RE.test(hex.trim()) ? hex.trim() : fallback;
}

function parseRgb(hex: string): [number, number, number] {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseRgb(hex).map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function pickContrastTextColor(bgHex: string): string {
  return relativeLuminance(bgHex) > 0.42 ? '#0B0E0B' : '#FFFFFF';
}

function ensureReadableOnDark(hex: string | null | undefined, fallback: string): string {
  const safe = sanitizeColor(hex, fallback);
  if (relativeLuminance(safe) >= 0.22) return safe;
  const [r, g, b] = parseRgb(safe).map((c) => Math.round(c + (255 - c) * 0.45));
  return `#${[r, g, b].map((c) => c!.toString(16).padStart(2, '0')).join('')}`;
}

function mixHex(hexA: string, hexB: string, weightB: number): string {
  const [r1, g1, b1] = parseRgb(hexA);
  const [r2, g2, b2] = parseRgb(hexB);
  const r = Math.round(r1 + (r2 - r1) * weightB);
  const g = Math.round(g1 + (g2 - g1) * weightB);
  const b = Math.round(b1 + (b2 - b1) * weightB);
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

function formatScoreValue(team: LiveMatchEntrySlot | undefined): string {
  if (team?.scoreDisplay?.trim()) return team.scoreDisplay.trim();
  if (team?.scoreNumeric !== null && team?.scoreNumeric !== undefined) {
    return String(team.scoreNumeric);
  }
  return '–';
}

function formatMatchYear(startAt: string | null): string {
  const date = startAt ? new Date(startAt) : new Date();
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
  }).format(safeDate);
}

function formatThaiDate(startAt: string | null): string | null {
  if (!startAt) return null;
  const date = new Date(startAt);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Bangkok',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  }).formatToParts(date);
  const day = parts.find((p) => p.type === 'day')?.value;
  const monthIdx = Number(parts.find((p) => p.type === 'month')?.value) - 1;
  const year = Number(parts.find((p) => p.type === 'year')?.value);
  const monthName = THAI_MONTHS[monthIdx];
  if (!day || !monthName || !Number.isFinite(year)) return null;
  return `${day} ${monthName} ${year + 543}`;
}

function extractBadgeCode(team: LiveMatchEntrySlot | undefined): string {
  const shortName = team?.shortName?.trim();
  if (shortName) {
    const parts = shortName
      .split('/')
      .map((part) => part.trim())
      .filter(Boolean);
    const code = parts.at(-1) ?? shortName;
    return code.slice(0, 8);
  }
  const name = team?.teamName.trim();
  if (name) return name.slice(0, 6);
  return 'TBD';
}

function resolveStatusPresentation(
  match: LiveMatchStatePayload,
  officialPillBg: string,
): StatusPresentation {
  switch (match.status) {
    case 'live':
      return {
        headline: 'LIVE NOW',
        bannerPrefix: 'LIVE MATCH',
        pillText: 'LIVE',
        pillBg: '#EF4444',
        pillFg: '#FFFFFF',
      };
    case 'scheduled':
      return {
        headline: 'MATCH DAY',
        bannerPrefix: 'MATCH SCHEDULE',
        pillText: 'UPCOMING',
        pillBg: '#334155',
        pillFg: '#F8FAFC',
      };
    case 'postponed':
      return {
        headline: 'POSTPONED',
        bannerPrefix: 'MATCH POSTPONED',
        pillText: 'POSTPONED',
        pillBg: '#475569',
        pillFg: '#F8FAFC',
      };
    case 'cancelled':
      return {
        headline: 'CANCELLED',
        bannerPrefix: 'MATCH CANCELLED',
        pillText: 'CANCELLED',
        pillBg: '#475569',
        pillFg: '#F8FAFC',
      };
    case 'finished':
    default:
      return match.isProvisional
        ? {
            headline: 'FULL TIME',
            bannerPrefix: 'MATCH RESULT',
            pillText: 'ผลไม่เป็นทางการ',
            pillBg: '#F59E0B',
            pillFg: '#0B0E0B',
          }
        : {
            headline: 'FULL TIME',
            bannerPrefix: 'MATCH RESULT',
            pillText: 'FINAL RESULT',
            pillBg: officialPillBg,
            pillFg: pickContrastTextColor(officialPillBg),
          };
  }
}

async function renderText(box: TextBox): Promise<sharp.OverlayOptions> {
  const weight = box.bold ? 'Bold' : 'Regular';
  const text = sharp({
    text: {
      text: `<span foreground="${box.color}">${escapeMarkup(box.text)}</span>`,
      font: `Sarabun ${weight} ${box.size}`,
      fontfile: resolve(fontDirectory, `Sarabun-${weight}.ttf`),
      rgba: true,
    },
  });
  const { data, info } = await text
    .resize({ width: box.width, height: box.height, fit: 'inside', withoutEnlargement: true })
    .png()
    .toBuffer({ resolveWithObject: true });

  const spare = box.width - info.width;
  const offset = box.align === 'left' ? 0 : box.align === 'right' ? spare : Math.floor(spare / 2);
  return {
    input: data,
    left: box.x + offset,
    top: box.y + Math.floor((box.height - info.height) / 2),
  };
}

function teamLabels(team: LiveMatchEntrySlot | undefined, cx: number): TextBox[] {
  const name = team?.teamName.trim() || 'รอยืนยันคู่แข่งขัน';
  const shortName = team?.shortName?.trim();
  const primary = shortName || name;
  return [
    {
      text: primary,
      x: cx - 160,
      y: 668,
      width: 320,
      height: 42,
      size: 28,
      color: '#FFFFFF',
      bold: true,
    },
    ...(shortName && shortName !== name
      ? [
          {
            text: name,
            x: cx - 170,
            y: 714,
            width: 340,
            height: 38,
            size: 20,
            color: '#CBD5E1',
          },
        ]
      : []),
  ];
}

function shieldCrestSvg(cx: number, cy: number, fill: string): string {
  const top = cy - 92;
  const midY = cy + 6;
  const bottom = cy + 92;
  const left = cx - 77;
  const right = cx + 77;
  return `
    <path d="M ${cx} ${top} L ${right} ${top + 28} V ${midY} C ${right} ${cy + 52} ${cx + 42} ${bottom - 14} ${cx} ${bottom} C ${cx - 42} ${bottom - 14} ${left} ${cy + 52} ${left} ${midY} V ${top + 28} Z"
          fill="${fill}" stroke="rgba(255,255,255,0.88)" stroke-width="4" stroke-linejoin="round"/>
  `;
}

function logoBackdropSvg(cx: number, cy: number, color: string): string {
  return `
    <circle cx="${cx}" cy="${cy}" r="94" fill="#F8FAFC" fill-opacity="0.96" stroke="${color}" stroke-width="5"/>
  `;
}

function teamNeonDefs(colorA: string, colorB: string): string {
  const neonCoreA = mixHex(colorA, '#FFFFFF', 0.28);
  const neonCoreB = mixHex(colorB, '#FFFFFF', 0.28);
  return `
    <radialGradient id="neon-ambient-a" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${colorA}" stop-opacity="0.48"/>
      <stop offset="34%" stop-color="${colorA}" stop-opacity="0.24"/>
      <stop offset="66%" stop-color="${colorA}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${colorA}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="neon-core-a" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${neonCoreA}" stop-opacity="0.62"/>
      <stop offset="46%" stop-color="${colorA}" stop-opacity="0.30"/>
      <stop offset="78%" stop-color="${colorA}" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="${colorA}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="neon-ambient-b" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${colorB}" stop-opacity="0.48"/>
      <stop offset="34%" stop-color="${colorB}" stop-opacity="0.24"/>
      <stop offset="66%" stop-color="${colorB}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${colorB}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="neon-core-b" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${neonCoreB}" stop-opacity="0.62"/>
      <stop offset="46%" stop-color="${colorB}" stop-opacity="0.30"/>
      <stop offset="78%" stop-color="${colorB}" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="${colorB}" stop-opacity="0"/>
    </radialGradient>
  `;
}

function backgroundSvg(options: {
  colorA: string;
  colorB: string;
  hasLogoA: boolean;
  hasLogoB: boolean;
  pillBg: string;
  hasCustomBackground: boolean;
  baseBgColor: string;
  overlayPct: number;
  accentColor: string;
  brandBadgeColor: string;
  showEventLogo: boolean;
  eventLogoPill: { width: number; height: number } | null;
  showVenue: boolean;
  showVersportBadge: boolean;
}): Buffer {
  const {
    colorA,
    colorB,
    hasLogoA,
    hasLogoB,
    pillBg,
    hasCustomBackground,
    baseBgColor,
    overlayPct,
    accentColor,
    brandBadgeColor,
    showEventLogo,
    eventLogoPill,
    showVenue,
    showVersportBadge,
  } = options;

  const midOpacity = overlayPct / 100;
  const topOpacity = Math.min(0.95, midOpacity + 0.1);
  const bottomOpacity = Math.min(0.95, midOpacity + 0.14);
  const solidMid =
    baseBgColor.toUpperCase() === DEFAULT_BG_COLOR
      ? '#131B11'
      : mixHex(baseBgColor, '#FFFFFF', 0.08);
  const solidGlow =
    baseBgColor.toUpperCase() === DEFAULT_BG_COLOR &&
    accentColor.toUpperCase() === DEFAULT_WIRE_COLOR
      ? '#4A6B22'
      : accentColor;

  const neonDefs = teamNeonDefs(colorA, colorB);

  const baseLayer = hasCustomBackground
    ? `
      <defs>
        <linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${baseBgColor}" stop-opacity="${topOpacity.toFixed(2)}"/>
          <stop offset="48%" stop-color="${baseBgColor}" stop-opacity="${midOpacity.toFixed(2)}"/>
          <stop offset="100%" stop-color="${baseBgColor}" stop-opacity="${bottomOpacity.toFixed(2)}"/>
        </linearGradient>
        <radialGradient id="accent-glow" cx="50%" cy="46%" r="58%">
          <stop offset="0%" stop-color="${accentColor}" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="${baseBgColor}" stop-opacity="0"/>
        </radialGradient>
        <clipPath id="pitch-clip">
          <rect x="0" y="254" width="${CARD_WIDTH}" height="${CARD_HEIGHT - 254}"/>
        </clipPath>
        ${neonDefs}
      </defs>
      <rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="url(#scrim)"/>
      <rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="url(#accent-glow)"/>
    `
    : `
      <defs>
        <linearGradient id="bg-base" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="${baseBgColor}"/>
          <stop offset="52%" stop-color="${solidMid}"/>
          <stop offset="100%" stop-color="${baseBgColor}"/>
        </linearGradient>
        <radialGradient id="olive-glow" cx="50%" cy="46%" r="58%">
          <stop offset="0%" stop-color="${solidGlow}" stop-opacity="0.38"/>
          <stop offset="65%" stop-color="${solidMid}" stop-opacity="0.20"/>
          <stop offset="100%" stop-color="${baseBgColor}" stop-opacity="0"/>
        </radialGradient>
        <clipPath id="pitch-clip">
          <rect x="0" y="254" width="${CARD_WIDTH}" height="${CARD_HEIGHT - 254}"/>
        </clipPath>
        ${neonDefs}
      </defs>
      <rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="url(#bg-base)"/>
      <rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="url(#olive-glow)"/>
    `;

  const headerLogoSection = !showEventLogo
    ? ''
    : eventLogoPill
      ? `<rect x="48" y="36" width="${eventLogoPill.width}" height="${eventLogoPill.height}" rx="18" fill="#FFFFFF" fill-opacity="0.14" stroke="#FFFFFF" stroke-opacity="0.24" stroke-width="1.5"/>`
      : `
        <rect x="52" y="44" width="72" height="72" rx="16" fill="${brandBadgeColor}"/>
        <path d="M 70 61 L 82 61 L 88 84 L 94 61 L 106 61 L 93 100 L 83 100 Z" fill="${pickContrastTextColor(brandBadgeColor)}"/>
      `;

  const venuePanel = showVenue
    ? `<rect x="66" y="804" width="948" height="116" rx="24" fill="#FFFFFF" fill-opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="1.5"/>`
    : '';

  const versportMark = showVersportBadge
    ? `<path d="M 812 990 L 824 990 L 833 1012 L 842 990 L 854 990 L 838 1024 L 828 1024 Z" fill="${brandBadgeColor}"/>`
    : '';

  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${CARD_HEIGHT}" viewBox="0 0 ${CARD_WIDTH} ${CARD_HEIGHT}">
      ${baseLayer}

      <!-- Stadium roof wireframe -->
      <g stroke="${accentColor}" stroke-opacity="0.16" stroke-width="1.5" fill="none">
        <path d="M 0 180 L 540 16 L 1080 180"/>
        <path d="M 0 232 L 540 52 L 1080 232"/>
        <path d="M 0 250 L 1080 250"/>
      </g>

      <!-- Subtle diagonal pitch grid lines -->
      <g clip-path="url(#pitch-clip)" stroke="${accentColor}" stroke-opacity="0.09" stroke-width="1.5">
        <line x1="-180" y1="1080" x2="210" y2="254"/>
        <line x1="-20" y1="1080" x2="370" y2="254"/>
        <line x1="140" y1="1080" x2="530" y2="254"/>
        <line x1="300" y1="1080" x2="690" y2="254"/>
        <line x1="460" y1="1080" x2="850" y2="254"/>
        <line x1="620" y1="1080" x2="1010" y2="254"/>
        <line x1="780" y1="1080" x2="1170" y2="254"/>
        <line x1="940" y1="1080" x2="1330" y2="254"/>
      </g>

      <!-- Soft neon team glows -->
      <circle cx="${LEFT_TEAM_CX}" cy="${CREST_CY + 24}" r="275" fill="url(#neon-ambient-a)"/>
      <circle cx="${LEFT_TEAM_CX}" cy="${CREST_CY}" r="158" fill="url(#neon-core-a)"/>
      <circle cx="${RIGHT_TEAM_CX}" cy="${CREST_CY + 24}" r="275" fill="url(#neon-ambient-b)"/>
      <circle cx="${RIGHT_TEAM_CX}" cy="${CREST_CY}" r="158" fill="url(#neon-core-b)"/>

      <!-- Banner oval ribbon -->
      <ellipse cx="540" cy="206" rx="506" ry="56" fill="#050805" fill-opacity="0.72" stroke="${accentColor}" stroke-opacity="0.24" stroke-width="1.5"/>

      <!-- Top-left event logo or fallback badge -->
      ${headerLogoSection}

      <!-- Team crests / logo halos -->
      ${hasLogoA ? logoBackdropSvg(LEFT_TEAM_CX, CREST_CY, colorA) : shieldCrestSvg(LEFT_TEAM_CX, CREST_CY, colorA)}
      ${hasLogoB ? logoBackdropSvg(RIGHT_TEAM_CX, CREST_CY, colorB) : shieldCrestSvg(RIGHT_TEAM_CX, CREST_CY, colorB)}

      <!-- Center status pill -->
      <rect x="418" y="640" width="244" height="48" rx="24" fill="${pillBg}"/>

      <!-- Bottom frosted metadata panel -->
      ${venuePanel}

      <!-- Footer divider & Versport V mark -->
      <line x1="66" y1="966" x2="1014" y2="966" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="1.5"/>
      ${versportMark}
    </svg>
  `);
}

/**
 * 1080x1080 customizable event-branded stadium social card. Uses each event's
 * social_card overrides (or falls back to event logo, hero banner, and theme colors).
 */
@Injectable()
export class SocialCardService {
  constructor(
    private readonly liveStateService: LiveStateService,
    @Optional() private readonly storageService?: StorageService,
  ) {}

  private async loadRawImage(
    url: string | null | undefined,
    maxBytes = MAX_ASSET_BYTES,
  ): Promise<Buffer | null> {
    const trimmed = url?.trim();
    if (!trimmed) return null;

    try {
      const objectKey = this.storageService?.extractPublicObjectKey(trimmed);
      if (objectKey && this.storageService) {
        return await this.storageService.getObjectBuffer(objectKey, 'public', maxBytes);
      }

      if (trimmed.startsWith('https://')) {
        const res = await fetch(trimmed, { signal: AbortSignal.timeout(2500) });
        if (!res.ok) return null;
        const contentLength = Number(res.headers.get('content-length') ?? '0');
        if (contentLength && contentLength > maxBytes) return null;
        const arrayBuf = await res.arrayBuffer();
        if (arrayBuf.byteLength > maxBytes) return null;
        return Buffer.from(arrayBuf);
      }

      return null;
    } catch {
      return null;
    }
  }

  private async loadTeamLogo(logoUrl: string | null | undefined): Promise<Buffer | null> {
    const rawBuffer = await this.loadRawImage(logoUrl, MAX_LOGO_BYTES);
    if (!rawBuffer) return null;

    try {
      return await sharp(rawBuffer)
        .resize(LOGO_SIZE, LOGO_SIZE, {
          fit: 'contain',
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
        .png()
        .toBuffer();
    } catch {
      return null;
    }
  }

  private async loadEventLogo(logoUrl: string | null | undefined): Promise<LoadedEventLogo | null> {
    const rawBuffer = await this.loadRawImage(logoUrl, MAX_LOGO_BYTES);
    if (!rawBuffer) return null;

    try {
      const { data, info } = await sharp(rawBuffer)
        .resize({ width: 220, height: 80, fit: 'inside', withoutEnlargement: true })
        .png()
        .toBuffer({ resolveWithObject: true });
      return { data, width: info.width, height: info.height };
    } catch {
      return null;
    }
  }

  private async loadEventBackground(
    heroBannerUrl: string | null | undefined,
    blur: number,
    overlayPct: number,
  ): Promise<Buffer | null> {
    const rawBuffer = await this.loadRawImage(heroBannerUrl, MAX_ASSET_BYTES);
    if (!rawBuffer) return null;

    try {
      let pipeline = sharp(rawBuffer).resize(CARD_WIDTH, CARD_HEIGHT, {
        fit: 'cover',
        position: 'centre',
      });
      if (blur > 0) {
        pipeline = pipeline.blur(blur);
      }
      const brightness = Math.max(0.32, 1 - (overlayPct / 100) * 0.55);
      return await pipeline.modulate({ brightness, saturation: 1.08 }).png().toBuffer();
    } catch {
      return null;
    }
  }

  async generateMatchSocialCardPng(slug: string, matchId: string): Promise<Buffer> {
    const match = await this.liveStateService.getPublicLiveMatch(slug, matchId);
    const [teamA, teamB] = match.entries;
    const sc = match.eventSocialCard ?? null;

    const showEventLogo = sc?.show_event_logo !== false;
    const showTeamLogos = sc?.show_team_logos !== false;
    const showVenue = sc?.show_venue !== false;
    const showVersportBadge = sc?.show_versport_badge !== false;

    const bgMode = sc?.background_mode ?? 'auto';
    const bgSourceUrl =
      bgMode === 'solid'
        ? null
        : bgMode === 'hero_banner'
          ? match.eventHeroBannerUrl
          : bgMode === 'custom'
            ? (sc?.background_url ?? null)
            : (sc?.background_url ?? match.eventHeroBannerUrl);
    const eventLogoSourceUrl = showEventLogo ? (sc?.logo_url ?? match.eventLogoUrl) : null;

    const bgBlur = Math.min(24, Math.max(0, sc?.background_blur ?? 8));
    const overlayPct = Math.min(90, Math.max(0, sc?.overlay_opacity ?? 62));

    const [logoA, logoB, eventLogo, eventBackground] = await Promise.all([
      showTeamLogos ? this.loadTeamLogo(teamA?.logoUrl) : Promise.resolve(null),
      showTeamLogos ? this.loadTeamLogo(teamB?.logoUrl) : Promise.resolve(null),
      this.loadEventLogo(eventLogoSourceUrl),
      this.loadEventBackground(bgSourceUrl, bgBlur, overlayPct),
    ]);

    const baseBgColor = sanitizeColor(sc?.background_color, DEFAULT_BG_COLOR);
    const officialPillBg = sanitizeColor(
      sc?.accent_color || match.eventThemePrimaryColor,
      DEFAULT_ACCENT,
    );
    const wireAccent = sanitizeColor(
      sc?.accent_color || match.eventThemePrimaryColor,
      DEFAULT_WIRE_COLOR,
    );
    const subtitleColor = ensureReadableOnDark(
      sc?.accent_color || match.eventThemeAccentColor || match.eventThemePrimaryColor,
      DEFAULT_ACCENT,
    );

    const status = resolveStatusPresentation(match, officialPillBg);
    const matchYear = formatMatchYear(match.startAt);
    const formattedDate = formatThaiDate(match.startAt);
    const hasScores =
      (teamA?.scoreNumeric !== null && teamA?.scoreNumeric !== undefined) ||
      Boolean(teamA?.scoreDisplay?.trim()) ||
      (teamB?.scoreNumeric !== null && teamB?.scoreNumeric !== undefined) ||
      Boolean(teamB?.scoreDisplay?.trim());
    const centerScoreText =
      match.status === 'scheduled' && !hasScores
        ? 'VS'
        : `${formatScoreValue(teamA)} : ${formatScoreValue(teamB)}`;

    const stagePart = match.stage ? ` (${match.stage})` : '';
    const infoLine1 = `${match.sportName} ${match.divisionName}  •  รอบ ${match.roundNumber}  •  แมตช์ ${match.matchNumber}${stagePart}`;
    const infoLine2 = [formattedDate, match.venueName?.trim() || 'รอยืนยันสนาม']
      .filter(Boolean)
      .join('  •  ');

    const eventLogoPill =
      showEventLogo && eventLogo
        ? { width: eventLogo.width + 24, height: Math.max(76, eventLogo.height + 16) }
        : null;
    const headerTextX = !showEventLogo ? 52 : eventLogoPill ? 48 + eventLogoPill.width + 20 : 144;
    const headerTextWidth = 1032 - headerTextX;

    const headerTitle =
      sc?.header_title?.trim() || match.eventName?.trim() || match.eventSlug.toUpperCase();
    const headerSubtitle =
      sc?.header_subtitle?.trim() ||
      match.institutionName?.trim() ||
      'UNIVERSITY SPORTS COMPETITION';
    const bannerPrefix = sc?.banner_label?.trim() || status.bannerPrefix;
    const footerTagline = sc?.footer_tagline?.trim() || 'EVERY SPORT. EVERY SCALE.';

    const boxes: TextBox[] = [
      {
        text: headerTitle,
        x: headerTextX,
        y: 44,
        width: headerTextWidth,
        height: 36,
        size: 22,
        color: '#E2E8F0',
        align: 'left',
      },
      {
        text: headerSubtitle,
        x: headerTextX,
        y: 80,
        width: headerTextWidth,
        height: 38,
        size: 24,
        color: '#FFFFFF',
        bold: true,
        align: 'left',
      },
      {
        text: `${bannerPrefix}  •  ${matchYear}`,
        x: 140,
        y: 185,
        width: 800,
        height: 42,
        size: 23,
        color: '#F1F5F9',
      },
      {
        text: status.headline,
        x: 80,
        y: 282,
        width: 920,
        height: 94,
        size: 76,
        color: '#FFFFFF',
        bold: true,
      },
      {
        text: `${match.sportName}  •  ${match.divisionName}`,
        x: 120,
        y: 380,
        width: 840,
        height: 42,
        size: 26,
        color: subtitleColor,
        bold: true,
      },
      {
        text: centerScoreText,
        x: 348,
        y: 482,
        width: 384,
        height: 144,
        size: 114,
        color: '#FFFFFF',
        bold: true,
      },
      {
        text: status.pillText,
        x: 426,
        y: 640,
        width: 228,
        height: 48,
        size: 20,
        color: status.pillFg,
        bold: true,
      },
      ...(!logoA
        ? [
            {
              text: extractBadgeCode(teamA),
              x: LEFT_TEAM_CX - 72,
              y: CREST_CY - 30,
              width: 144,
              height: 56,
              size: 32,
              color: '#FFFFFF',
              bold: true,
            },
          ]
        : []),
      ...(!logoB
        ? [
            {
              text: extractBadgeCode(teamB),
              x: RIGHT_TEAM_CX - 72,
              y: CREST_CY - 30,
              width: 144,
              height: 56,
              size: 32,
              color: '#FFFFFF',
              bold: true,
            },
          ]
        : []),
      ...teamLabels(teamA, LEFT_TEAM_CX),
      ...teamLabels(teamB, RIGHT_TEAM_CX),
      ...(showVenue
        ? [
            {
              text: infoLine1,
              x: 96,
              y: 818,
              width: 888,
              height: 42,
              size: 24,
              color: '#F8FAFC',
              bold: true,
            },
            {
              text: infoLine2,
              x: 96,
              y: 864,
              width: 888,
              height: 42,
              size: 22,
              color: '#CBD5E1',
            },
          ]
        : []),
      {
        text: footerTagline,
        x: 66,
        y: 990,
        width: 480,
        height: 34,
        size: 19,
        color: '#94A3B8',
        align: 'left',
      },
      ...(showVersportBadge
        ? [
            {
              text: 'versport',
              x: 864,
              y: 984,
              width: 150,
              height: 42,
              size: 30,
              color: '#FFFFFF',
              bold: true,
              align: 'right' as const,
            },
          ]
        : []),
    ];

    const textLayers = await Promise.all(boxes.map(renderText));
    const eventLogoLayer: sharp.OverlayOptions[] =
      showEventLogo && eventLogo && eventLogoPill
        ? [
            {
              input: eventLogo.data,
              left: 48 + 12,
              top: 36 + Math.floor((eventLogoPill.height - eventLogo.height) / 2),
            },
          ]
        : [];
    const logoLayers: sharp.OverlayOptions[] = [
      ...(logoA
        ? [{ input: logoA, left: LEFT_TEAM_CX - LOGO_SIZE / 2, top: CREST_CY - LOGO_SIZE / 2 }]
        : []),
      ...(logoB
        ? [{ input: logoB, left: RIGHT_TEAM_CX - LOGO_SIZE / 2, top: CREST_CY - LOGO_SIZE / 2 }]
        : []),
    ];

    const svgBuffer = backgroundSvg({
      colorA: sanitizeColor(teamA?.colorHex, '#DB2777'),
      colorB: sanitizeColor(teamB?.colorHex, '#D97706'),
      hasLogoA: Boolean(logoA),
      hasLogoB: Boolean(logoB),
      pillBg: status.pillBg,
      hasCustomBackground: Boolean(eventBackground),
      baseBgColor,
      overlayPct,
      accentColor: wireAccent,
      brandBadgeColor: officialPillBg,
      showEventLogo,
      eventLogoPill,
      showVenue,
      showVersportBadge,
    });

    if (eventBackground) {
      return sharp(eventBackground)
        .composite([{ input: svgBuffer }, ...eventLogoLayer, ...logoLayers, ...textLayers])
        .png({ compressionLevel: 6 })
        .toBuffer();
    }

    return sharp(svgBuffer)
      .composite([...eventLogoLayer, ...logoLayers, ...textLayers])
      .png({ compressionLevel: 6 })
      .toBuffer();
  }
}
