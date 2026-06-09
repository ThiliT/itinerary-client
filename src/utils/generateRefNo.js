export function generateRefNo() {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replaceAll('-', '');
  const suffix = Math.floor(Math.random() * 9000 + 1000);
  return `TC-${date}-${suffix}`;
}
