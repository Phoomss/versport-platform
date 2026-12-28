import { themeConfigV1Schema } from '@versport/shared';
import type { EventTheme, SportEvent } from './contracts';
import type { PublicEventProfile } from './public-event-api';
import { contrastText } from './theme';

type AssetSlot = Extract<keyof NonNullable<EventTheme['assets']>, 'logo' | 'banner' | 'favicon'>;
const brandingSlots: Record<AssetSlot, string> = {
  logo: 'logo',
  banner: 'hero_banner',
  favicon: 'favicon',
};

// The public bucket URL is supplied by deployment. Local MinIO matches the Backend example.
function publicAssetBase(): string | undefined {
  const configured = process.env.NEXT_PUBLIC_VERSPORT_PUBLIC_ASSET_BASE;
  if (!configured) return;
  try {
    const url = new URL(configured);
    if (url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash) {
      return url.href.replace(/\/$/, '');
    }
  } catch {
    // An invalid optional base leaves the published images unavailable.
  }
  return undefined;
}

function brandingAsset(value: string | null, id: string, slot: AssetSlot) {
  if (!value) return;
  const bases = [publicAssetBase()];
  if (process.env.NODE_ENV !== 'production') {
    bases.push('http://localhost:9000/versport-public', 'http://127.0.0.1:9000/versport-public');
  }
  for (const base of bases) {
    if (!base) continue;
    const prefix = `${base}/events/${id}/branding/${brandingSlots[slot]}/`;
    const file = value.slice(prefix.length);
    if (
      value.startsWith(prefix) &&
      /^[a-z0-9-]+\.(?:webp|png|jpe?g|ico)$/i.test(file) &&
      file === file.trim()
    ) {
      return { name: slot, src: value };
    }
  }
  return undefined;
}

export interface PublishedEvent extends SportEvent {
  id: string;
  status: PublicEventProfile['status'];
  timezone: string;
}

export function mapPublicEvent(profile: PublicEventProfile): PublishedEvent {
  const config = themeConfigV1Schema.safeParse(profile.themeConfig);
  return {
    id: profile.id,
    slug: profile.slug,
    title: profile.name,
    institution: profile.institutionName,
    description: profile.description ?? undefined,
    teamLabel: profile.teamLabel,
    startsAt: profile.startDate ?? undefined,
    endsAt: profile.endDate ?? undefined,
    registrationOpenAt: profile.registrationOpenAt ?? undefined,
    registrationCloseAt: profile.registrationCloseAt ?? undefined,
    status: profile.status,
    visibility: 'public',
    timezone: profile.timezone,
    theme: {
      preset: 'Athletic',
      // Match the existing Event Admin mode derived from the configured background.
      mode:
        config.success && contrastText(config.data.background_color) === '#FFFFFF'
          ? 'dark'
          : 'light',
      brand: config.success ? config.data.primary_color : undefined,
      font:
        config.success && config.data.font_family === 'Noto Sans Thai'
          ? 'Noto Sans Thai'
          : undefined,
      publishedColors: config.success ? config.data : undefined,
      assets: {
        logo: brandingAsset(profile.logoUrl, profile.id, 'logo'),
        banner: brandingAsset(profile.heroBannerUrl, profile.id, 'banner'),
        favicon: brandingAsset(profile.faviconUrl, profile.id, 'favicon'),
      },
    },
  };
}
