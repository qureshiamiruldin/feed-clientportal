/** Simulated network latency for mock data sources (300–600 ms; 0 in tests). */
export const mockDelay = (min = 300, max = 600) =>
  new Promise<void>((r) => setTimeout(r, import.meta.env.MODE === 'test' ? 0 : min + Math.random() * (max - min)));
