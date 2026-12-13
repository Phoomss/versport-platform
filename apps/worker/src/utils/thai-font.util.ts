import type { ConfigService } from '@nestjs/config';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export interface LoadedThaiFonts {
  regular: Buffer | null;
  bold: Buffer | null;
  regularPath: string | null;
}

/**
 * Resolves and loads SIL OFL Thai TrueType fonts (`Sarabun-Regular.ttf` / `Sarabun-Bold.ttf`)
 * for Zero-Chromium `pdf-lib` + `@pdf-lib/fontkit` rendering (FR-08.4, FR-12.2, Guardrail #1).
 */
export function loadThaiFonts(configService: ConfigService): LoadedThaiFonts {
  const envRegular = configService.get<string>('CERTIFICATE_FONT_REGULAR_PATH');
  const envBold = configService.get<string>('CERTIFICATE_FONT_BOLD_PATH');

  const candidateDirs = [
    resolve(__dirname, '../../assets/fonts'),
    join(process.cwd(), 'assets', 'fonts'),
    join(process.cwd(), 'apps', 'worker', 'assets', 'fonts'),
  ];

  const resolveFontPath = (explicitPath: string | undefined, filename: string): string | null => {
    if (explicitPath && existsSync(explicitPath)) {
      return explicitPath;
    }
    for (const dir of candidateDirs) {
      const candidate = join(dir, filename);
      if (existsSync(candidate)) {
        return candidate;
      }
    }
    return null;
  };

  const regularPath = resolveFontPath(envRegular, 'Sarabun-Regular.ttf');
  const boldPath = resolveFontPath(envBold, 'Sarabun-Bold.ttf');

  const regular = regularPath ? readFileSync(regularPath) : null;
  const bold = boldPath ? readFileSync(boldPath) : regular;

  return { regular, bold, regularPath };
}
