// Serves /public and receives the website forms.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, 'public');
const DATA = path.join(__dirname, 'data');
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2];
  }
}
const PORT = process.env.PORT || 3000;
const MAIL_TO = process.env.MAIL_TO || 'admin@mbhlogisticsllc.com';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
};

let mailer = null;
if (process.env.SMTP_HOST) {
  mailer = require('nodemailer').createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

const FORMS = ['Driver application', 'Rate request', 'Website message'];
const hits = new Map();
const tooMany = (ip) => {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 8;
};

// Render puts its proxy in front of the server, so the visitor's address arrives in a header
const visitor = (req) => (process.env.RENDER && (req.headers['cf-connecting-ip'] || (req.headers['x-forwarded-for'] || '').split(',')[0].trim())) || req.socket.remoteAddress;

const reply = (res, code, body) => {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
};

function receive(req, res) {
  let raw = '';
  req.on('data', (c) => { raw += c; if (raw.length > 20000) req.destroy(); });
  req.on('end', async () => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return reply(res, 400, { ok: false }); }
    if (!msg || !FORMS.includes(msg.form) || typeof msg.data !== 'object' || !msg.data) return reply(res, 400, { ok: false });
    if (msg.data.website) return reply(res, 200, { ok: true }); // bot filled the hidden field
    if (tooMany(visitor(req))) return reply(res, 429, { ok: false });

    const clean = (v, n) => String(v).replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').slice(0, n);
    const fields = Object.entries(msg.data).slice(0, 30).map(([k, v]) => [clean(k, 80).replace(/\n/g, ' '), clean(v, 3000)]);
    try {
      fs.mkdirSync(DATA, { recursive: true });
      fs.appendFileSync(path.join(DATA, 'submissions.jsonl'), JSON.stringify({ at: new Date().toISOString(), form: msg.form, data: Object.fromEntries(fields) }) + '\n');
    } catch (e) {
      console.error('Could not save the form:', e.message);
      return reply(res, 500, { ok: false });
    }
    reply(res, 200, { ok: true });

    if (!mailer) return;
    const get = (re) => (fields.find(([k]) => re.test(k)) || [])[1];
    const from = get(/^email$/i);
    const who = (get(/name$/i) || '').replace(/\n/g, ' ');
    try {
      await mailer.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: MAIL_TO,
        replyTo: /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(from || '') ? from : undefined,
        subject: `${msg.form}: ${who}`,
        text: fields.map(([k, v]) => `${k}: ${v}`).join('\n'),
      });
    } catch (e) {
      console.error('Saved, but the email failed:', e.message);
    }
  });
}

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/send') return receive(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }

  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch { res.writeHead(400); return res.end(); }
  if (p.endsWith('/')) p += 'index.html';
  let file = path.normalize(path.join(ROOT, p));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end(); }
  if (!path.extname(file)) file += '.html';

  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return fs.createReadStream(path.join(ROOT, '404.html')).pipe(res);
    }
    const ext = path.extname(file);
    res.writeHead(200, {
      'Content-Type': TYPES[ext] || 'application/octet-stream',
      'Content-Length': st.size,
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}).listen(PORT, () => console.log(`MBH Logistics: http://localhost:${PORT}${mailer ? '' : '  (forms are saved to data/submissions.jsonl, email is not set up yet)'}`));
