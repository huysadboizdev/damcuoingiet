#!/usr/bin/env node
/*
 * Static server + API nhỏ cho RSVP và lời chúc.
 * Không cần cài thêm package nào — chỉ cần Node.js 18 trở lên.
 *
 * Chạy:
 *   node server.mjs
 *   PORT=8080 HOST=0.0.0.0 node server.mjs
 *
 * Dữ liệu được ghi vào ./data (hoặc thư mục DATA_DIR nếu đặt biến môi trường).
 * Thư mục data KHÔNG được serve ra ngoài.
 */

import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8765;
const HOST = process.env.HOST || '127.0.0.1';
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, 'data');
const WISHES_FILE = path.join(DATA_DIR, 'wishes.json');
const RSVPS_FILE = path.join(DATA_DIR, 'rsvps.json');
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';
const CORS_ORIGIN = process.env.CORS_ORIGIN || '';
const MAX_BODY = 16 * 1024;
const MAX_WISHES = 500;
const MAX_RSVPS = 5000;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.txt': 'text/plain; charset=utf-8',
};

function corsHeaders() {
  if (!CORS_ORIGIN) return {};
  return {
    'Access-Control-Allow-Origin': CORS_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

function sendJSON(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...corsHeaders(),
  });
  res.end(body);
}

function sendError(res, status, message) {
  sendJSON(res, status, { ok: false, error: message });
}

async function ensureDataFiles() {
  await fsp.mkdir(DATA_DIR, { recursive: true });
  for (const file of [WISHES_FILE, RSVPS_FILE]) {
    try {
      await fsp.access(file);
    } catch {
      await fsp.writeFile(file, '[]\n', 'utf8');
    }
  }
}

async function readList(file) {
  try {
    const text = await fsp.readFile(file, 'utf8');
    const data = JSON.parse(text);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function writeList(file, list) {
  const temp = file + '.tmp';
  await fsp.writeFile(temp, JSON.stringify(list, null, 2) + '\n', 'utf8');
  await fsp.rename(temp, file);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    let tooLarge = false;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        tooLarge = true;
        chunks.length = 0;
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooLarge) {
        reject(Object.assign(new Error('Dữ liệu gửi lên quá lớn.'), { status: 413 }));
        return;
      }
      const text = Buffer.concat(chunks).toString('utf8');
      if (!text) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(Object.assign(new Error('Dữ liệu không hợp lệ.'), { status: 400 }));
          return;
        }
        resolve(parsed);
      } catch {
        reject(Object.assign(new Error('JSON không hợp lệ.'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function requiredText(value, field, maxLength) {
  if (typeof value !== 'string') {
    throw Object.assign(new Error('Thiếu ' + field + '.'), { status: 400 });
  }
  const text = value.trim();
  if (!text) {
    throw Object.assign(new Error('Thiếu ' + field + '.'), { status: 400 });
  }
  if (text.length > maxLength) {
    throw Object.assign(new Error(field + ' quá dài.'), { status: 400 });
  }
  return text;
}

async function handleApi(req, res, url) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders());
    res.end();
    return true;
  }

  if (url.pathname === '/api/health' && req.method === 'GET') {
    sendJSON(res, 200, { ok: true, time: new Date().toISOString() });
    return true;
  }

  if (url.pathname === '/api/wishes') {
    if (req.method === 'GET') {
      const wishes = await readList(WISHES_FILE);
      sendJSON(res, 200, { ok: true, wishes });
      return true;
    }
    if (req.method === 'POST') {
      const body = await readBody(req);
      const name = requiredText(body.name, 'tên', 40);
      const message = requiredText(body.message, 'lời chúc', 300);
      const wishes = await readList(WISHES_FILE);
      if (wishes.length >= MAX_WISHES) {
        sendError(res, 429, 'Sổ lời chúc đã đầy.');
        return true;
      }
      const wish = {
        id: randomUUID(),
        name,
        message,
        createdAt: new Date().toISOString(),
      };
      wishes.push(wish);
      await writeList(WISHES_FILE, wishes);
      sendJSON(res, 201, { ok: true, wish, wishes });
      return true;
    }
    res.writeHead(405, { Allow: 'GET, POST', ...corsHeaders() });
    res.end();
    return true;
  }

  if (url.pathname === '/api/rsvp' && req.method === 'POST') {
    const body = await readBody(req);
    const name = requiredText(body.name, 'tên', 80);
    const attending = body.attending === true;
    const guests = attending ? Number(body.guests) : 1;
    if (attending && (!Number.isInteger(guests) || guests < 1 || guests > 30)) {
      sendError(res, 400, 'Số người tham dự không hợp lệ.');
      return true;
    }
    const note = typeof body.note === 'string' ? body.note.trim() : '';
    if (note.length > 500) {
      sendError(res, 400, 'Lời nhắn quá dài.');
      return true;
    }
    const event = typeof body.event === 'string' ? body.event.slice(0, 40) : '';
    const rsvps = await readList(RSVPS_FILE);
    if (rsvps.length >= MAX_RSVPS) {
      sendError(res, 429, 'Danh sách xác nhận đã đầy.');
      return true;
    }
    const entry = {
      id: randomUUID(),
      name,
      attending,
      guests,
      note,
      event,
      createdAt: new Date().toISOString(),
    };
    rsvps.push(entry);
    await writeList(RSVPS_FILE, rsvps);
    sendJSON(res, 201, { ok: true, rsvp: { id: entry.id, createdAt: entry.createdAt } });
    return true;
  }

  if (url.pathname === '/api/rsvps' && req.method === 'GET') {
    if (!ADMIN_TOKEN || url.searchParams.get('token') !== ADMIN_TOKEN) {
      sendError(res, 404, 'Không tìm thấy.');
      return true;
    }
    const rsvps = await readList(RSVPS_FILE);
    sendJSON(res, 200, { ok: true, count: rsvps.length, rsvps });
    return true;
  }

  sendError(res, 404, 'Không tìm thấy API.');
  return true;
}

function resolveStaticPath(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  if (decoded.includes('\0') || decoded.includes('\\')) return null;

  const normalized = path.posix.normalize(decoded);
  const allowed =
    normalized === '/' ||
    normalized === '/index.html' ||
    normalized === '/favicon.svg' ||
    normalized.startsWith('/assets/');
  if (!allowed) return null;

  const relative = normalized === '/' ? 'index.html' : normalized.replace(/^\/+/, '');
  const filePath = path.resolve(ROOT, relative);
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) return null;
  return filePath;
}

