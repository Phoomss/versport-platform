import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { ERROR_CODES } from '@versport/shared';

export type FileValidationProfile = 'image' | 'pdf' | 'evidence';

export interface ValidatedFileMetadata {
  mimeType: string;
  extension: string;
  sizeBytes: number;
}

interface ProfileRule {
  maxBytes: number;
  allowedMimes: ReadonlySet<string>;
}

const PROFILE_RULES: Record<FileValidationProfile, ProfileRule> = {
  // FR-01.2 / FR-02.2 / NFR-02: Source images <= 2MB (compressed later to WebP <= 300KB)
  image: {
    maxBytes: 2 * 1024 * 1024,
    allowedMimes: new Set(['image/png', 'image/jpeg', 'image/webp']),
  },
  // FR-03.1: Sport rulebook PDFs <= 10MB
  pdf: {
    maxBytes: 10 * 1024 * 1024,
    allowedMimes: new Set(['application/pdf']),
  },
  // FR-11.2: Dispute evidence (images or PDF) <= 5MB
  evidence: {
    maxBytes: 5 * 1024 * 1024,
    allowedMimes: new Set(['image/png', 'image/jpeg', 'image/webp', 'application/pdf']),
  },
};

const TEXT_BASED_FORBIDDEN_PATTERNS = [
  /^\s*<\s*svg\b/i,
  /^\s*<\?xml\b[\s\S]*<\s*svg\b/i,
  /^\s*<\s*(!doctype\s+html|html|script)\b/i,
];

interface DetectedFileType {
  mime: string;
  ext: string;
}

/**
 * Magic-Bytes File Validator (SRS-IF-SW-03, DEC-SEC-004, NFR-03, SRS-ERR-01).
 *
 * Never trusts client-provided `Content-Type` or filename extension. Inspects raw binary magic bytes
 * using `file-type` (with a deterministic binary signature fallback for CommonJS/test runtimes)
 * and strictly rejects SVG, HTML, scripts, and executables.
 */
@Injectable()
export class FileValidationService {
  async validateBuffer(
    buffer: Buffer,
    profile: FileValidationProfile,
    maxBytesOverride?: number,
  ): Promise<ValidatedFileMetadata> {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Uploaded file is empty',
        details: [{ field: 'file', code: 'EMPTY_FILE', message: 'File buffer cannot be empty' }],
      });
    }

    const rule = PROFILE_RULES[profile];
    const maxBytes = maxBytesOverride ?? rule.maxBytes;

    if (buffer.length > maxBytes) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: `File size exceeds the maximum allowed limit of ${Math.floor(maxBytes / (1024 * 1024))}MB`,
        details: [
          {
            field: 'file',
            code: 'FILE_TOO_LARGE',
            message: `Received ${buffer.length} bytes; maximum is ${maxBytes} bytes`,
          },
        ],
      });
    }

    // Explicitly reject text-based SVG/HTML/script payloads even if spoofed as image/png
    const headUtf8 = buffer.subarray(0, 512).toString('utf8');
    if (TEXT_BASED_FORBIDDEN_PATTERNS.some((pattern) => pattern.test(headUtf8))) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'SVG and HTML uploads are prohibited for security reasons',
        details: [
          {
            field: 'file',
            code: 'FORBIDDEN_FILE_TYPE',
            message: 'Executable or scriptable markup files are not allowed',
          },
        ],
      });
    }

    const detected = await this.detectMagicBytes(buffer);
    if (!detected || !rule.allowedMimes.has(detected.mime)) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Unsupported or invalid file content (magic-byte check failed)',
        details: [
          {
            field: 'file',
            code: 'INVALID_MAGIC_BYTES',
            message: `Allowed MIME types for ${profile}: ${Array.from(rule.allowedMimes).join(', ')}`,
          },
        ],
      });
    }

    return {
      mimeType: detected.mime,
      extension: detected.ext,
      sizeBytes: buffer.length,
    };
  }

  private async detectMagicBytes(buffer: Buffer): Promise<DetectedFileType | null> {
    const signatureResult = this.detectKnownBinarySignature(buffer);
    try {
      // Dynamic ESM import avoids CommonJS `ERR_REQUIRE_ESM` for `file-type` v19+
      const dynamicImport = new Function('specifier', 'return import(specifier)') as (
        specifier: string,
      ) => Promise<{
        fileTypeFromBuffer: (buf: Uint8Array) => Promise<DetectedFileType | undefined>;
      }>;
      const mod = await dynamicImport('file-type');
      const result = await mod.fileTypeFromBuffer(buffer);
      if (result) {
        return { mime: result.mime, ext: result.ext };
      }
      return signatureResult;
    } catch {
      return signatureResult;
    }
  }

  private detectKnownBinarySignature(buffer: Buffer): DetectedFileType | null {
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    ) {
      return { mime: 'image/png', ext: 'png' };
    }

    // JPEG: FF D8 FF
    if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
      return { mime: 'image/jpeg', ext: 'jpg' };
    }

    // WebP: RIFF....WEBP
    if (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
      return { mime: 'image/webp', ext: 'webp' };
    }

    // PDF: %PDF-
    if (buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-') {
      return { mime: 'application/pdf', ext: 'pdf' };
    }

    return null;
  }
}
