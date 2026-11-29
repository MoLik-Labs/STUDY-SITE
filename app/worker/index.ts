// Cloudflare Worker: chỉ phục vụ /api/*. Mọi đường dẫn khác do Static Assets trả thẳng từ dist/.
// Hono làm bộ định tuyến. Mốc hiện tại: /api/health. Tiến độ đồng bộ (KV) sẽ thêm ở bước sau,
// có kiểm tra xác thực; chưa có thì trả 503 có thông báo, không lộ chi tiết kỹ thuật.

import { Hono } from 'hono';

export const VERSION = '13.0.0';

export interface Env {
  ASSETS: Fetcher;
  DATA?: KVNamespace;
}

const app = new Hono<{ Bindings: Env }>();

app.get('/api/health', c => c.json({ ok: true, service: 'physics', version: VERSION }));

app.all('/api/*', c => c.json({ error: 'not_found' }, 404));

export default {
  fetch: (request: Request, env: Env, ctx: ExecutionContext) => app.fetch(request, env, ctx),
} satisfies ExportedHandler<Env>;
