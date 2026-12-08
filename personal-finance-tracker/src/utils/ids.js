/** Simple unique id generator, e.g. "inc_lq3k9x2fa8b". */
export function createId(prefix = 'id') {
  const time = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${time}${random}`;
}
