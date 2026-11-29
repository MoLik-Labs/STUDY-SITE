// Web hướng dẫn GitHub (Starlight, Astro). Triển khai lên GitHub Pages tại https://molik-labs.github.io/STUDY-SITE/.
// Nội dung: src/content/docs/ (guide/NN-*.md đánh số, sidebar tự sinh từ tiêu đề).
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

const REPO = 'https://github.com/MoLik-Labs/STUDY-SITE';

// Chạy trước khi trang vẽ: áp bảng màu đã lưu (khoá sf.theme.v1, cùng khoá với site chính) để không chớp màu.
// Mặc định "theo máy": Latte khi hệ điều hành sáng, Mocha khi tối. Khớp với cách Starlight chọn sáng/tối.
const PALETTE_BOOT = `(function(){try{var v=localStorage.getItem('sf.theme.v1');var ok=['latte','mocha','forest','nord','gruvbox'];var light=window.matchMedia('(prefers-color-scheme: light)').matches;var r=ok.indexOf(v)>-1?v:(light?'latte':'mocha');var root=document.documentElement;root.dataset.palette=r;root.dataset.theme=r==='latte'?'light':'dark';}catch(e){}})();`;

export default defineConfig({
  site: 'https://molik-labs.github.io',
  base: '/STUDY-SITE/',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'STUDY-SITE: hướng dẫn',
      description: 'Hướng dẫn từng bước: tải dự án, upload và push lên GitHub, làm việc theo nhánh và pull request.',
      defaultLocale: 'root',
      locales: {
        root: { label: 'Tiếng Việt', lang: 'vi' },
      },
      social: [{ icon: 'github', label: 'Mã nguồn trên GitHub', href: REPO }],
      sidebar: [{ label: 'Các chương', items: [{ autogenerate: { directory: 'guide' } }] }],
      lastUpdated: false,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      expressiveCode: { themes: ['catppuccin-latte', 'catppuccin-mocha'] },
      components: {
        // Bộ chọn bảng màu thay cho nút sáng/tối mặc định (5 bảng màu + theo máy).
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      customCss: ['./src/styles/palettes.css', './src/styles/site.css'],
      head: [
        { tag: 'meta', attrs: { name: 'theme-color', content: '#eff1f5' } },
        { tag: 'script', content: PALETTE_BOOT },
      ],
    }),
  ],
});
