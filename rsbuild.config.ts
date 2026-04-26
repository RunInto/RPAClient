import { pluginReact } from '@rsbuild/plugin-react';
import { pluginLess } from '@rsbuild/plugin-less';
import { defineConfig } from '@rsbuild/core';

export default defineConfig({
  plugins: [pluginReact(), pluginLess()],
  source: {
    entry: {
      index: './src/app.tsx',
    },
    decorators: {
      version: 'legacy',
    },
  },
  html: {
    title: 'RPA工作流平台',
  },
  server: {
    proxy: {
      '/rpa': {
        target: 'http://localhost:8001',
        changeOrigin: true,
      },
    },
  },
  tools: {
    rspack: {
      ignoreWarnings: [/Critical dependency: the request of a dependency is an expression/],
    },
  },
});
