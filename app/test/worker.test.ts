import { describe, expect, it } from 'vitest';
import worker, { VERSION, type Env } from '../worker/index';

const env = {} as Env;
const ctx = {} as ExecutionContext;

describe('Worker /api', () => {
  it('/api/health trả JSON ok', async () => {
    const res = await worker.fetch(new Request('https://x.test/api/health'), env, ctx);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toMatch(/application\/json/);
    expect(await res.json()).toEqual({ ok: true, service: 'physics', version: VERSION });
  });

  it('đường dẫn /api lạ trả 404 JSON, không lộ chi tiết', async () => {
    const res = await worker.fetch(new Request('https://x.test/api/nope', { method: 'POST' }), env, ctx);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'not_found' });
  });
});
