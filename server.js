// ========================================================
// SARTORIA AGUIAR — BACKEND SERVER (ZERO-DEPENDENCY NODE.JS)
// Static Asset Server + REST API (Auth, Orders & Reviews)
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
// JSON PERSISTENCE STORE (data/db.json)
// ========================================================
function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = {
      sessionSecret: crypto.randomBytes(32).toString('hex'),
      users: {},
      ordersByEmail: {},
      reviewsByProduct: {}
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
  }
}

function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  const db = JSON.parse(raw);
  if (!db.sessionSecret) db.sessionSecret = crypto.randomBytes(32).toString('hex');
  if (!db.users) db.users = {};
  if (!db.ordersByEmail) db.ordersByEmail = {};
  if (!db.reviewsByProduct) db.reviewsByProduct = {};
  return db;
}

function writeDb(db) {
  ensureDb();
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmp, DB_FILE);
}

// ========================================================
// AUTH & CRYPTO HELPERS
// ========================================================
function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(email));
}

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

function signSessionToken(email, secret) {
  const payload = Buffer.from(JSON.stringify({
    email: normalizeEmail(email),
    iat: Date.now()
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
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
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
      out[k] = decodeURIComponent(v);
    }
  });
  return out;
}

function setSessionCookie(res, token, remember = true) {
  const attrs = [
    `aguiar_session=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax'
  ];
  if (remember) {
    attrs.push(`Max-Age=${60 * 60 * 24 * 30}`);
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', 'aguiar_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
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
function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 1e6) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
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

  if (pathname === '/api/health' && method === 'GET') {
    return sendJson(res, 200, { ok: true, service: 'Sartoria Aguiar Backend', timestamp: new Date().toISOString() });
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
    const body = await readJsonBody(req);
    const name = String(body.name || '').trim();
    const email = normalizeEmail(body.email);
    const phone = String(body.phone || '').trim();
    const suite = String(body.suite || 'São Paulo — Jardins').trim();
    const password = String(body.password || '');

    if (name.length < 2) {
      return sendJson(res, 400, { error: 'Informe seu nome completo para criar o cadastro.' });
    }
    if (!isValidEmail(email)) {
      return sendJson(res, 400, { error: 'Informe um endereço de e-mail válido.' });
    }
    if (password.length < 6) {
      return sendJson(res, 400, { error: 'A senha deve conter pelo menos 6 caracteres.' });
    }

    const db = readDb();
    if (db.users[email]) {
      return sendJson(res, 409, { error: `O e-mail ${email} já está cadastrado.`, code: 'EMAIL_EXISTS' });
    }

    const user = {
      name,
      email,
      phone,
      suite,
      memberId: `#AG-${new Date().getFullYear()}-${Math.floor(10 + Math.random() * 89)}`,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString()
    };

    db.users[email] = user;
    if (!db.ordersByEmail[email]) db.ordersByEmail[email] = [];
    writeDb(db);

    const token = signSessionToken(email, db.sessionSecret);
    setSessionCookie(res, token, body.remember !== false);
    return sendJson(res, 201, { user: sanitizeUser(user), orders: [] });
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    const body = await readJsonBody(req);
    const email = normalizeEmail(body.email);
    const password = String(body.password || '');

    if (!isValidEmail(email)) {
      return sendJson(res, 400, { error: 'Digite um endereço de e-mail válido para entrar.' });
    }
    if (!password) {
      return sendJson(res, 400, { error: 'Digite sua senha de acesso.' });
    }

    const db = readDb();
    const user = db.users[email];
    if (!user) {
      return sendJson(res, 404, { error: `Nenhuma conta encontrada para ${email}.`, code: 'EMAIL_NOT_FOUND' });
    }
    if (!verifyPassword(password, user.passwordHash)) {
      return sendJson(res, 401, { error: 'Senha incorreta. Confira sua senha ou clique em ESQUECEU? para redefinir.' });
    }

    const token = signSessionToken(email, db.sessionSecret);
    setSessionCookie(res, token, body.remember !== false);
    const orders = db.ordersByEmail[email] || [];
    return sendJson(res, 200, { user: sanitizeUser(user), orders });
  }

  if (pathname === '/api/auth/reset-password' && method === 'POST') {
    const body = await readJsonBody(req);
    const email = normalizeEmail(body.email);
    const newPassword = String(body.newPassword || '');

    if (!isValidEmail(email)) {
      return sendJson(res, 400, { error: 'Informe um endereço de e-mail válido.' });
    }
    if (newPassword.length < 6) {
      return sendJson(res, 400, { error: 'A nova senha deve ter pelo menos 6 caracteres.' });
    }

    const db = readDb();
    const user = db.users[email];
    if (!user) {
      return sendJson(res, 404, { error: `Não encontramos cadastro para ${email}.`, code: 'EMAIL_NOT_FOUND' });
    }

    user.passwordHash = hashPassword(newPassword);
    writeDb(db);
    return sendJson(res, 200, { ok: true, email });
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    clearSessionCookie(res);
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/orders' && method === 'GET') {
    const db = readDb();
    const user = getAuthenticatedUser(req, db);
    if (!user) {
      return sendJson(res, 200, { orders: [] });
    }
    return sendJson(res, 200, { orders: db.ordersByEmail[user.email] || [] });
  }

  if (pathname === '/api/orders' && method === 'POST') {
    const body = await readJsonBody(req);
    const items = Array.isArray(body.items) ? body.items : [];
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
    }

    const db = readDb();
    const user = getAuthenticatedUser(req, db);
    const ownerKey = user ? user.email : '_guest';
    if (!db.ordersByEmail[ownerKey]) db.ordersByEmail[ownerKey] = [];

    const baseOrderNum = Math.floor(1000 + Math.random() * 9000);
    const createdOrders = [];

    for (let idx = 0; idx < items.length; idx++) {
      const reqItem = items[idx];
      const meta = PRODUCT_CATALOG_META[reqItem.id];
      if (!meta) {
        return sendJson(res, 400, { error: `Produto inválido no pedido: ${reqItem.id}` });
      }
      const qty = Math.min(20, Math.max(1, parseInt(reqItem.qty, 10) || 1));
      const orderId = items.length === 1
        ? `${idPrefix}-${baseOrderNum}`
        : `${idPrefix}-${baseOrderNum}-${idx + 1}`;
      const qtyLabel = qty > 1 ? ` (${qty}x)` : '';
      const totalValue = meta.price * qty * multiplier;
      const customTag = String(reqItem.tag || '').trim();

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

      db.ordersByEmail[ownerKey].unshift(orderRecord);
      createdOrders.push(orderRecord);
    }

    writeDb(db);
    return sendJson(res, 201, {
      created: createdOrders,
      orders: db.ordersByEmail[ownerKey]
    });
  }

  if (pathname === '/api/reviews' && method === 'GET') {
    const db = readDb();
    const productId = urlObj.searchParams.get('productId');
    if (productId) {
      return sendJson(res, 200, { reviews: db.reviewsByProduct[productId] || [] });
    }
    return sendJson(res, 200, { reviewsByProduct: db.reviewsByProduct });
  }

  if (pathname === '/api/reviews' && method === 'POST') {
    const body = await readJsonBody(req);
    const productId = String(body.productId || '').trim();
    if (!PRODUCT_CATALOG_META[productId]) {
      return sendJson(res, 400, { error: 'Produto não encontrado para avaliação.' });
    }
    const title = String(body.title || '').trim();
    const comment = String(body.comment || '').trim();
    if (!title || !comment) {
      return sendJson(res, 400, { error: 'Preencha título e comentário da avaliação.' });
    }

    const db = readDb();
    const user = getAuthenticatedUser(req, db);
    const author = String(body.author || (user && user.name) || 'Membro Privé').trim().slice(0, 80);
    const initials = author.split(/\s+/).map(w => w[0]).join('').substring(0, 2).toUpperCase() || 'MP';
    const rating = Math.min(5, Math.max(1, parseInt(body.rating, 10) || 5));

    const review = {
      author,
      initials,
      location: (user && user.suite) || 'Suíte Jardins — São Paulo',
      verified: Boolean(user),
      rating,
      date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }),
      variant: String(body.variant || 'Configuração Sob Medida').slice(0, 120),
      fitFeedback: String(body.fitFeedback || 'Perfeito Sob Medida').slice(0, 60),
      title: title.slice(0, 120),
      comment: comment.slice(0, 1200)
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
  if (pathname === '/' || pathname === '/index.html') {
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
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Não encontrado');
    return;
  }

  const decodedRel = decodeURIComponent(relPath);
  const fullPath = path.resolve(baseDir, decodedRel);
  if (!fullPath.startsWith(baseDir + path.sep) && fullPath !== baseDir) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Acesso negado');
    return;
  }

  fs.stat(fullPath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Arquivo não encontrado');
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(fullPath).pipe(res);
  });
}

function createAppServer() {
  return http.createServer(async (req, res) => {
    try {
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
