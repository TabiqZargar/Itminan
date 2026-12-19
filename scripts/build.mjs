import { promises as fs } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const sourceHtmlPath = path.join(root, 'index.html');

function fail(message) {
  console.error(`Build failed: ${message}`);
  process.exit(1);
}

async function main() {
  const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
  if (typeof accessKey !== 'string' || accessKey.trim() === '') {
    fail('WEB3FORMS_ACCESS_KEY is missing. Set it in the environment before building.');
  }

  let html;
  try {
    html = await fs.readFile(sourceHtmlPath, 'utf8');
  } catch {
    fail('index.html was not found at the project root.');
  }

  const marker = "      const form = document.getElementById('contact-form');";
  if (!html.includes(marker)) {
    fail('Could not locate the contact form script marker in index.html.');
  }
  if (html.includes('window.ITMINAN_WEB3FORMS_ACCESS_KEY=')) {
    fail('Source index.html already contains an injected access key assignment.');
  }

  const injection =
    `      // Injected at build time from WEB3FORMS_ACCESS_KEY (value intentionally not hardcoded in source).\n` +
    `      window.ITMINAN_WEB3FORMS_ACCESS_KEY = ${JSON.stringify(accessKey)};\n`;
  const builtHtml = html.replace(marker, injection + marker);

  // Generate a minimal production output: only the deployable HTML.
  // Source contains no other local runtime assets (images/fonts are embedded or remote).
  await fs.rm(distDir, { recursive: true, force: true });
  await fs.mkdir(distDir, { recursive: true });
  await fs.writeFile(path.join(distDir, 'index.html'), builtHtml, 'utf8');
  console.log('Build complete: dist/ generated with injected Web3Forms configuration.');
}

main().catch((err) => {
  const msg = err && typeof err.message === 'string' ? err.message : 'Unknown error';
  fail(msg);
});
