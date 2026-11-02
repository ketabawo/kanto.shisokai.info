import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),

  kit: {
    adapter: adapter({
      pages: 'build',
      assets: 'build',
      fallback: '404.html',
      precompress: true,
      strict: false
    }),
    prerender: {
      handleHttpError: 'warn',
      handleMissingId: 'warn'
    },
    // 小さいCSSはブロッキングな<link>ではなく<style>に直接インライン化してレンダリングブロックを回避する
    inlineStyleThreshold: 30000
  }
};

export default config;
