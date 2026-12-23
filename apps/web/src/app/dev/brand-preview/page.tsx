import { notFound } from 'next/navigation';
import {
  BrandLogo,
  BrandLogoFallback,
  type BrandPalette,
} from '@/features/versport/brand-logo';
import { brandLogoSizes } from '@/features/versport/brand-logo-sizes';
import { ThemeScope } from '@/features/versport/theme-scope';

const variants = ['emblem', 'horizontal', 'stacked', 'wordmark', 'tagline'] as const;
const palettes: { id: BrandPalette; label: string }[] = [
  { id: 'athletic', label: 'Athletic' },
  { id: 'sport-tech', label: 'Sport Tech' },
  { id: 'future', label: 'Future' },
  { id: 'energy', label: 'Energy' },
  { id: 'universal', label: 'Universal' },
  { id: 'monochrome', label: 'Monochrome' },
];
const sizes = Object.keys(brandLogoSizes) as (keyof typeof brandLogoSizes)[];

export default function BrandPreviewPage() {
  if (process.env.NODE_ENV !== 'development') notFound();

  return (
    <main id="main-content" className="mx-auto max-w-7xl space-y-8 px-4 py-8">
      <h1 className="text-2xl font-bold">VERSPORT brand assets</h1>
      {(['light', 'dark'] as const).map((mode) => (
        <ThemeScope
          key={mode}
          theme={{ preset: 'Athletic', mode }}
          className="space-y-6 rounded-2xl border border-border bg-background p-4 text-foreground sm:p-6"
        >
          <h2 className="text-xl font-bold capitalize">{mode} backgrounds</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {palettes.map(({ id, label }) => (
              <section key={id} className="space-y-3 rounded-xl border border-border bg-card p-4">
                <h3 className="font-semibold">{label}</h3>
                <dl className="space-y-3">
                  {variants.map((variant) => (
                    <div key={variant} className="grid grid-cols-[5rem_minmax(0,1fr)] items-center">
                      <dt className="text-sm">{variant}</dt>
                      <dd>
                        <BrandLogo
                          palette={id}
                          variant={variant}
                          size={variant === 'tagline' ? 'xl' : variant === 'stacked' ? 'lg' : 'sm'}
                        />
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
          <section className="space-y-3">
            <h3 className="font-semibold">Sizes</h3>
            <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {sizes.map((size) => (
                <div key={size} className="min-w-0 rounded-xl border border-border bg-card p-3">
                  <dt className="text-sm">
                    {size} · {brandLogoSizes[size]} px
                  </dt>
                  <dd>
                    <BrandLogo size={size} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="space-y-3">
            <h3 className="font-semibold">Missing asset fallbacks</h3>
            <p className="text-sm">Missing palette artwork uses Athletic in the same appearance.</p>
            <BrandLogo appearance={mode} size="sm" />
            <p className="text-sm">
              If the Athletic file also fails to load, the logo displays its text alternative.
            </p>
            <BrandLogoFallback alt="VERSPORT" />
          </section>
        </ThemeScope>
      ))}
    </main>
  );
}
