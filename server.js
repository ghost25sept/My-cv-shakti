const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT_DIR = __dirname;

const BLOCKED_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/bun.lock',
  '/metadata.json',
  '/README.md',
  '/CHANGELOG.md',
]);

app.disable('x-powered-by');

app.use((req, res, next) => {
  if (req.path.includes('\0')) {
    return res.status(400).send('Bad Request');
  }

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(req.path);
  } catch {
    return res.status(400).send('Bad Request');
  }

  if (decodedPath.includes('\0')) {
    return res.status(400).send('Bad Request');
  }

  const normalized = path.posix.normalize(decodedPath);
  const cleanPath = normalized.length > 1 ? normalized.replace(/\/+$/, '') : normalized;

  if (
    BLOCKED_FILES.has(cleanPath) ||
    cleanPath === '/node_modules' ||
    cleanPath.startsWith('/node_modules/') ||
    cleanPath.includes('/.')
  ) {
    return res.status(404).send('Not Found');
  }

  next();
});

app.use(
  express.static(ROOT_DIR, {
    dotfiles: 'ignore',
    index: 'index.html',
    setHeaders(res, filePath) {
      if (filePath.endsWith('.avif')) {
        res.type('image/avif');
      }
    },
  })
);

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
