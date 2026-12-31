import { mockDelay } from '@/core/api/mockDelay';
import { AppError } from '@/core/errors/AppError';
import type { NewFeedInput } from '../../domain/entities/Feed';
import type { WorkspaceDataSource } from './workspaceRemote';

/** In-memory workspaces and feeds for mock mode. The Lenora feed has a finished run (the mock audit). */
const now = '2026-12-13T06:00:00Z';
const run = (id: string) => ({
  id, status: 'done', trigger: 'seed', ruleVersion: 1, createdAt: now, finishedAt: now, error: null,
  counts: { rows: 1794, errors: 0, warnings: 181, clean: 1613, clean_share: 89.9 },
});
const state = {
  workspaces: [{ id: 'ws_lenora', name: 'Lenora Diamonds', role: 'client_admin' }],
  feeds: [{
    id: 'feed_lenora_gs_uk', workspaceId: 'ws_lenora', name: 'Google Shopping · UK', channel: 'google_shopping', country: 'GB', canEdit: true,
    source: { id: 'imp_1', filename: 'products.csv', columns: ['id', 'title', 'price', 'availability', 'brand', 'gender', 'material', 'link', 'image_link'], rowCount: 1794, sizeBytes: 2220314, createdAt: now },
    lastRun: run('run_1'), publishedVersion: 1, exportPath: '/public/feeds/mock',
  }] as Record<string, unknown>[],
};
const clone = <T,>(v: T): T => structuredClone(v);

const FIELDS = [
  ['id', 'ID', true], ['title', 'Title', true], ['description', 'Description', true], ['link', 'Product page link', true],
  ['image_link', 'Image link', true], ['price', 'Price', true], ['availability', 'Availability', true], ['brand', 'Brand', false],
  ['gtin', 'GTIN (barcode)', false], ['mpn', 'MPN', false], ['gender', 'Gender', false], ['material', 'Material', false],
  ['product_type', 'Product type', false], ['google_product_category', 'Google category', false],
].map(([field, label, required]) => ({ field: String(field), label: String(label), required: required === true }));
const SAMPLES: Record<string, string[]> = {
  id: ['SHETR0012_W', 'SRGHAL0107_W'], title: ['Halo Engagement Ring in 9K White Gold'], price: ['1450.00 GBP'], availability: ['in stock'],
  brand: ['Lenora'], gender: ['female'], material: ['9K White Gold'], link: ['https://www.lenoradiamonds.co.uk/p/1'], image_link: ['https://www.lenoradiamonds.co.uk/i/1.jpg'],
};
const maps: Record<string, Record<string, string>> = {};
function mappingView(fid: string) {
  const f = state.feeds.find((x) => x['id'] === fid);
  if (!f) throw new AppError('notFound', 'Feed not found', 404);
  const src = f['source'] as { filename: string; rowCount: number; fileColumns?: string[]; columns: string[] } | null;
  const map = maps[fid] ?? {};
  const names = src?.fileColumns ?? src?.columns ?? [];
  const isGoogle = (c: string) => FIELDS.some((x) => x.field === c);
  const mapped = new Set(names.map((c) => map[c] ?? c));
  return {
    hasSource: !!src, filename: src?.filename ?? null, rowCount: src?.rowCount ?? 0,
    columns: names.map((name) => ({ name, samples: SAMPLES[name] ?? [], filled: src?.rowCount ?? 0, field: map[name] ?? (isGoogle(name) ? name : null), suggested: null })),
    fields: FIELDS,
    missingRequired: src ? FIELDS.filter((x) => x.required && !mapped.has(x.field)).map((x) => x.field) : [],
    canEdit: true,
  };
}

export const workspaceMock: WorkspaceDataSource = {
  async listWorkspaces() { await mockDelay(100, 200); return clone(state.workspaces); },
  async createWorkspace(name: string) {
    await mockDelay();
    const ws = { id: `ws_${Date.now().toString(36)}`, name, role: 'client_admin' };
    state.workspaces.push(ws);
    return clone(ws);
  },
  async listFeeds(wid: string) { await mockDelay(100, 200); return clone(state.feeds.filter((f) => f['workspaceId'] === wid)); },
  async createFeed(wid: string, input: NewFeedInput) {
    await mockDelay();
    const feed = { id: `feed_${Date.now().toString(36)}`, workspaceId: wid, ...input, country: input.country.toUpperCase(), canEdit: true, source: null, lastRun: null, publishedVersion: null, exportPath: '/public/feeds/mock' };
    state.feeds.push(feed);
    return clone(feed);
  },
  async getFeed(fid: string) {
    await mockDelay(100, 200);
    const f = state.feeds.find((x) => x['id'] === fid);
    if (!f) throw new AppError('notFound', 'Feed not found', 404);
    return clone(f);
  },
  async uploadSource(fid: string, file: File) {
    await mockDelay();
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter(Boolean);
    const columns = (lines[0] ?? '').split(',').map((c) => c.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_'));
    if (!columns.includes('id') && !columns.includes('sku')) throw new AppError('validation', 'A product id column is required.', 422);
    const mappedCols = columns.map((c) => (c === 'sku' && !columns.includes('id') ? 'id' : c));
    if (mappedCols !== columns && !columns.includes('id')) maps[fid] = { ...(maps[fid] ?? {}), sku: 'id' };
    const source = { id: `imp_${Date.now()}`, filename: file.name, columns: mappedCols, fileColumns: columns, rowCount: lines.length - 1, sizeBytes: file.size, createdAt: new Date().toISOString() };
    const f = state.feeds.find((x) => x['id'] === fid);
    if (f) Object.assign(f, { source, lastRun: run(`run_${Date.now()}`) });
    const sample = lines.slice(1, 11).map((l) => Object.fromEntries(l.split(',').map((v, i) => [columns[i] ?? `col_${i}`, v])));
    const added = columns.includes('id') ? [] : [{ column: 'sku', field: 'id' }];
    return { source, sample, run: f?.['lastRun'] ?? null, mapping: { added, missingRequired: mappingView(fid).missingRequired } };
  },
  async getMapping(fid: string) { await mockDelay(100, 200); return mappingView(fid); },
  async saveMapping(fid: string, map: Record<string, string>) {
    await mockDelay();
    const clean = Object.fromEntries(Object.entries(map).filter(([c, f]) => f && f !== c));
    const targets = Object.values(clean);
    const dup = targets.find((t, i) => targets.indexOf(t) !== i);
    if (dup) throw new AppError('validation', `Two columns are mapped to ${dup}. Map only one of them.`, 422);
    maps[fid] = clean;
    return { ...mappingView(fid), run: run(`run_${Date.now()}`) };
  },
  async startRun() { await mockDelay(); return run(`run_${Date.now()}`); },
  async listRuns() { await mockDelay(100, 200); return [run('run_1')]; },
  async downloadXml() {
    await mockDelay();
    return new Blob(['<?xml version="1.0"?><rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel></channel></rss>'], { type: 'application/xml' });
  },
};
