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
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const fontDirectory = resolve(__dirname, '../../../../../worker/assets/fonts');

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

function resolveStatusPresentation(match: LiveMatchStatePayload): StatusPresentation {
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
            pillBg: '#B4F02B',
            pillFg: '#0B0E0B',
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
  // 154x184 classic shield centered around (cx, cy)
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
    <circle cx="${cx}" cy="${cy}" r="110" fill="${color}" fill-opacity="0.24"/>
    <circle cx="${cx}" cy="${cy}" r="95" fill="#F8FAFC" fill-opacity="0.95" stroke="${color}" stroke-width="6"/>
  `;
}

function backgroundSvg(options: {
  colorA: string;
  colorB: string;
  hasLogoA: boolean;
  hasLogoB: boolean;
  pillBg: string;
}): Buffer {
  const { colorA, colorB, hasLogoA, hasLogoB, pillBg } = options;
  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${CARD_HEIGHT}" viewBox="0 0 ${CARD_WIDTH} ${CARD_HEIGHT}">
      <defs>
        <linearGradient id="bg-base" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="#0B0E0B"/>
          <stop offset="52%" stop-color="#131B11"/>
          <stop offset="100%" stop-color="#090C09"/>
        </linearGradient>
        <radialGradient id="olive-glow" cx="50%" cy="46%" r="58%">
          <stop offset="0%" stop-color="#4A6B22" stop-opacity="0.52"/>
          <stop offset="65%" stop-color="#223212" stop-opacity="0.24"/>
          <stop offset="100%" stop-color="#090C09" stop-opacity="0"/>
        </radialGradient>
        <clipPath id="pitch-clip">
          <rect x="0" y="254" width="${CARD_WIDTH}" height="${CARD_HEIGHT - 254}"/>
        </clipPath>
      </defs>

      <rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="url(#bg-base)"/>
      <rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="url(#olive-glow)"/>

      <!-- Stadium roof wireframe -->
      <g stroke="#A3E635" stroke-opacity="0.16" stroke-width="1.5" fill="none">
        <path d="M 0 180 L 540 16 L 1080 180"/>
        <path d="M 0 232 L 540 52 L 1080 232"/>
        <path d="M 0 250 L 1080 250"/>
      </g>

      <!-- Subtle diagonal pitch grid lines -->
      <g clip-path="url(#pitch-clip)" stroke="#A3E635" stroke-opacity="0.09" stroke-width="1.5">
        <line x1="-180" y1="1080" x2="210" y2="254"/>
        <line x1="-20" y1="1080" x2="370" y2="254"/>
        <line x1="140" y1="1080" x2="530" y2="254"/>
        <line x1="300" y1="1080" x2="690" y2="254"/>
        <line x1="460" y1="1080" x2="850" y2="254"/>
        <line x1="620" y1="1080" x2="1010" y2="254"/>
        <line x1="780" y1="1080" x2="1170" y2="254"/>
        <line x1="940" y1="1080" x2="1330" y2="254"/>
      </g>

      <!-- Angled translucent team spotlight panels -->
      <polygon points="0,420 402,448 370,760 0,746" fill="${colorA}" fill-opacity="0.18"/>
      <polygon points="1080,420 678,448 710,760 1080,746" fill="${colorB}" fill-opacity="0.18"/>

      <!-- Banner oval ribbon -->
      <ellipse cx="540" cy="206" rx="506" ry="56" fill="#050805" fill-opacity="0.72" stroke="#A3E635" stroke-opacity="0.22" stroke-width="1.5"/>

      <!-- Top-left Versport badge -->
      <rect x="52" y="44" width="72" height="72" rx="16" fill="#B4F02B"/>
      <path d="M 70 61 L 82 61 L 88 84 L 94 61 L 106 61 L 93 100 L 83 100 Z" fill="#0B0E0B"/>

      <!-- Team crests / logo halos -->
      ${hasLogoA ? logoBackdropSvg(LEFT_TEAM_CX, CREST_CY, colorA) : shieldCrestSvg(LEFT_TEAM_CX, CREST_CY, colorA)}
      ${hasLogoB ? logoBackdropSvg(RIGHT_TEAM_CX, CREST_CY, colorB) : shieldCrestSvg(RIGHT_TEAM_CX, CREST_CY, colorB)}

      <!-- Center status pill -->
      <rect x="418" y="640" width="244" height="48" rx="24" fill="${pillBg}"/>

      <!-- Bottom frosted metadata panel -->
      <rect x="66" y="804" width="948" height="116" rx="24" fill="#FFFFFF" fill-opacity="0.06" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1.5"/>

      <!-- Footer divider & Versport V mark -->
      <line x1="66" y1="966" x2="1014" y2="966" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="1.5"/>
      <path d="M 812 990 L 824 990 L 833 1012 L 842 990 L 854 990 L 838 1024 L 828 1024 Z" fill="#B4F02B"/>
    </svg>
  `);
}

