export const CAPACITY_ERROR_MESSAGE = 'Số người dự họp phải là số nguyên dương (ví dụ: 8).';

const POSITIVE_INT_RE = /^[1-9]\d*$/;

export function parseMinCapacity(raw) {
  if (raw === null || raw === undefined) {
    return {ok: true, value: null};
  }
  if (typeof raw !== 'string') {
    return {ok: false, error: CAPACITY_ERROR_MESSAGE};
  }
  const trimmed = raw.trim();
  if (trimmed === '') {
    return {ok: true, value: null};
  }
  if (!POSITIVE_INT_RE.test(trimmed)) {
    return {ok: false, error: CAPACITY_ERROR_MESSAGE};
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return {ok: false, error: CAPACITY_ERROR_MESSAGE};
  }
  return {ok: true, value: parsed};
}
