import { plugin } from 'bun';
import { compileModule } from 'svelte/compiler';

// Vite strips TypeScript before vite-plugin-svelte compiles runes modules; do the same here.
const strip = new Bun.Transpiler({ loader: 'ts' });

plugin({
  name: 'svelte-runes-modules',
  setup(build) {
    build.onLoad({ filter: /\.svelte\.(ts|js)$/ }, async (args) => {
      const source = await Bun.file(args.path).text();
      const code = args.path.endsWith('.ts') ? strip.transformSync(source) : source;
      const compiled = compileModule(code, { filename: args.path });
      return { contents: compiled.js.code, loader: 'js' };
    });
  },
});
