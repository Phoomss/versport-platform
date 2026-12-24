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

it('renders distinct Thai team names, preserves zero scores, and overlays team logos in 1080x1080 PNG', async () => {
  const logoPng = await sharp({
    create: { width: 120, height: 120, channels: 4, background: { r: 22, g: 163, b: 74, alpha: 1 } },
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
    });
  const storageMock = {
    extractPublicObjectKey: jest.fn((url?: string | null) =>
      url?.includes('/versport-public/') ? url.split('/versport-public/')[1]! : null,
    ),
    getObjectBuffer: jest.fn().mockResolvedValue(logoPng),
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
});
