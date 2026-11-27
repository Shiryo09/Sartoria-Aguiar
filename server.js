// ========================================================
// SARTORIA AGUIAR — BACKEND SERVER (HARDENED NODE.JS)
// Static Asset Server + Secure REST API
// ========================================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT_DIR = __dirname;
const SRC_DIR = path.join(ROOT_DIR, 'src');
const ASSETS_DIR = path.join(ROOT_DIR, 'assets');
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT_DIR, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const ALLOWED_SUITES = new Set([
  'São Paulo — Jardins',
  'Milão — Montenapoleone',
  'Londres — Savile Row'
]);

const ALLOWED_FIT_FEEDBACK = new Set([
  'Perfeito Sob Medida',
  'Justo / Ajustado',
  'Confortável / Fluido'
]);

// Authoritative server-side catalog for order price validation
const PRODUCT_CATALOG_META = {
  'prod-camisa-giza': {
    name: 'Camisa Social Bespoke — Giza 45',
    category: 'Camisas Sociais',
    fabric: 'Algodão Egípcio Giza 45 • Thomas Mason 140/2',
    price: 680,
    image: '../assets/images/products/Bespoke-principal.jpg'
  },
  'prod-calca-gurkha': {
    name: 'Calça de Alfaiataria Super 150s',
    category: 'Calças de Alfaiataria',
    fabric: 'Lã Fria Australiana Super 150s • Loro Piana',
    price: 980,
    image: '../assets/images/products/S150s-principal.jpg'
  },
  'prod-costume-fullcanvas': {
    name: 'Costume Aguiar Privé — Full Canvas',
    category: 'Ternos & Blazers Privé',
    fabric: 'Lã & Seda Midnight Navy 280g • Scabal',
    price: 3890,
    image: '../assets/images/products/Fcanvas-principal.jpg'
  },
  'prod-blazer-nautico': {
    name: 'Blazer Náutico Double-Breasted 6x2',
    category: 'Ternos & Blazers Privé',
    fabric: 'Lã Hopsack Super 130s • Vitale Barberis Canonico',
    price: 2290,
    image: '../assets/images/products/Breasted-principal.jpg'
  },
  'prod-calca-pleated-flannel': {
    name: 'Calça Sartorial em Flanela Inglesa Fox Brothers',
    category: 'Calças de Alfaiataria',
    fabric: 'Flanela Pura Lã 340g • Fox Brothers Somerset',
    price: 1150,
    image: '../assets/images/products/Fbrothers-principal.jpg'
  },
  'prod-camisa-linho-normandia': {
    name: 'Camisa Sob Medida em Puro Linho da Normandia',
    category: 'Camisas Sociais',
    fabric: 'Linho Puro Orgânico Certificado • Canclini 1925',
    price: 740,
    image: '../assets/images/products/Normandia-principal.jpg'
  }
};

const INSTALLMENT_RATES = {
  1: 0, 2: 0, 3: 0, 4: 0.024, 5: 0.032, 6: 0.041,
  7: 0.052, 8: 0.063, 9: 0.074, 10: 0.085, 12: 0.099
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

// ========================================================
// RATE LIMITER (SLIDING WINDOW PER IP)
// ========================================================
const rateBuckets = new Map();

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(bucketKey, limit, windowMs) {
  const now = Date.now();
  let timestamps = rateBuckets.get(bucketKey);
  if (!timestamps) {
    timestamps = [];
  } else {
    timestamps = timestamps.filter(ts => now - ts < windowMs);
  }
  if (timestamps.length >= limit) {
    rateBuckets.set(bucketKey, timestamps);
    const oldest = timestamps[0];
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000)) };
  }
  timestamps.push(now);
  rateBuckets.set(bucketKey, timestamps);
  if (rateBuckets.size > 5000) {
    for (const [k, list] of rateBuckets.entries()) {
      if (!list.length || now - list[list.length - 1] >= windowMs) {
        rateBuckets.delete(k);
      }
    }
  }
  return { allowed: true, retryAfterSec: 0 };
}

