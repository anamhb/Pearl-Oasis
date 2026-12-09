import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig, type Plugin} from 'vite';

const certPath = path.resolve(import.meta.dirname, 'certs/cert.pem');
const keyPath = path.resolve(import.meta.dirname, 'certs/key.pem');
const hasLocalCerts = fs.existsSync(certPath) && fs.existsSync(keyPath);
const localHttps =
  process.env.HTTPS === 'true' && hasLocalCerts
    ? {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
      }
    : undefined;

function inlineMainStylesheet(): Plugin {
  return {
    name: 'inline-main-stylesheet',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html'];
      if (!htmlAsset || htmlAsset.type !== 'asset' || typeof htmlAsset.source !== 'string') {
        return;
      }

      let html = htmlAsset.source;
      const cssLinkRegex = /<link\s+rel="stylesheet"[^>]*href="\/([^"]+\.css)"[^>]*>\s*/g;
      const inlinedFileNames: string[] = [];

      html = html.replace(cssLinkRegex, (fullMatch, fileName: string) => {
        const cssAsset = bundle[fileName];
        if (!cssAsset || cssAsset.type !== 'asset') {
          return fullMatch;
        }
        const cssCode =
          typeof cssAsset.source === 'string'
            ? cssAsset.source
            : Buffer.from(cssAsset.source).toString('utf8');
        inlinedFileNames.push(fileName);
        return `<style>${cssCode}</style>\n`;
      });

      if (inlinedFileNames.length > 0) {
        htmlAsset.source = html;
        for (const fileName of inlinedFileNames) {
          delete bundle[fileName];
        }
      }
    },
  };
}

export default defineConfig(({command}) => {
  if (command === 'build') {
    process.env.NODE_ENV = 'production';
  }
  return {
    plugins: [react(), tailwindcss(), inlineMainStylesheet()],
    assetsInclude: ['**/*.glb', '**/*.gltf'],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      sourcemap: true,
      assetsInlineLimit: 0,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/three')) {
              return 'vendor-three';
            }
            if (
              id.includes('node_modules/react-dom') ||
              id.includes('node_modules/react/') ||
              id.includes('node_modules/scheduler/') ||
              id.includes('commonjsHelpers')
            ) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'vendor-icons';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true,
      https: localHttps,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    preview: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true,
      https: localHttps,
    },
  };
});
