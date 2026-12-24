import {createServer} from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve, sep, extname} from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const enabled = process.argv.includes('--saitama');
const mime = {'.html':'text/html; charset=utf-8','.json':'application/json; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.mp4':'video/mp4'};
// Only site assets are served. Documentation, .git and arbitrary local files stay private.
export function sitePath(pathname) {
  let path;
  try { path = decodeURIComponent(pathname).replace(/^\/lr-portal(?=\/|$)/, ''); } catch { return null; }
  if (path === '' || path.endsWith('/')) path += 'index.html';
  if (path.startsWith('/v2/')) {
    const inner=path.slice(3);
    if (/^\/faq\/(?:index\.html|faq-data\.json|faq-refresh\.css)$/.test(inner)) return resolve(root,'.'+path);
    const allowed=sitePath(inner);
    return allowed ? resolve(root,'v2',allowed.slice(root.endsWith(sep) ? root.length : root.length+1)) : null;
  }
  if (!/^\/(?:index\.html|portal-data\.json|video-submission\.mjs|(?:basics|new|guide)\/[a-z0-9-]+\.html|assets\/[a-z0-9-]+\.(?:css|mjs|png)|videos\/[a-z0-9-]+\.mp4)$/.test(path)) return null;
  const full = resolve(root, '.' + path);
  return full.startsWith(root.endsWith(sep) ? root : root + sep) ? full : null;
}
export function createPreviewServer() {
 return createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
  // Local-only review of the separate FAQ checkout; never serve arbitrary sibling files.
  const faqFiles={'/lr-faq/':'index.html','/lr-faq/index.html':'index.html','/lr-faq/faq-data.json':'faq-data.json','/lr-faq/faq-refresh.css':'faq-refresh.css'};
  const faqFile=Object.hasOwn(faqFiles,pathname) ? faqFiles[pathname] : null;
  const file = faqFile ? fileURLToPath(new URL('../../lr-faq/'+faqFile,import.meta.url)) : sitePath(pathname);
  if (!file || !['GET', 'HEAD'].includes(req.method)) { res.writeHead(404); res.end(); return; }
  try {
    const info = await stat(file);
    if (!info.isFile()) { res.writeHead(404); res.end(); return; }
    const headers = {'content-type':mime[extname(file)],'cache-control':'no-store','accept-ranges':'bytes'};
    if (pathname === '/lr-portal/new/faq.html' || pathname === '/new/faq.html') {
      const body=Buffer.from((await readFile(file,'utf8')).replaceAll('https://syoshinsya-dance-school-web.github.io/lr-faq/','/lr-faq/'));
      res.writeHead(200,{...headers,'content-length':body.length});res.end(req.method==='HEAD'?undefined:body);return;
    }
    if (faqFile === 'index.html') {
      const body=Buffer.from((await readFile(file,'utf8')).replaceAll('href="${escape(video.url)}"','href="/lr-portal/v2/basics/hikitsugi.html"'));
      res.writeHead(200,{...headers,'content-length':body.length});res.end(req.method==='HEAD'?undefined:body);return;
    }
    if (!faqFile && extname(file) === '.json' && enabled) {
      const data = JSON.parse(await readFile(file, 'utf8'));
      data.videoSubmission = {...data.videoSubmission, saitamaEnabled:true};
      const body = Buffer.from(JSON.stringify(data));
      res.writeHead(200, {...headers, 'content-length':body.length});
      res.end(req.method === 'HEAD' ? undefined : body); return;
    }
    let start = 0, end = info.size - 1, status = 200;
    if (req.headers.range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if (match && (match[1] || match[2])) {
        if (!match[1]) start = Math.max(0, info.size - Number(match[2]));
        else { start = Number(match[1]); if (match[2]) end = Math.min(end, Number(match[2])); }
      } else start = NaN;
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= info.size) {
        res.writeHead(416, {...headers, 'content-range':`bytes */${info.size}`}); res.end(); return;
      }
      status = 206; headers['content-range'] = `bytes ${start}-${end}/${info.size}`;
    }
    res.writeHead(status, {...headers,'content-length':end-start+1});
    if (req.method === 'HEAD') res.end();
    else { const stream = createReadStream(file,{start,end}); stream.on('error', () => res.destroy()); res.on('close', () => stream.destroy()); stream.pipe(res); }
  } catch (error) { res.writeHead(error.code === 'ENOENT' ? 404 : 500); res.end('Preview unavailable'); }
 });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
 createPreviewServer().listen(8794, '127.0.0.1', () => console.log('Portal local preview: http://127.0.0.1:8794/lr-portal/'));
}