// ========================================================
// JSON PERSISTENCE STORE (data/db.json)
// ========================================================
function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = {
      sessionSecret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
      users: {},
      ordersByEmail: {},
      reviewsByProduct: {}
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), { encoding: 'utf8', mode: 0o600 });
  }
}

function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  const db = JSON.parse(raw);
  if (process.env.SESSION_SECRET) {
    db.sessionSecret = process.env.SESSION_SECRET;
  } else if (!db.sessionSecret) {
    db.sessionSecret = crypto.randomBytes(32).toString('hex');
  }
  if (!db.users) db.users = {};
  if (!db.ordersByEmail) db.ordersByEmail = {};
  if (!db.reviewsByProduct) db.reviewsByProduct = {};
  return db;
}

function writeDb(db) {
  ensureDb();
  const toPersist = { ...db };
  if (process.env.SESSION_SECRET) {
    delete toPersist.sessionSecret;
  }
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(toPersist, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmp, DB_FILE);
}

// ========================================================
// SECURITY HEADERS & SANITIZATION HELPERS
// ========================================================
function applySecurityHeaders(res, isHtml = false) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  if (isHtml) {
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' https://accounts.google.com",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: https:",
        "connect-src 'self' https://accounts.google.com",
        "frame-src https://accounts.google.com",
        "object-src 'none'",
        "base-uri 'self'",
        "frame-ancestors 'none'"
      ].join('; ')
    );
  }
}

