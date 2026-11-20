import { preview } from 'vite';
import fs from 'fs';
import path from 'path';

const certPath = path.resolve('certs/cert.pem');
const keyPath = path.resolve('certs/key.pem');

if (!fs.existsSync(certPath) || !fs.existsSync(keyPath)) {
  console.error('Error: SSL certificates not found in certs/ directory.');
  process.exit(1);
}

process.env.HTTPS = 'true';

const server = await preview({
  preview: {
    port: 3000,
    host: '0.0.0.0',
    https: {
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath),
    },
  },
});

console.log('Secure HTTPS preview server started at:');
console.log(server.resolvedUrls);
