/** Exact CPython slice semantics (PySlice_AdjustIndices) — returns the selected indices. */
export function sliceIndices(len: number, start: number | null, stop: number | null, step: number | null): number[] {
  const st = step ?? 1;
  if (st === 0) throw new Error('ValueError: slice step cannot be zero');
  const lower = st < 0 ? -1 : 0;
  const upper = st < 0 ? len - 1 : len;
  const adjust = (v: number | null, dflt: number) => {
    if (v === null) return dflt;
    if (v < 0) {
      v += len;
      return v < lower ? lower : v;
    }
    return v > upper ? upper : v;
  };
  const s = adjust(start, st < 0 ? upper : lower);
  const e = adjust(stop, st < 0 ? lower : upper);
  const out: number[] = [];
  for (let i = s; st > 0 ? i < e : i > e; i += st) out.push(i);
  return out;
}