function cleanText(val, maxLen = 120) {
  return String(val || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function normalizeEmail(email) {
  return cleanText(email, 160).toLowerCase();
}

function isValidEmail(email) {
  const norm = normalizeEmail(email);
  return norm.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(norm);
}

function isHttpsRequest(req) {
  const fwdProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return Boolean(req.socket?.encrypted || fwdProto === 'https');
}

function isSameOriginWrite(req) {
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (!origin) return true; // Non-browser clients or same-origin without Origin header
  if (!host) return false;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === String(host).split(',')[0].trim();
  } catch (e) {
    return false;
  }
}

// ========================================================
// AUTH & CRYPTO HELPERS
// ========================================================
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  const parts = String(stored || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(String(password), salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function signSessionToken(email, secret, remember = true) {
  const ttlMs = remember ? 7 * 24 * 60 * 60 * 1000 : 12 * 60 * 60 * 1000;
  const now = Date.now();
  const payload = Buffer.from(JSON.stringify({
    email: normalizeEmail(email),
    iat: now,
    exp: now + ttlMs
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token, secret) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed || !parsed.exp || Date.now() > Number(parsed.exp)) {
      return null;
    }
    return parsed;
  } catch (e) {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  header.split(';').forEach(part => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      try {
        out[k] = decodeURIComponent(v);
      } catch (e) {
        // Ignore malformed cookie encoding
      }
    }
  });
  return out;
}

function setSessionCookie(req, res, token, remember = true) {
  const attrs = [
    `aguiar_session=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax'
  ];
  if (isHttpsRequest(req)) {
    attrs.push('Secure');
  }
  if (remember) {
    attrs.push(`Max-Age=${7 * 24 * 60 * 60}`);
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function clearSessionCookie(req, res) {
  const attrs = [
    'aguiar_session=',
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0'
  ];
  if (isHttpsRequest(req)) {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    suite: user.suite || 'São Paulo — Jardins',
    memberId: user.memberId
  };
}

function getAuthenticatedUser(req, db) {
  const cookies = parseCookies(req);
  const token = cookies.aguiar_session;
  const decoded = verifySessionToken(token, db.sessionSecret);
  if (!decoded || !decoded.email) return null;
  return db.users[normalizeEmail(decoded.email)] || null;
}

// ========================================================
// HTTP HELPERS
// ========================================================
function sendJson(res, statusCode, payload, extraHeaders = {}) {
  applySecurityHeaders(res, false);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 262144) { // 256 KB limit
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(new Error('INVALID_JSON'));
        }
        resolve(parsed);
      } catch (e) {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function formatBRL(amount) {
  return Number(amount || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// ========================================================
// API ROUTER
// ========================================================
async function handleApiRequest(req, res, pathname, urlObj) {
  const method = req.method.toUpperCase();
  const clientIp = getClientIp(req);

  // CSRF / Origin check on state-changing requests
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && !isSameOriginWrite(req)) {
    return sendJson(res, 403, { error: 'Origem da requisição não autorizada.' });
  }

  // Global API rate limit: 120 req/min per IP
  const globalLimit = checkRateLimit(`api:${clientIp}`, 120, 60 * 1000);
  if (!globalLimit.allowed) {
    return sendJson(
      res,
      429,
      { error: 'Muitas requisições. Aguarde alguns instantes e tente novamente.' },
      { 'Retry-After': String(globalLimit.retryAfterSec) }
    );
  }

  if (pathname === '/api/health' && method === 'GET') {
    return sendJson(res, 200, { ok: true, service: 'Sartoria Aguiar Backend' });
  }

  if (pathname === '/api/auth/me' && method === 'GET') {
    const db = readDb();
    const user = getAuthenticatedUser(req, db);
    if (!user) {
      return sendJson(res, 200, { user: null, orders: [] });
    }
    const orders = db.ordersByEmail[user.email] || [];
    return sendJson(res, 200, { user: sanitizeUser(user), orders });
  }

  if (pathname === '/api/auth/register' && method === 'POST') {
    const authLimit = checkRateLimit(`auth:${clientIp}`, 20, 15 * 60 * 1000);
    if (!authLimit.allowed) {
      return sendJson(res, 429, { error: 'Muitas tentativas de acesso. Tente novamente em alguns minutos.' }, { 'Retry-After': String(authLimit.retryAfterSec) });
    }

    const body = await readJsonBody(req);
    const name = cleanText(body.name, 80);
    const email = normalizeEmail(body.email);
    const phone = cleanText(body.phone, 30);
    const suite = ALLOWED_SUITES.has(body.suite) ? body.suite : 'São Paulo — Jardins';
    const password = String(body.password || '');

    if (name.length < 2) {
      return sendJson(res, 400, { error: 'Informe seu nome completo para criar o cadastro.' });
    }
    if (!isValidEmail(email)) {
      return sendJson(res, 400, { error: 'Informe um endereço de e-mail válido.' });
    }
    if (password.length < 6 || password.length > 128) {
      return sendJson(res, 400, { error: 'A senha deve conter entre 6 e 128 caracteres.' });
    }

    const db = readDb();
    if (db.users[email]) {
      return sendJson(res, 409, { error: 'Não foi possível concluir o cadastro com este e-mail. Tente fazer login.', code: 'EMAIL_EXISTS' });
    }

    const user = {
      name,
      email,
      phone,
      suite,
      memberId: `#AG-${new Date().getFullYear()}-${crypto.randomInt(10, 99)}`,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString()
    };

    db.users[email] = user;
    if (!db.ordersByEmail[email]) db.ordersByEmail[email] = [];
    writeDb(db);

    const remember = body.remember !== false;
    const token = signSessionToken(email, db.sessionSecret, remember);
    setSessionCookie(req, res, token, remember);
    return sendJson(res, 201, { user: sanitizeUser(user), orders: [] });
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    const authLimit = checkRateLimit(`auth:${clientIp}`, 20, 15 * 60 * 1000);
    if (!authLimit.allowed) {
      return sendJson(res, 429, { error: 'Muitas tentativas de login. Aguarde alguns minutos.' }, { 'Retry-After': String(authLimit.retryAfterSec) });
    }

    const body = await readJsonBody(req);
    const email = normalizeEmail(body.email);
    const password = String(body.password || '');

    if (!isValidEmail(email) || !password || password.length > 128) {
      return sendJson(res, 400, { error: 'Informe um e-mail válido e sua senha.' });
    }

    const db = readDb();
    const user = db.users[email];
    // Uniform response prevents user enumeration
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return sendJson(res, 401, { error: 'E-mail ou senha inválidos.', code: 'INVALID_CREDENTIALS' });
    }

    const remember = body.remember !== false;
    const token = signSessionToken(email, db.sessionSecret, remember);
    setSessionCookie(req, res, token, remember);
    const orders = db.ordersByEmail[email] || [];
    return sendJson(res, 200, { user: sanitizeUser(user), orders });
  }

  if (pathname === '/api/auth/change-password' && method === 'POST') {
    const db = readDb();
    const user = getAuthenticatedUser(req, db);
    if (!user) {
      return sendJson(res, 401, { error: 'Faça login antes de alterar sua senha.' });
    }

    const body = await readJsonBody(req);
    const currentPassword = String(body.currentPassword || '');
    const newPassword = String(body.newPassword || '');

    if (!verifyPassword(currentPassword, user.passwordHash)) {
      return sendJson(res, 401, { error: 'Senha atual incorreta.' });
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      return sendJson(res, 400, { error: 'A nova senha deve ter entre 6 e 128 caracteres.' });
    }

    user.passwordHash = hashPassword(newPassword);
    writeDb(db);
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    clearSessionCookie(req, res);
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/orders' && method === 'GET') {
    const db = readDb();
    const user = getAuthenticatedUser(req, db);
    if (!user) {
      return sendJson(res, 401, { error: 'Autenticação necessária.', orders: [] });
    }
    return sendJson(res, 200, { orders: db.ordersByEmail[user.email] || [] });
  }

  if (pathname === '/api/orders' && method === 'POST') {
    const body = await readJsonBody(req);
    const items = Array.isArray(body.items) ? body.items.slice(0, 25) : [];
    const paymentMethod = String(body.paymentMethod || 'pix');
    const installments = parseInt(body.installments, 10) || 1;

    if (items.length === 0) {
      return sendJson(res, 400, { error: 'Sua sacola está vazia.' });
    }

    let multiplier = 1;
    let idPrefix = 'PX';
    let statusDesc = 'Pagamento via PIX confirmado. Encaminhado para corte manual.';
    let note = 'Entrada na fila de confecção e prova. Seu Master Tailor entrará em contato para agendar sua suíte.';

    if (paymentMethod === 'pix') {
      multiplier = 0.95;
      idPrefix = 'PX';
    } else if (paymentMethod === 'card') {
      const rate = INSTALLMENT_RATES[installments] ?? 0;
      multiplier = 1 + rate;
      idPrefix = 'AG';
      statusDesc = 'Pedido aprovado no cartão. Encaminhado para corte manual.';
      note = 'Entrada na fila de confecção e prova. Concierge agendará o horário na sua suíte.';
    } else if (paymentMethod === 'concierge') {
      multiplier = 1;
      idPrefix = 'CN';
      statusDesc = 'Faturamento em análise pelo Concierge particular.';
      note = 'Protocolo aberto. Confecção liberada e prova pré-agendada.';
    } else {
      return sendJson(res, 400, { error: 'Método de pagamento inválido.' });
    }

    const db = readDb();
    const user = getAuthenticatedUser(req, db);
    const baseOrderNum = crypto.randomInt(1000, 9999);
    const createdOrders = [];

    for (let idx = 0; idx < items.length; idx++) {
      const reqItem = items[idx];
      if (!reqItem || typeof reqItem !== 'object') {
        return sendJson(res, 400, { error: 'Item inválido no pedido.' });
      }
      const meta = PRODUCT_CATALOG_META[reqItem.id];
      if (!meta) {
        return sendJson(res, 400, { error: 'Produto inválido no pedido.' });
      }
      const qty = Math.min(20, Math.max(1, parseInt(reqItem.qty, 10) || 1));
      const orderId = items.length === 1
        ? `${idPrefix}-${baseOrderNum}`
        : `${idPrefix}-${baseOrderNum}-${idx + 1}`;
      const qtyLabel = qty > 1 ? ` (${qty}x)` : '';
      const totalValue = meta.price * qty * multiplier;
      const customTag = cleanText(reqItem.tag, 180);

      const orderRecord = {
        id: orderId,
        productId: reqItem.id,
        title: `${meta.name}${qtyLabel}`,
        category: meta.category,
        fabric: `${meta.fabric}${customTag ? ` • ${customTag}` : ''}`,
        price: formatBRL(totalValue),
        totalNumeric: Number(totalValue.toFixed(2)),
        date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }),
        status: 'processing',
        statusLabel: 'Em Processamento',
        statusDesc,
        step: 2,
        badgeColor: 'gold',
        note,
        image: meta.image
      };

      createdOrders.push(orderRecord);
    }

    if (user) {
      if (!db.ordersByEmail[user.email]) db.ordersByEmail[user.email] = [];
      for (let i = createdOrders.length - 1; i >= 0; i--) {
        db.ordersByEmail[user.email].unshift(createdOrders[i]);
      }
      writeDb(db);
      return sendJson(res, 201, {
        created: createdOrders,
        orders: db.ordersByEmail[user.email]
      });
    }

    // Anonymous guest checkout does not expose or share a public _guest order bucket
    return sendJson(res, 201, {
      created: createdOrders,
      orders: []
    });
  }

  if (pathname === '/api/reviews' && method === 'GET') {
    const db = readDb();
    const productId = urlObj.searchParams.get('productId');
    if (productId) {
      if (!PRODUCT_CATALOG_META[productId]) {
        return sendJson(res, 404, { error: 'Produto não encontrado.' });
      }
      return sendJson(res, 200, { reviews: db.reviewsByProduct[productId] || [] });
    }
    return sendJson(res, 200, { reviewsByProduct: db.reviewsByProduct });
  }

  if (pathname === '/api/reviews' && method === 'POST') {
    const revLimit = checkRateLimit(`reviews:${clientIp}`, 15, 15 * 60 * 1000);
    if (!revLimit.allowed) {
      return sendJson(res, 429, { error: 'Limite de avaliações atingido. Aguarde alguns minutos.' }, { 'Retry-After': String(revLimit.retryAfterSec) });
    }

    const body = await readJsonBody(req);
    const productId = cleanText(body.productId, 60);
    if (!PRODUCT_CATALOG_META[productId]) {
      return sendJson(res, 400, { error: 'Produto não encontrado para avaliação.' });
    }
    const title = cleanText(body.title, 120);
    const comment = cleanText(body.comment, 1200);
    if (title.length < 2 || comment.length < 3) {
      return sendJson(res, 400, { error: 'Preencha título e comentário da avaliação.' });
    }

    const db = readDb();
    const user = getAuthenticatedUser(req, db);
    const author = cleanText(body.author || (user && user.name) || 'Membro Privé', 80) || 'Membro Privé';
    const initials = author.split(/\s+/).map(w => w[0]).join('').substring(0, 2).toUpperCase() || 'MP';
    const rating = Math.min(5, Math.max(1, parseInt(body.rating, 10) || 5));
    const fitFeedback = ALLOWED_FIT_FEEDBACK.has(body.fitFeedback) ? body.fitFeedback : 'Perfeito Sob Medida';

    const review = {
      author,
      initials,
      location: (user && user.suite) || 'Suíte Jardins — São Paulo',
      verified: Boolean(user),
      rating,
      date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }),
      variant: cleanText(body.variant || 'Configuração Sob Medida', 120),
      fitFeedback,
      title,
      comment
    };

    if (!Array.isArray(db.reviewsByProduct[productId])) {
      db.reviewsByProduct[productId] = [];
    }
    db.reviewsByProduct[productId].unshift(review);
    writeDb(db);

    return sendJson(res, 201, {
      review,
      reviews: db.reviewsByProduct[productId]
    });
  }

  return sendJson(res, 404, { error: 'Rota da API não encontrada.' });
}

