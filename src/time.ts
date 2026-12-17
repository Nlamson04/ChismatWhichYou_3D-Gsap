export function countdown(now: number, target: string) {
  const day = 86400000,
    ms = Date.parse(target) - now
  const mode = ms > day ? 'before' : ms > 0 ? 'eve' : ms > -day ? 'day' : 'after'
  const value = Math.max(0, Math.ceil(ms / 1000))
  return {
    mode,
    parts: [
      Math.floor(value / 86400),
      Math.floor(value / 3600) % 24,
      Math.floor(value / 60) % 60,
      value % 60,
    ].map((n) => String(n).padStart(2, '0')),
    message: {
      before: 'Đếm ngược đến Giáng sinh.',
      eve: 'Đêm Giáng sinh đã đến.',
      day: 'Merry Christmas, Hoài Anh!',
      after: 'Giáng sinh đã qua, nhưng những điều yêu thương vẫn còn ở lại.',
    }[mode],
  }
}
