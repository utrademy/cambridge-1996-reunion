export type PhotoQuarter = 0 | 90 | 180 | 270;

export function normalizeQuarter(value: number | undefined | null): PhotoQuarter {
  const turns = Math.round((value || 0) / 90);
  const deg = ((turns * 90) % 360 + 360) % 360;
  if (deg === 90 || deg === 180 || deg === 270) return deg;
  return 0;
}

/** Turns the picture inside its frame. 90° and 270° scale so the photo still fills the box. */
export function photoRotationStyle(
  value: number | undefined | null
): { transform: string } | undefined {
  const deg = normalizeQuarter(value);
  if (deg === 0) return undefined;
  if (deg === 180) return { transform: "rotate(180deg)" };
  return { transform: `rotate(${deg}deg) scale(1.34)` };
}