// ========================================================
// STATIC FILE SERVER (/src/* and /assets/*)
// ========================================================
function serveStatic(req, res, pathname) {
  const method = req.method.toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    applySecurityHeaders(res, false);
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Método não permitido');
    return;
  }

  if (pathname === '/' || pathname === '/index.html') {
    applySecurityHeaders(res, false);
    res.writeHead(302, { Location: '/src/index.html' });
    res.end();
    return;
  }

  let baseDir = null;
  let relPath = null;
  if (pathname.startsWith('/src/')) {
    baseDir = SRC_DIR;
    relPath = pathname.slice('/src/'.length);
  } else if (pathname.startsWith('/assets/')) {
    baseDir = ASSETS_DIR;
    relPath = pathname.slice('/assets/'.length);
  } else {
    applySecurityHeaders(res, false);
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Não encontrado');
    return;
  }

  let decodedRel = '';
  try {
    decodedRel = decodeURIComponent(relPath);
  } catch (e) {
    applySecurityHeaders(res, false);
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Caminho inválido');
    return;
  }

  // Block dotfiles (.git, .env, .DS_Store, etc.) and null bytes
  if (decodedRel.includes('\0') || decodedRel.split(/[\\/]/).some(seg => seg.startsWith('.'))) {
    applySecurityHeaders(res, false);
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Acesso negado');
    return;
  }

  const fullPath = path.resolve(baseDir, decodedRel);
  if (!fullPath.startsWith(baseDir + path.sep) && fullPath !== baseDir) {
    applySecurityHeaders(res, false);
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Acesso negado');
    return;
  }

  fs.stat(fullPath, (err, stats) => {
    if (err || !stats.isFile()) {
      applySecurityHeaders(res, false);
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Arquivo não encontrado');
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    applySecurityHeaders(res, ext === '.html');
    res.writeHead(200, { 'Content-Type': contentType });
    if (method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(fullPath).pipe(res);
  });
}

function createAppServer() {
  return http.createServer(async (req, res) => {
    try {
      if (!req.url || req.url.length > 2048) {
        return sendJson(res, 414, { error: 'URL muito longa.' });
      }
      const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const pathname = urlObj.pathname;

      if (pathname.startsWith('/api/')) {
        await handleApiRequest(req, res, pathname, urlObj);
        return;
      }

      serveStatic(req, res, pathname);
    } catch (err) {
      if (err && err.message === 'PAYLOAD_TOO_LARGE') {
        return sendJson(res, 413, { error: 'Corpo da requisição muito grande.' });
      }
      if (err && err.message === 'INVALID_JSON') {
        return sendJson(res, 400, { error: 'JSON inválido.' });
      }
      console.error('Erro interno do servidor:', err);
      if (!res.headersSent) {
        sendJson(res, 500, { error: 'Erro interno no servidor.' });
      }
    }
  });
}

if (require.main === module) {
  ensureDb();
  const server = createAppServer();
  server.listen(PORT, HOST, () => {
    const localHost = HOST === '0.0.0.0' ? 'localhost' : HOST;
    console.log(`\n  Sartoria Aguiar Atelier Server ativo!`);
    console.log(`  Site:  http://${localHost}:${PORT}`);
    console.log(`  API:   http://${localHost}:${PORT}/api/health`);
    console.log(`  Banco: ${DB_FILE}\n`);
  });
}

module.exports = { createAppServer, PRODUCT_CATALOG_META };
