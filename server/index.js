import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sendWhatsAppMessage } from './whatsapp.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const port = Number(process.env.PORT || 3001);

const sessions = [];
const history = [];

function json(response, status, data) {
  response.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  response.end(JSON.stringify(data));
}

function parseBody(request) {
  return new Promise((resolve, reject) => {
    let body = '';
    request.on('data', (chunk) => {
      body += chunk;
    });
    request.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
  });
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

function createSession(payload) {
  const durationMinutes = Number(payload.durationMinutes ?? 15);
  const amount = Number(payload.amount ?? 0);
  const startTime = new Date();

  const session = {
    id: randomUUID(),
    childName: String(payload.childName || '').trim(),
    parentPhone: String(payload.parentPhone || '').trim(),
    startTime: startTime.toISOString(),
    endTime: addMinutes(startTime, durationMinutes).toISOString(),
    status: 'active',
    paymentStatus: payload.paymentStatus || 'paid',
    paymentMethod: payload.paymentMethod,
    toyType: payload.toyType,
    whatsappSent: false,
    totalPaid: amount,
  };

  sessions.push(session);
  return session;
}

function finishSession(id) {
  const index = sessions.findIndex((session) => session.id === id);
  if (index === -1) return null;

  const [session] = sessions.splice(index, 1);
  const completed = {
    ...session,
    status: 'completed',
    endTime: new Date().toISOString(),
  };
  history.push(completed);
  return completed;
}

async function serveStatic(request, response) {
  if (!existsSync(distDir)) {
    json(response, 404, { error: 'Frontend ainda não foi gerado. Rode npm run build.' });
    return;
  }

  const url = new URL(request.url, `http://${request.headers.host}`);
  const requestedPath = url.pathname === '/' ? '/index.html' : url.pathname;
  const filePath = path.join(distDir, requestedPath);
  const safePath = filePath.startsWith(distDir) ? filePath : path.join(distDir, 'index.html');
  const finalPath = existsSync(safePath) ? safePath : path.join(distDir, 'index.html');

  const ext = path.extname(finalPath);
  const contentTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
  };

  const content = await readFile(finalPath);
  response.writeHead(200, { 'Content-Type': contentTypes[ext] || 'application/octet-stream' });
  response.end(content);
}

async function handleApi(request, response) {
  const url = new URL(request.url, `http://${request.headers.host}`);

  if (request.method === 'OPTIONS') {
    json(response, 204, {});
    return;
  }

  if (request.method === 'GET' && url.pathname === '/api/sessions') {
    json(response, 200, { sessions, history });
    return;
  }

  if (request.method === 'POST' && url.pathname === '/api/sessions') {
    const body = await parseBody(request);
    if (!body.childName || !body.parentPhone) {
      json(response, 400, { error: 'Nome da criança e telefone do responsável são obrigatórios.' });
      return;
    }

    json(response, 201, createSession(body));
    return;
  }

  const addTimeMatch = url.pathname.match(/^\/api\/sessions\/([^/]+)\/add-time$/);
  if (request.method === 'POST' && addTimeMatch) {
    const body = await parseBody(request);
    const session = sessions.find((item) => item.id === addTimeMatch[1]);
    if (!session) {
      json(response, 404, { error: 'Sessão não encontrada.' });
      return;
    }

    session.endTime = addMinutes(new Date(session.endTime), Number(body.extraMinutes ?? 15)).toISOString();
    session.totalPaid += Number(body.extraAmount ?? 0);
    session.whatsappSent = false;
    json(response, 200, session);
    return;
  }

  const finishMatch = url.pathname.match(/^\/api\/sessions\/([^/]+)\/finish$/);
  if (request.method === 'POST' && finishMatch) {
    const completed = finishSession(finishMatch[1]);
    if (!completed) {
      json(response, 404, { error: 'Sessão não encontrada.' });
      return;
    }
    json(response, 200, completed);
    return;
  }

  const paymentMatch = url.pathname.match(/^\/api\/sessions\/([^/]+)\/payment$/);
  if (request.method === 'POST' && paymentMatch) {
    const body = await parseBody(request);
    const session = sessions.find((item) => item.id === paymentMatch[1]) || history.find((item) => item.id === paymentMatch[1]);
    if (!session) {
      json(response, 404, { error: 'Sessão não encontrada.' });
      return;
    }

    session.paymentStatus = body.paymentStatus || session.paymentStatus;
    session.paymentMethod = body.paymentMethod || session.paymentMethod;
    json(response, 200, session);
    return;
  }

  json(response, 404, { error: 'Rota não encontrada.' });
}

async function checkExpiredSessions() {
  const now = Date.now();

  for (const session of sessions) {
    if (session.whatsappSent || new Date(session.endTime).getTime() > now) continue;

    try {
      await sendWhatsAppMessage({
        to: session.parentPhone,
        childName: session.childName,
        endTime: session.endTime,
      });
      session.whatsappSent = true;
    } catch (error) {
      console.error(`[WhatsApp] Falha ao notificar ${session.parentPhone}:`, error.message);
    }
  }
}

createServer(async (request, response) => {
  try {
    if (request.url?.startsWith('/api/')) {
      await handleApi(request, response);
      return;
    }

    await serveStatic(request, response);
  } catch (error) {
    console.error(error);
    json(response, 500, { error: 'Erro interno do servidor.' });
  }
}).listen(port, () => {
  console.log(`PlayPark server em http://localhost:${port}`);
  console.log(`WhatsApp provider: ${process.env.WHATSAPP_PROVIDER || 'mock'}`);
});

setInterval(checkExpiredSessions, 5000);
