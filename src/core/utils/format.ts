const nf = new Intl.NumberFormat('en-GB');
export const formatNumber = (n: number) => nf.format(n);
export const formatPercent = (n: number, digits = 1) => `${n.toFixed(digits)}%`;
/** Day and time in the viewer's own time zone. */
export const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const day = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
  return `${day}, ${time}`;
};
