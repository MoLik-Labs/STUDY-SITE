import { describe, expect, it } from 'vitest';
import worker, { VERSION, type Env } from '../worker/index';
import { MUSIC_PRESETS } from '../src/shared/music';

const env = {} as Env;
const ctx = {} as ExecutionContext;
const get = (path: string) => worker.fetch(new Request('https://x.test' + path), env, ctx);

describe('Worker /api', () => {
  it('/api/health trả JSON ok', async () => {
    const res = await get('/api/health');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toMatch(/application\/json/);
    expect(await res.json()).toEqual({ ok: true, service: 'physics', version: VERSION });
  });

  it('/api/music/presets trả đủ danh mục', async () => {
    const res = await get('/api/music/presets');
    expect(res.status).toBe(200);
    const body = (await res.json()) as { items: typeof MUSIC_PRESETS };
    expect(body.items.map(p => p.id)).toEqual(MUSIC_PRESETS.map(p => p.id));
    expect(res.headers.get('cache-control')).toMatch(/max-age=3600/);
  });

  it('lọc theo kiểu nhạc; kiểu lạ trả 400', async () => {
    const rain = (await (await get('/api/music/presets?kind=rain')).json()) as { items: { kind: string }[] };
    expect(rain.items.length).toBeGreaterThan(0);
    expect(rain.items.every(p => p.kind === 'rain')).toBe(true);
    const bad = await get('/api/music/presets?kind=<script>');
    expect(bad.status).toBe(400);
  });

  it('đường dẫn /api lạ trả 404 JSON, không lộ chi tiết', async () => {
    const res = await worker.fetch(new Request('https://x.test/api/nope', { method: 'POST' }), env, ctx);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'not_found' });
  });
});