async function serveStatic(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    res.end();
    return;
  }

  const filePath = resolveStaticPath(url.pathname);
  if (!filePath) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Không tìm thấy trang.');
    return;
  }

  let stat;
  try {
    stat = await fsp.stat(filePath);
  } catch {
    stat = null;
  }
  if (!stat || !stat.isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Không tìm thấy trang.');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': stat.size,
    'Cache-Control': 'no-cache',
    'Last-Modified': stat.mtime.toUTCString(),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  };

  if (req.method === 'HEAD') {
    res.writeHead(200, headers);
    res.end();
    return;
  }

  res.writeHead(200, headers);
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    res.destroy();
  });
  stream.pipe(res);
}

const server = http.createServer(async (req, res) => {
  let url;
  try {
    url = new URL(req.url || '/', 'http://localhost');
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Yêu cầu không hợp lệ.');
    return;
  }

  try {
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url);
      return;
    }
    await serveStatic(req, res, url);
  } catch (error) {
    if (res.headersSent) {
      res.destroy();
      return;
    }
    const status = Number(error && error.status) || 500;
    const message = status >= 500 ? 'Máy chủ gặp lỗi.' : String(error.message || 'Yêu cầu không hợp lệ.');
    if (status >= 500) console.error(error);
    sendError(res, status, message);
  }
});

await ensureDataFiles();

server.on('error', (error) => {
  if (error && error.code === 'EADDRINUSE') {
    console.error('Cổng ' + PORT + ' đang được dùng. Hãy đặt PORT khác, ví dụ: PORT=8766 node server.mjs');
  } else {
    console.error(error);
  }
  process.exitCode = 1;
});

server.listen(PORT, HOST, () => {
  console.log('Thiệp cưới đang chạy tại http://' + HOST + ':' + PORT);
  console.log('Thư mục dữ liệu: ' + DATA_DIR);
  if (ADMIN_TOKEN) {
    console.log('Xem RSVP: /api/rsvps?token=...');
  }
});
