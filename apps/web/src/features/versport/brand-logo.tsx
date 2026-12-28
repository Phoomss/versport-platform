'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import manifest from '../../../public/brand/manifest.json';
import { brandLogoSizes } from './brand-logo-sizes';

export type BrandPalette = keyof typeof manifest.palettes;
type BrandVariant = keyof typeof manifest.palettes.athletic.variants;
type Surface = 'light' | 'dark';
type Appearance = Surface | 'auto';
type BrandAsset = { src: string; width: number; height: number };

interface BrandLogoProps {
  variant?: BrandVariant;
  appearance?: Appearance;
  palette?: BrandPalette;
  size?: keyof typeof brandLogoSizes;
  className?: string;
  alt?: string;
}

export function BrandLogoFallback({ alt }: { alt: string }) {
  return alt ? (
    <span className="max-w-full whitespace-normal text-sm font-bold [overflow-wrap:anywhere]">
      {alt}
    </span>
  ) : null;
}

function LogoImage({
  asset,
  fallback,
  alt,
}: {
  asset?: BrandAsset;
  fallback?: BrandAsset;
  alt: string;
}) {
  const [failedSources, setFailedSources] = useState<string[]>([]);
  const imageRef = useRef<HTMLImageElement>(null);
  const file = [asset, fallback].find((entry) => entry && !failedSources.includes(entry.src));

  function markFailed(src: string) {
    setFailedSources((sources) => (sources.includes(src) ? sources : [...sources, src]));
  }

  useEffect(() => {
    // An image can fail before React hydrates the server-rendered markup.
    const image = imageRef.current;
    if (file && image?.complete && !image.naturalWidth) markFailed(file.src);
  }, [file]);

  if (!file) return <BrandLogoFallback alt={alt} />;

  return (
    <img
      key={file.src}
      ref={imageRef}
      src={file.src}
      width={file.width}
      height={file.height}
      alt={alt}
      className="size-full object-contain object-left"
      onError={() => markFailed(file.src)}
    />
  );
}

export function BrandLogo({
  variant = 'horizontal',
  appearance = 'auto',
  palette = 'athletic',
  size = 'md',
  className,
  alt,
}: BrandLogoProps) {
  const athletic = manifest.palettes.athletic.variants;
  const family = manifest.palettes[palette]?.variants ?? athletic;
  const selected = family[variant];
  const fallback = athletic[variant] ?? athletic.horizontal;
  const height = brandLogoSizes[size];
  const light = selected?.light ?? fallback.light;
  const dark = selected?.dark ?? fallback.dark;
  const width = Math.ceil(height * Math.max(light.width / light.height, dark.width / dark.height));
  const label = alt ?? (variant === 'tagline' ? 'VERSPORT. Every Sport. Every Scale.' : 'VERSPORT');
  const surfaces: Surface[] = appearance === 'auto' ? ['light', 'dark'] : [appearance];

  return (
    <span
      className={cn('inline-flex max-w-full align-middle', className)}
      style={{ inlineSize: width, blockSize: height }}
      data-brand-variant={variant}
      data-brand-appearance={appearance}
    >
      {surfaces.map((surface) => (
        <span
          className={cn(
            'size-full items-center',
            appearance === 'auto'
              ? surface === 'light'
                ? '[display:var(--brand-logo-light-display,flex)]'
                : '[display:var(--brand-logo-dark-display,none)]'
              : 'flex',
          )}
          data-brand-surface={surface}
          key={surface}
        >
          <LogoImage asset={selected?.[surface]} fallback={fallback[surface]} alt={label} />
        </span>
      ))}
    </span>
  );
}
