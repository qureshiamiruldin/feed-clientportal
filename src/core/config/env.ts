export const env = {
  /** Defaults to mocks when unset so the starter always runs. */
  useMocks: (import.meta.env.VITE_USE_MOCKS ?? 'true') !== 'false',
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, ''),
};
