import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** 스크립트와 스타일을 index.html 안에 넣어 파일 하나로도 열리게 한다. */
const inlineAssets = (): Plugin => ({
  name: 'inline-assets',
  enforce: 'post',
  generateBundle(_, bundle) {
    const html = bundle['index.html'];
    if (html?.type !== 'asset') return;
    let source = String(html.source);
    for (const [name, file] of Object.entries(bundle)) {
      if (file.type === 'chunk') {
        const code = file.code.replace(/<\/script/gi, '<\\/script');
        source = source.replace(new RegExp(`<script[^>]*src="\\./${name}"[^>]*></script>`), () => `<script type="module">${code}</script>`);
      } else if (name.endsWith('.css')) {
        source = source.replace(new RegExp(`<link[^>]*href="\\./${name}"[^>]*>`), () => `<style>${String(file.source)}</style>`);
      } else continue;
      delete bundle[name];
    }
    html.source = source;
  }
});

export default defineConfig({
  // 상대 경로로 빌드해 어느 주소(하위 폴더 포함)에 올려도 동작하게 한다.
  base: './',
  plugins: [react(), tailwindcss(), inlineAssets()]
});
