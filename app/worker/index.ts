// Cloudflare Worker: chỉ phục vụ /api/*. Mọi đường dẫn khác do Static Assets trả thẳng từ dist/.
// Hono làm bộ định tuyến.
//   GET /api/health              trạng thái dịch vụ
//   GET /api/music/presets       danh mục nhạc nền (?kind=rain lọc theo kiểu)
// Các đường dẫn /api khác trả 404 JSON, không lộ chi tiết kỹ thuật.

import { Hono } from 'hono';
import { MUSIC_PRESETS, MUSIC_KINDS, type MusicKind } from '../src/shared/music';

export const VERSION = '13.0.0';

export interface Env {
  ASSETS: Fetcher;
  DATA?: KVNamespace;
}

const app = new Hono<{ Bindings: Env }>();

app.get('/api/health', c => c.json({ ok: true, service: 'physics', version: VERSION }));

app.get('/api/music/presets', c => {
  const kind = c.req.query('kind');
  if (kind !== undefined && !MUSIC_KINDS.includes(kind as MusicKind)) {
    return c.json({ error: 'bad_kind', kinds: MUSIC_KINDS }, 400);
  }
  const items = kind ? MUSIC_PRESETS.filter(p => p.kind === kind) : MUSIC_PRESETS;
  c.header('Cache-Control', 'public, max-age=3600');
  return c.json({ items, kinds: MUSIC_KINDS });
});

app.all('/api/*', c => c.json({ error: 'not_found' }, 404));

export default {
  fetch: (request: Request, env: Env, ctx: ExecutionContext) => app.fetch(request, env, ctx),
} satisfies ExportedHandler<Env>;
