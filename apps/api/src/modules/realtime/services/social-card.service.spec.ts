import { Test } from '@nestjs/testing';
import sharp from 'sharp';
import { StorageService } from '../../../infrastructure/storage/storage.service';
import type { LiveMatchEntrySlot, LiveMatchStatePayload } from '../interfaces/realtime.interfaces';
import { LiveStateService } from './live-state.service';
import { SocialCardService } from './social-card.service';

const slot: LiveMatchEntrySlot = {
  slot: 1,
  entryId: 'home',
  teamId: 'home',
  teamName: 'กกกก',
  shortName: 'ทด. / DEMO',
  colorHex: '#DB2777',
  logoUrl: null,
  scoreNumeric: 0,
  scoreDisplay: null,
  scoreDetail: null,
  outcome: null,
  rankPosition: null,
};

const match: LiveMatchStatePayload = {
  matchId: 'match',
  eventId: 'event',
  eventSlug: 'pcnk',
  eventName: 'พ.จ.น.ก. สัมพันธ์ ครั้งที่ 47',
  institutionName: 'มหาวิทยาลัยราชภัฏนครปฐม',
  divisionId: 'division',
  divisionName: 'รุ่นทั่วไป <A> & <B>',
  sportId: 'sport',
  sportName: 'ฟุตบอล',
  venueId: 'venue',
  venueName: 'สนามฟุตบอล มหาวิทยาลัยราชภัฏนครปฐม',
  roundNumber: 2,
  matchNumber: 2,
  stage: null,
  groupName: null,
  startAt: '2026-12-24T10:00:00Z',
  status: 'finished',
  resultStatus: 'verified',
  isProvisional: true,
  version: 7,
  entries: [slot, { ...slot, slot: 2, entryId: 'away', teamName: 'ทีมสีน้ำเงิน' }],
  serverTime: '2026-12-24T00:00:00Z',
};

it('renders distinct Thai team names, preserves zero scores, and overlays team and event branding in 1080x1080 PNG', async () => {
  const logoPng = await sharp({
    create: {
      width: 120,
      height: 120,
      channels: 4,
      background: { r: 22, g: 163, b: 74, alpha: 1 },
    },
  })
    .png()
    .toBuffer();
  const eventLogoPng = await sharp({
    create: {
      width: 180,
      height: 64,
      channels: 4,
      background: { r: 244, g: 52, b: 154, alpha: 1 },
    },
  })
    .png()
    .toBuffer();
  const heroBgPng = await sharp({
    create: { width: 400, height: 200, channels: 3, background: { r: 29, g: 78, b: 216 } },
  })
    .png()
    .toBuffer();

  const getPublicLiveMatch = jest
    .fn()
    .mockResolvedValueOnce(match)
    .mockResolvedValueOnce({
      ...match,
      entries: [{ ...slot, teamName: 'ขขขข', scoreNumeric: null }, match.entries[1]],
    })
    .mockResolvedValueOnce({
      ...match,
      entries: [
        { ...slot, logoUrl: 'http://localhost:9000/versport-public/events/e1/teams/logos/a.webp' },
        match.entries[1],
      ],
    })
    .mockResolvedValueOnce({
      ...match,
      eventLogoUrl: 'http://localhost:9000/versport-public/events/e1/branding/logo/logo.webp',
      eventHeroBannerUrl: 'http://localhost:9000/versport-public/events/e1/branding/hero/bg.webp',
      eventThemePrimaryColor: '#F4349A',
      eventThemeAccentColor: '#F59E0B',
    })
    .mockResolvedValueOnce({
      ...match,
      eventLogoUrl: 'http://localhost:9000/versport-public/events/e1/branding/logo/logo.webp',
      eventHeroBannerUrl: 'http://localhost:9000/versport-public/events/e1/branding/hero/bg.webp',
      entries: [
        { ...slot, logoUrl: 'http://localhost:9000/versport-public/events/e1/teams/logos/a.webp' },
        match.entries[1],
      ],
      eventSocialCard: {
        background_mode: 'solid',
        background_color: '#1E1B4B',
        accent_color: '#38BDF8',
        background_blur: 0,
        overlay_opacity: 40,
        header_title: 'CUSTOM HEADER TITLE',
        header_subtitle: 'CUSTOM SUBTITLE',
        banner_label: 'GRAND FINAL',
        footer_tagline: 'CUSTOM TAGLINE',
        show_event_logo: true,
        show_team_logos: false,
        show_venue: false,
        show_versport_badge: false,
      },
    });
  const storageMock = {
    extractPublicObjectKey: jest.fn((url?: string | null) =>
      url?.includes('/versport-public/') ? url.split('/versport-public/')[1]! : null,
    ),
    getObjectBuffer: jest.fn(async (key: string) => {
      if (key.includes('branding/logo')) return eventLogoPng;
      if (key.includes('branding/hero')) return heroBgPng;
      return logoPng;
    }),
  };

  const module = await Test.createTestingModule({
    providers: [
      SocialCardService,
      { provide: LiveStateService, useValue: { getPublicLiveMatch } },
      { provide: StorageService, useValue: storageMock },
    ],
  }).compile();
  const service = module.get(SocialCardService);
  const original = await service.generateMatchSocialCardPng('pcnk', 'match');
  const changed = await service.generateMatchSocialCardPng('pcnk', 'match');
  const withLogo = await service.generateMatchSocialCardPng('pcnk', 'match');
  const withEventBrand = await service.generateMatchSocialCardPng('pcnk', 'match');
  const withCustomOverrides = await service.generateMatchSocialCardPng('pcnk', 'match');

  expect(await sharp(original).metadata()).toMatchObject({
    format: 'png',
    width: 1080,
    height: 1080,
  });
  const region = (buffer: Buffer, left: number, top: number, width: number, height: number) =>
    sharp(buffer).extract({ left, top, width, height }).raw().toBuffer();

  expect(await region(original, 54, 714, 340, 38)).not.toEqual(
    await region(changed, 54, 714, 340, 38),
  );
  expect(await region(original, 348, 482, 384, 144)).not.toEqual(
    await region(changed, 348, 482, 384, 144),
  );
  expect(storageMock.getObjectBuffer).toHaveBeenCalledWith(
    'events/e1/teams/logos/a.webp',
    'public',
    2 * 1024 * 1024,
  );
  expect(await region(original, 149, 461, 150, 150)).not.toEqual(
    await region(withLogo, 149, 461, 150, 150),
  );
  expect(await region(original, 48, 36, 220, 84)).not.toEqual(
    await region(withEventBrand, 48, 36, 220, 84),
  );
  expect(await region(original, 10, 270, 120, 120)).not.toEqual(
    await region(withEventBrand, 10, 270, 120, 120),
  );
  // Custom overrides: solid background, hidden venue panel, hidden versport badge, team crest fallback
  expect(await region(withEventBrand, 10, 270, 120, 120)).not.toEqual(
    await region(withCustomOverrides, 10, 270, 120, 120),
  );
  expect(await region(withEventBrand, 810, 980, 210, 50)).not.toEqual(
    await region(withCustomOverrides, 810, 980, 210, 50),
  );
  expect(await region(withLogo, 149, 461, 150, 150)).not.toEqual(
    await region(withCustomOverrides, 149, 461, 150, 150),
  );
});
