import { Test } from '@nestjs/testing';
import sharp from 'sharp';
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
  startAt: null,
  status: 'finished',
  resultStatus: 'verified',
  isProvisional: true,
  version: 7,
  entries: [slot, { ...slot, slot: 2, entryId: 'away', teamName: 'ทีมสีน้ำเงิน' }],
  serverTime: '2026-12-24T00:00:00Z',
};

it('renders distinct Thai team names and preserves zero scores in the PNG', async () => {
  const getPublicLiveMatch = jest
    .fn()
    .mockResolvedValueOnce(match)
    .mockResolvedValueOnce({
      ...match,
      entries: [{ ...slot, teamName: 'ขขขข', scoreNumeric: null }, match.entries[1]],
    });
  const module = await Test.createTestingModule({
    providers: [SocialCardService, { provide: LiveStateService, useValue: { getPublicLiveMatch } }],
  }).compile();
  const service = module.get(SocialCardService);
  const original = await service.generateMatchSocialCardPng('pcnk', 'match');
  const changed = await service.generateMatchSocialCardPng('pcnk', 'match');

  expect(await sharp(original).metadata()).toMatchObject({
    format: 'png',
    width: 1200,
    height: 630,
  });
  const region = (buffer: Buffer, top: number, height: number) =>
    sharp(buffer).extract({ left: 104, top, width: 392, height }).raw().toBuffer();
  expect(await region(original, 282, 55)).not.toEqual(await region(changed, 282, 55));
  expect(await region(original, 348, 104)).not.toEqual(await region(changed, 348, 104));
});
