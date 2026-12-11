const bangkokOffset = 7 * 3_600_000;

export function toBangkok(iso?: string) {
  const milliseconds = iso ? Date.parse(iso) : NaN;
  return Number.isFinite(milliseconds)
    ? new Date(milliseconds + bangkokOffset).toISOString().slice(0, 16)
    : '';
}

export function fromBangkok(value: string) {
  const parsed = Date.parse(value + '+07:00');
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : null;
}
