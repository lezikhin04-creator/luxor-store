import { readFile, writeFile } from 'node:fs/promises';

const base = process.argv[2];
if (!/^\/(?:[a-z\d_.-]+\/)*$/i.test(base)) {
  throw new Error('Expected an absolute Pages base path ending in a slash.');
}

const basePath = JSON.stringify(base);
const indexPath = 'dist/index.html';
const restoreRoute = `<script>
  (() => {
    const current = new URL(location.href);
    const savedPath = current.searchParams.get('__pages_path');
    if (savedPath?.startsWith(${basePath})) {
      const target = new URL(savedPath, current.origin);
      if (target.origin === current.origin && target.pathname.startsWith(${basePath})) {
        history.replaceState(history.state, '', target);
      }
    }
  })();
</script>`;

const index = await readFile(indexPath, 'utf8');
if (!index.includes('<head>')) throw new Error('Missing head in the Vite entry page.');
await writeFile(indexPath, index.replace('<head>', '<head>\n' + restoreRoute));

// GitHub Pages serves 404.html for paths that are handled by React Router.
await writeFile('dist/404.html', `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Page not found</title>
<script>
  if (location.pathname.startsWith(${basePath}) && location.pathname !== ${basePath}) {
    const entry = new URL(${basePath}, location.origin);
    entry.searchParams.set('__pages_path', location.pathname + location.search + location.hash);
    location.replace(entry);
  }
</script>
<p>Open the <a href="${base}">site home page</a>.</p>
</html>
`);
