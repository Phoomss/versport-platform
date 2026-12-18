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
      value={Number.isFinite(value) ? value : ''}
      onChange={(event) => onChange(event.target.value === '' ? NaN : event.target.valueAsNumber)}
    />
  );
  if (compact) return <Field label={title}>{input}</Field>;

  return (
    <Card asChild className="p-4 sm:p-6">
      <div className="vs-card vs-stack">
        <strong>{title}</strong>
        <div className="vs-stepper">
          <ShadcnButton
            variant="outline"
            className="vs-button"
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
            className="vs-button vs-primary"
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
}: {
  draft: ScoreValue;
  setDraft: (value: ScoreValue) => void;
  names: readonly [string, string];
  blankSets?: boolean;
  maxSets?: number;
  compactSets?: boolean;
}) {
  return (
    <>
      {draft.type === 'sets' ? (
        <>
          {draft.sets.map((set, index) => (
            <fieldset key={index} className={compactSets ? 'vs-score-set' : 'vs-stack'}>
              <legend>เซต {index + 1}</legend>
              {(['home', 'away'] as const).map((side) => (
                <ScoreStepper
                  title={`${names[side === 'home' ? 0 : 1]} เซต ${index + 1}`}
                  key={side}
                  value={set[side]}
                  compact={compactSets}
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
          <div className="vs-actions">
            <ShadcnButton
              variant="ghost"
              className="vs-button"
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
              className="vs-button"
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
        <Field label="แผนที่/รอบ">
          <Input
            required={!blankSets}
            maxLength={blankSets ? 64 : undefined}
            value={draft.map}
            onChange={(event) => setDraft({ ...draft, map: event.target.value })}
          />
        </Field>
      )}
    </>
  );
}
