import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import Icons from 'unplugin-icons/vite';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { levelSlicePlugin } from './scripts/level-slice.ts';

// No version numbers: the app is identified by the UTC day of its changelog, so the build stamps
// the day it was made and Settings shows that.
const buildDay = new Date().toISOString().slice(0, 10);

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(buildDay) },
  plugins: [
    // `<file>?level=a1` loads a corpus file with only that level's entries (src/lib/story/storyCorpus.ts).
    levelSlicePlugin([
      'src/lib/story/stories.ts',
      'src/lib/story/germanStories.ts',
      'src/lib/story/englishStories.ts',
      'src/lib/story/readingTexts.ts',
    ]),
    tailwindcss(),
    sveltekit({
      preprocess: vitePreprocess(),
      // Also checked whenever the app regains focus; drives the update hint on the home screen
      version: { pollInterval: 5 * 60 * 1000 },
      // src/service-worker.ts is built and registered by SvelteKit itself (served as /service-worker.js)
      adapter: adapter({ fallback: 'index.html' }),
      prerender: {
        // app.html points iOS at two files this deployment does not ship; every other 404 fails.
        handleHttpError: ({ path, message }) => {
          if (path === '/icons/wordcircle-152.png' || path === '/apple-app-site-association.json') return;
          throw new Error(message);
        },
      },
    }),
    Icons({ compiler: 'svelte', autoInstall: false }),

    paraglideVitePlugin({
      project: './project.inlang',
      outdir: './src/lib/paraglide',
      emitTsDeclarations: true,
      // One module per locale, so each can be its own chunk (see the alias below).
      outputStructure: 'locale-modules',
    }),
  ],
  // The generated messages.js imports every locale. The app goes through src/lib/i18n/messages.ts
  // instead, which loads one locale at a time; imports and their generated types stay as they are.
  resolve: {
    alias: [
      {
        find: /^#lib\/paraglide\/messages\.js$/u,
        replacement: fileURLToPath(new URL('./src/lib/i18n/messages.ts', import.meta.url)),
      },
    ],
  },
  // The newest syntax everywhere: smaller output, at the cost of very old browsers.
  build: { target: 'esnext' },
  // The on-device conversation model runs in a module worker (src/lib/conversation/llm.worker.ts).
  worker: { format: 'es' },
  server: {
    host: '0.0.0.0',
    // A fixed dev port: several projects run on this machine, and drifting to a free port (or
    // clashing with another Vite app on 5173) made previews land on the wrong app. strictPort
    // fails loudly instead of silently moving somewhere else.
    port: 5317,
    strictPort: true,
    allowedHosts: true,
    // The API server runs next to the database; in dev it is reached through this proxy, so the
    // Telegram login flow (mock mode: TELEGRAM_MOCK on the server) works without Vercel.
    proxy: {
      '/api': {
        target: process.env.API_ORIGIN || 'http://localhost:3791',
        changeOrigin: true,
      },
    },
    watch: {
      ignored: (path) =>
        /[\\/](node_modules|\.git|build|dist|\.vercel)[\\/]/.test(path) ||
        (path.includes('.svelte-kit') && !path.includes('paraglide')),
    },
  },
});
