'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { AdapterError } from '../contracts';
import { Button, FormField, Input } from '../primitives';
import { imageSizeLabel, optimizeImage } from '../../../lib/optimize-image';

const imageTypes = ['image/png', 'image/jpeg', 'image/webp'] as const;

export async function validateDemoFile(file: File, allowed: readonly string[], byteLimit?: number) {
  const pdf = file.type === 'application/pdf';
  const maxBytes = byteLimit ?? (pdf ? 10 * 1024 * 1024 : 2_000_000);
  if (file.size === 0 || file.size > maxBytes || !allowed.includes(file.type))
    throw new AdapterError('VALIDATION', `ชนิดไฟล์ไม่รองรับหรือขนาดเกิน ${pdf ? 10 : 2} MB`);
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const prefix = new TextDecoder('ascii').decode(bytes);
  const valid = {
    'application/pdf': prefix.startsWith('%PDF-'),
    'image/png':
      bytes[0] === 0x89 &&
      prefix.slice(1, 4) === 'PNG' &&
      bytes[4] === 13 &&
      bytes[5] === 10 &&
      bytes[6] === 26 &&
      bytes[7] === 10,
    'image/jpeg': bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
    'image/webp': prefix.startsWith('RIFF') && prefix.slice(8, 12) === 'WEBP',
  };
  if (!valid[file.type as keyof typeof valid])
    throw new AdapterError('VALIDATION', 'เนื้อหาไฟล์ไม่ตรงกับชนิดที่เลือก');
}

export async function readDemoFile(file: File, allowed: readonly string[], byteLimit?: number) {
  await validateDemoFile(file, allowed, byteLimit);
  const prepared = file.type.startsWith('image/') ? await optimizeImage(file) : file;
  return readFileDataUrl(prepared);
}

function readFileDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new AdapterError('VALIDATION', 'อ่านไฟล์ไม่สำเร็จ'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

type ImagePreview = { name: string; src: string };

export function ImageField({
  label,
  compactTitle,
  asset,
  disabled,
  byteLimit,
  onChange,
  onReading,
}: {
  label: string;
  compactTitle?: string;
  asset?: ImagePreview;
  disabled?: boolean;
  byteLimit?: number;
  onChange: (asset?: ImagePreview) => void;
  onReading: (change: number) => void;
}) {
  const [error, setError] = useState('');
  const [reading, setReading] = useState(false);
  const [sizeInfo, setSizeInfo] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  async function select(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setError('');
    setSizeInfo('');
    setReading(true);
    onReading(1);
    try {
      await validateDemoFile(file, imageTypes, byteLimit);
      const prepared = await optimizeImage(file);
      const src = await readFileDataUrl(prepared);
      onChange({ name: prepared.name, src });
      setSizeInfo(imageSizeLabel(file.size, prepared.size));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'อ่านไฟล์ไม่สำเร็จ');
    } finally {
      input.value = '';
      setReading(false);
      onReading(-1);
    }
  }
  if (compactTitle) {
    return (
      <div className="vs-theme-asset grid min-w-0 content-start gap-[0.32rem]">
        <p className="vs-theme-field-label text-[0.9rem] font-[650]">{compactTitle}</p>
        <input
          ref={fileInput}
          className="sr-only"
          tabIndex={-1}
          type="file"
          aria-label={label}
          accept={imageTypes.join(',')}
          onChange={select}
          disabled={disabled || reading}
        />
        <div className="vs-theme-asset-row grid grid-cols-[48px_minmax(0,1fr)] items-start gap-[0.4rem] min-[521px]:max-[1180px]:grid-cols-1">
          <div className="vs-theme-asset-thumbnail grid size-12 place-items-center overflow-hidden rounded-lg border border-border bg-muted text-muted-foreground [&>img]:size-full [&>img]:object-contain">
            {asset?.src ? (
              <img src={asset.src} alt="" />
            ) : (
              <ImageIcon size={23} aria-hidden="true" />
            )}
          </div>
          <div className="vs-theme-asset-details grid min-w-0 content-start gap-[0.32rem] [&>small]:truncate [&_.vs-actions]:gap-1 [&_button]:flex-none [&_button]:px-[0.42rem] [&_button]:text-[0.78rem]">
            <small className="vs-muted" title={asset?.name}>
              {asset?.name ?? 'ยังไม่มีรูป'}
            </small>
            <div className="vs-actions">
              <Button
                disabled={disabled || reading}
                aria-label={`${asset ? 'เปลี่ยนไฟล์' : 'เลือกไฟล์'} ${compactTitle}`}
                onClick={() => fileInput.current?.click()}
              >
                {asset ? 'เปลี่ยนไฟล์' : 'เลือกไฟล์'}
              </Button>
              {asset && (
                <Button
                  disabled={disabled || reading}
                  aria-label={`ลบ${compactTitle}`}
                  onClick={() => {
                    setError('');
                    onChange(undefined);
                  }}
                >
                  ลบ
                </Button>
              )}
            </div>
          </div>
        </div>
        {reading && <small role="status">กำลังย่อและบีบอัดภาพ…</small>}
        {asset && sizeInfo && <small role="status">{sizeInfo}</small>}
        {error && (
          <small className="vs-field-error" role="alert">
            {error}
          </small>
        )}
      </div>
    );
  }
  return (
    <div className="vs-stack vs-ea-asset min-w-0 [&_input[type=file]]:text-sm">
      <FormField label={label} error={error || undefined}>
        <Input
          type="file"
          accept={imageTypes.join(',')}
          onChange={select}
          disabled={disabled || reading}
        />
      </FormField>
      {error && (
        <span className="sr-only" role="alert">
          {error}
        </span>
      )}
      {reading && <p role="status">กำลังย่อและบีบอัดภาพ…</p>}
      {asset && sizeInfo && (
        <p className="text-xs text-muted-foreground" role="status">
          {sizeInfo}
        </p>
      )}
      {asset && (
        <div className="vs-ea-asset-current flex flex-wrap items-center gap-x-2.5 gap-y-1.5 [&>img]:h-11 [&>img]:w-11 [&>img]:rounded-md [&>img]:border [&>img]:border-border [&>img]:object-contain">
          <img src={asset.src} alt="" width={44} height={44} />
          <span>{asset.name}</span>
          <Button
            disabled={disabled || reading}
            onClick={() => {
              setError('');
              onChange(undefined);
            }}
          >
            นำภาพออก
          </Button>
        </div>
      )}
    </div>
  );
}