/**
 * 1080x1080 stadium-style social card. Uses bundled Sarabun through libvips/Pango
 * so Thai glyphs render cleanly even when the API container has no system fonts.
 */
@Injectable()
export class SocialCardService {
  constructor(
    private readonly liveStateService: LiveStateService,
    @Optional() private readonly storageService?: StorageService,
  ) {}

  private async loadTeamLogo(logoUrl: string | null | undefined): Promise<Buffer | null> {
    const trimmed = logoUrl?.trim();
    if (!trimmed) return null;

    try {
      let rawBuffer: Buffer | null = null;
      const objectKey = this.storageService?.extractPublicObjectKey(trimmed);

      if (objectKey && this.storageService) {
        rawBuffer = await this.storageService.getObjectBuffer(objectKey, 'public', MAX_LOGO_BYTES);
      } else if (trimmed.startsWith('https://')) {
        const res = await fetch(trimmed, { signal: AbortSignal.timeout(2500) });
        if (res.ok) {
          const contentLength = Number(res.headers.get('content-length') ?? '0');
          if (!contentLength || contentLength <= MAX_LOGO_BYTES) {
            const arrayBuf = await res.arrayBuffer();
            if (arrayBuf.byteLength <= MAX_LOGO_BYTES) {
              rawBuffer = Buffer.from(arrayBuf);
            }
          }
        }
      }

      if (!rawBuffer) return null;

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

  async generateMatchSocialCardPng(slug: string, matchId: string): Promise<Buffer> {
    const match = await this.liveStateService.getPublicLiveMatch(slug, matchId);
    const [teamA, teamB] = match.entries;
    const [logoA, logoB] = await Promise.all([
      this.loadTeamLogo(teamA?.logoUrl),
      this.loadTeamLogo(teamB?.logoUrl),
    ]);

    const status = resolveStatusPresentation(match);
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

    const boxes: TextBox[] = [
      {
        text: match.eventName?.trim() || match.eventSlug.toUpperCase(),
        x: 144,
        y: 44,
        width: 880,
        height: 36,
        size: 22,
        color: '#E2E8F0',
        align: 'left',
      },
      {
        text: match.institutionName?.trim() || 'UNIVERSITY SPORTS COMPETITION',
        x: 144,
        y: 80,
        width: 880,
        height: 38,
        size: 24,
        color: '#FFFFFF',
        bold: true,
        align: 'left',
      },
      {
        text: `${status.bannerPrefix}  •  ${matchYear}`,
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
        color: '#B4F02B',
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
      {
        text: 'EVERY SPORT. EVERY SCALE.',
        x: 66,
        y: 990,
        width: 480,
        height: 34,
        size: 19,
        color: '#94A3B8',
        align: 'left',
      },
      {
        text: 'versport',
        x: 864,
        y: 984,
        width: 150,
        height: 42,
        size: 30,
        color: '#FFFFFF',
        bold: true,
        align: 'right',
      },
    ];

    const textLayers = await Promise.all(boxes.map(renderText));
    const logoLayers: sharp.OverlayOptions[] = [
      ...(logoA
        ? [{ input: logoA, left: LEFT_TEAM_CX - LOGO_SIZE / 2, top: CREST_CY - LOGO_SIZE / 2 }]
        : []),
      ...(logoB
        ? [{ input: logoB, left: RIGHT_TEAM_CX - LOGO_SIZE / 2, top: CREST_CY - LOGO_SIZE / 2 }]
        : []),
    ];

    return sharp(
      backgroundSvg({
        colorA: sanitizeColor(teamA?.colorHex, '#DB2777'),
        colorB: sanitizeColor(teamB?.colorHex, '#D97706'),
        hasLogoA: Boolean(logoA),
        hasLogoB: Boolean(logoB),
        pillBg: status.pillBg,
      }),
    )
      .composite([...logoLayers, ...textLayers])
      .png({ compressionLevel: 6 })
      .toBuffer();
  }
}
