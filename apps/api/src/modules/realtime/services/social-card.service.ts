import { Injectable } from '@nestjs/common';
import { resolve } from 'node:path';
import sharp from 'sharp';
import type { LiveMatchEntrySlot, LiveMatchStatePayload } from '../interfaces/realtime.interfaces';
import { LiveStateService } from './live-state.service';

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const fontDirectory = resolve(__dirname, '../../../../../worker/assets/fonts');
const matchStatusLabels: Record<LiveMatchStatePayload['status'], string> = {
  scheduled: 'รอแข่งขัน',
  live: 'กำลังแข่งขัน',
  finished: 'จบการแข่งขัน',
  postponed: 'เลื่อนการแข่งขัน',
  cancelled: 'ยกเลิกการแข่งขัน',
};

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

function teamText(team: LiveMatchEntrySlot | undefined, x: number): TextBox[] {
  const name = team?.teamName.trim() || 'รอยืนยันคู่แข่งขัน';
  const shortName = team?.shortName?.trim();
  const score = team?.scoreDisplay?.trim() || String(team?.scoreNumeric ?? '–');
  const width = 392;
  return [
    ...(shortName && shortName !== name
      ? [{ text: shortName, x, y: 236, width, height: 46, size: 24, color: '#CBD5E1', bold: true }]
      : []),
    { text: name, x, y: 282, width, height: 55, size: 32, color: '#F8FAFC', bold: true },
    { text: score, x, y: 348, width, height: 104, size: 104, color: '#FFFFFF', bold: true },
  ];
}

function backgroundSvg(colorA: string, colorB: string, badgeFill: string): Buffer {
  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0F172A"/>
          <stop offset="100%" stop-color="#1E293B"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#bg)"/>
      <rect x="40" y="36" width="1120" height="558" rx="24" fill="#111827" stroke="#334155" stroke-width="2"/>
      <rect x="910" y="68" width="210" height="44" rx="22" fill="${badgeFill}"/>
      <line x1="80" y1="172" x2="1120" y2="172" stroke="#334155" stroke-width="1.5"/>
      <rect x="80" y="210" width="440" height="270" rx="18" fill="#1E293B"/>
      <rect x="80" y="210" width="440" height="14" rx="7" fill="${colorA}"/>
      <circle cx="600" cy="345" r="44" fill="#0F172A" stroke="#475569" stroke-width="2"/>
      <rect x="680" y="210" width="440" height="270" rx="18" fill="#1E293B"/>
      <rect x="680" y="210" width="440" height="14" rx="7" fill="${colorB}"/>
      <line x1="80" y1="518" x2="1120" y2="518" stroke="#334155" stroke-width="1.5"/>
    </svg>
  `);
}

/**
 * 1200x630 social card. Use bundled Sarabun through libvips/Pango so the glyphs
 * and Thai marks render even when the API container has no system fonts.
 */
@Injectable()
export class SocialCardService {
  constructor(private readonly liveStateService: LiveStateService) {}

  async generateMatchSocialCardPng(slug: string, matchId: string): Promise<Buffer> {
    const match = await this.liveStateService.getPublicLiveMatch(slug, matchId);
    const [teamA, teamB] = match.entries;
    const badge = match.isProvisional ? 'ผลไม่เป็นทางการ' : 'ผลทางการ';
    const badgeFill = match.isProvisional ? '#92400E' : '#166534';
    const boxes: TextBox[] = [
      {
        text: `${match.eventSlug.toUpperCase()} · รอบ ${match.roundNumber} · แมตช์ ${match.matchNumber}${match.stage ? ` (${match.stage})` : ''}`,
        x: 80,
        y: 69,
        width: 798,
        height: 35,
        size: 23,
        color: '#94A3B8',
        align: 'left',
      },
      {
        text: `${match.sportName} · ${match.divisionName}`,
        x: 80,
        y: 105,
        width: 798,
        height: 49,
        size: 38,
        color: '#F8FAFC',
        bold: true,
        align: 'left',
      },
      {
        text: badge,
        x: 926,
        y: 68,
        width: 178,
        height: 44,
        size: 21,
        color: '#FFFFFF',
        bold: true,
      },
      {
        text: matchStatusLabels[match.status],
        x: 910,
        y: 116,
        width: 210,
        height: 34,
        size: 19,
        color: '#CBD5E1',
      },
      ...teamText(teamA, 104),
      { text: 'VS', x: 564, y: 309, width: 72, height: 72, size: 28, color: '#E2E8F0', bold: true },
      ...teamText(teamB, 704),
      {
        text: match.venueName?.trim() || 'รอยืนยันสนาม',
        x: 80,
        y: 535,
        width: 763,
        height: 41,
        size: 22,
        color: '#CBD5E1',
        align: 'left',
      },
      {
        text: 'VERSPORT',
        x: 920,
        y: 535,
        width: 200,
        height: 41,
        size: 22,
        color: '#94A3B8',
        bold: true,
        align: 'right',
      },
    ];

    const layers = await Promise.all(boxes.map(renderText));
    return sharp(
      backgroundSvg(
        sanitizeColor(teamA?.colorHex, '#3B82F6'),
        sanitizeColor(teamB?.colorHex, '#EF4444'),
        badgeFill,
      ),
    )
      .composite(layers)
      .png({ compressionLevel: 6 })
      .toBuffer();
  }
}
