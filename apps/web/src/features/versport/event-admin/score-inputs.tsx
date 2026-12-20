'use client';

import { ShadcnButton } from '@/components/ui/button';
import { Input } from '../primitives';
import { Card } from '@/components/ui/card';

import type { ScoreValue } from '../contracts';
import { Field } from '../ui';

function ScoreStepper({
  title,
  value,
  onChange,
  step = 1,
  decimal = step !== 1,
  compact = false,
}: {
  title: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  decimal?: boolean;
  compact?: boolean;
}) {
  const input = (
    <Input
      aria-label={title}
      type="number"
      min="0"
      step={decimal ? 'any' : '1'}
      required
      inputMode={decimal ? 'decimal' : 'numeric'}
      className={
        compact ? 'min-h-12' : 'min-h-16 w-full text-center text-3xl font-bold tabular-nums'
      }
      value={Number.isFinite(value) ? value : ''}
      onChange={(event) => onChange(event.target.value === '' ? NaN : event.target.valueAsNumber)}
    />
  );
  if (compact) return <Field label={title}>{input}</Field>;

  return (
    <Card asChild className="p-3 sm:p-6">
      <div className="grid min-w-0 content-start gap-3">
        <strong className="[overflow-wrap:anywhere]">{title}</strong>
        <div className="grid min-w-0 grid-cols-[64px_minmax(64px,1fr)_64px] items-center gap-2">
          <ShadcnButton
            variant="outline"
            className="min-h-16 min-w-[64px] px-0 text-2xl"
            type="button"
            aria-label={`ลดคะแนน ${title}`}
            disabled={!Number.isFinite(value) || value <= 0}
            onClick={() => onChange(Math.max(0, Number((value - step).toFixed(3))))}
          >
            −
          </ShadcnButton>
          {input}
          <ShadcnButton
            variant="default"
            className="min-h-16 min-w-[64px] px-0 text-2xl"
            type="button"
            aria-label={`เพิ่มคะแนน ${title}`}
            onClick={() => onChange(Number(((value || 0) + step).toFixed(3)))}
          >
            +
          </ShadcnButton>
        </div>
      </div>
    </Card>
  );
}

export function ScoreInputs({
  draft,
  setDraft,
  names,
  blankSets = true,
  maxSets = 32,
  compactSets = false,
  fieldControls = false,
}: {
  draft: ScoreValue;
  setDraft: (value: ScoreValue) => void;
  names: readonly [string, string];
  blankSets?: boolean;
  maxSets?: number;
  compactSets?: boolean;
  fieldControls?: boolean;
}) {
  return (
    <div
      className={
        fieldControls && draft.type !== 'sets'
          ? 'grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-3'
          : 'contents'
      }
    >
      {draft.type === 'sets' ? (
        <>
          {draft.sets.map((set, index) => (
            <fieldset
              key={index}
              className={
                compactSets && !fieldControls
                  ? 'm-0 grid min-w-0 grid-cols-2 gap-2 border-0 p-0'
                  : `m-0 grid min-w-0 gap-3 border-0 p-0 ${fieldControls ? 'grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))]' : ''}`
              }
            >
              <legend>เซต {index + 1}</legend>
              {(['home', 'away'] as const).map((side) => (
                <ScoreStepper
                  title={`${names[side === 'home' ? 0 : 1]} เซต ${index + 1}`}
                  key={side}
                  value={set[side]}
                  compact={compactSets && !fieldControls}
                  onChange={(value) =>
                    setDraft({
                      ...draft,
                      sets: draft.sets.map((current, j) =>
                        j === index ? { ...current, [side]: value } : current,
                      ),
                    })
                  }
                />
              ))}
            </fieldset>
          ))}
          <div className="flex flex-wrap gap-2">
            <ShadcnButton
              variant="ghost"
              className="min-h-12"
              type="button"
              disabled={draft.sets.length >= maxSets}
              onClick={() =>
                setDraft({
                  ...draft,
                  sets: [...draft.sets, { home: blankSets ? NaN : 0, away: blankSets ? NaN : 0 }],
                })
              }
            >
              เพิ่มเซต
            </ShadcnButton>
            <ShadcnButton
              variant="ghost"
              className="min-h-12"
              type="button"
              disabled={draft.sets.length < 2}
              onClick={() => setDraft({ ...draft, sets: draft.sets.slice(0, -1) })}
            >
              ลบเซตสุดท้าย
            </ShadcnButton>
          </div>
        </>
      ) : draft.type === 'time' ? (
        (['homeSeconds', 'awaySeconds'] as const).map((key, i) => (
          <ScoreStepper
            key={key}
            title={`${names[i]} (วินาที)`}
            step={0.1}
            value={draft[key]}
            onChange={(value) => setDraft({ ...draft, [key]: value })}
          />
        ))
      ) : (
        (['home', 'away'] as const).map((key) => (
          <ScoreStepper
            key={key}
            decimal={blankSets && draft.type === 'points'}
            title={names[key === 'home' ? 0 : 1]}
            value={draft[key]}
            onChange={(value) => setDraft({ ...draft, [key]: value })}
          />
        ))
      )}
      {draft.type === 'esports' && (
        <div className={fieldControls ? 'col-span-full min-w-0' : ''}>
          <Field label="แผนที่/รอบ">
            <Input
              className="text-base"
              required={!blankSets}
              maxLength={blankSets ? 64 : undefined}
              value={draft.map}
              onChange={(event) => setDraft({ ...draft, map: event.target.value })}
            />
          </Field>
        </div>
      )}
    </div>
  );
}
