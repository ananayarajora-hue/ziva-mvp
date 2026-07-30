const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const storageDir = path.join(root, 'storage');
const stateFile = path.join(storageDir, 'web-state.json');
const usersFile = path.join(storageDir, 'users.json');
const sessionsFile = path.join(storageDir, 'sessions.json');
const port = Number(process.env.PORT || 8092);
const host = process.env.HOST || '0.0.0.0';
const sessionCookieName = 'ziva_session';

const defaultState = {
    inventory: [
        { key: 'medical_vehicle', item: '4x4 Medical Response Unit', available: 1, deployed: 0, notes: 'Ready for field movement' },
        { key: 'utility_truck', item: 'High-clearance utility truck', available: 1, deployed: 0, notes: 'Use for partial roads' },
        { key: 'medical_kits', item: 'Responder medical kits', available: 18, deployed: 4, notes: 'Prioritise urgent care sites' },
        { key: 'water_packs', item: 'Water purification packs', available: 240, deployed: 80, notes: 'Suitable for Mabini route' },
        { key: 'food_packs', item: 'Food packs', available: 420, deployed: 160, notes: 'Ready for partner delivery' },
        { key: 'shelter_kits', item: 'Shelter kits', available: 90, deployed: 35, notes: 'Can support temporary shelter requests' }
    ],
    requests: [
        { id: 'REQ-1001', location: 'Barangay San Roque', lat: 10.3298, lng: 123.9144, resourceKey: 'medical_kits', resourceLabel: 'Responder medical kits', quantity: 12, urgency: 'Critical', requestedBy: 'Ziva Team Alpha', reason: 'Responder team reports medical kits will run out within two hours.', status: 'Pending operator review', requestedAt: 'Today 08:35' },
        { id: 'REQ-1002', location: 'Barangay Mabini', lat: 10.3529, lng: 123.8921, resourceKey: 'water_packs', resourceLabel: 'Water purification packs', quantity: 150, urgency: 'High', requestedBy: 'Partner NGO: WaterAid Cebu', reason: 'Water distribution stock is below half-day coverage.', status: 'Pending operator review', requestedAt: 'Today 09:10' }
    ],
    reviewedAlerts: [],
    approvedRoute: false,
    routeDestinationId: null
};

const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.ico': 'image/x-icon'
};

function ensureStorage() {
    if (!fs.existsSync(storageDir)) fs.mkdirSync(storageDir, { recursive: true });
}

function readState() {
    ensureStorage();
    if (!fs.existsSync(stateFile)) {
        writeState(defaultState);
        return structuredClone(defaultState);
    }

    try {
        return { ...structuredClone(defaultState), ...JSON.parse(fs.readFileSync(stateFile, 'utf8')) };
    } catch (error) {
        return structuredClone(defaultState);
    }
}

function writeState(state) {
    ensureStorage();
    fs.writeFileSync(stateFile, JSON.stringify(state, null, 2));
}

function readJsonFile(filePath, fallback) {
    ensureStorage();
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2));
        return structuredClone(fallback);
    }

    try {
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (error) {
        return structuredClone(fallback);
    }
}

function writeJsonFile(filePath, data) {
    ensureStorage();
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
    const hash = crypto.pbkdf2Sync(password, salt, 120000, 32, 'sha256').toString('hex');
    return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
    const [salt, hash] = String(stored || '').split(':');
    if (!salt || !hash) return false;
    const candidate = hashPassword(password, salt).split(':')[1];
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(candidate, 'hex'));
}

function safeUser(user) {
    if (!user) return null;
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        organisation: user.organisation,
        createdAt: user.createdAt
    };
}

function normaliseEmail(email) {
    return String(email || '').trim().toLowerCase();
}

function readUsers() {
    const users = readJsonFile(usersFile, []);
    if (users.length) return users;

    const seedUser = {
        id: 'usr-demo-manager',
        name: 'Demo Operations Manager',
        email: 'manager@ziva.demo',
        role: 'operations-manager',
        organisation: 'Ziva Operations Desk',
        passwordHash: hashPassword('ZivaDemo123!'),
        createdAt: new Date().toISOString()
    };
    writeJsonFile(usersFile, [seedUser]);
    return [seedUser];
}

function readSessions() {
    const sessions = readJsonFile(sessionsFile, []);
    const now = Date.now();
    const active = sessions.filter((session) => new Date(session.expiresAt).getTime() > now);
    if (active.length !== sessions.length) writeJsonFile(sessionsFile, active);
    return active;
}

function createSession(user) {
    const sessions = readSessions();
    const session = {
        token: crypto.randomBytes(32).toString('hex'),
        userId: user.id,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString()
    };
    sessions.push(session);
    writeJsonFile(sessionsFile, sessions);
    return session;
}

function deleteSession(token) {
    writeJsonFile(sessionsFile, readSessions().filter((session) => session.token !== token));
}

function parseCookies(request) {
    return Object.fromEntries(String(request.headers.cookie || '').split(';').map((part) => {
        const [key, ...value] = part.trim().split('=');
        return [key, decodeURIComponent(value.join('='))];
    }).filter(([key]) => key));
}

function cookieHeader(token) {
    return `${sessionCookieName}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=43200`;
}

function clearCookieHeader() {
    return `${sessionCookieName}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`;
}

function currentUser(request) {
    const token = parseCookies(request)[sessionCookieName];
    if (!token) return null;
    const session = readSessions().find((item) => item.token === token);
    if (!session) return null;
    return readUsers().find((user) => user.id === session.userId) || null;
}

function canOperate(user) {
    return ['operations-manager', 'partner'].includes(user?.role);
}

function canManage(user) {
    return user?.role === 'operations-manager';
}

function sendJson(response, data, status = 200) {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Credentials': 'true' });
    response.end(JSON.stringify(data));
}

function sendJsonWithHeaders(response, data, status = 200, extraHeaders = {}) {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Credentials': 'true', ...extraHeaders });
    response.end(JSON.stringify(data));
}

function sendError(response, message, status = 400) {
    sendJson(response, { error: message }, status);
}

function readBody(request) {
    return new Promise((resolve, reject) => {
        let body = '';
        request.on('data', (chunk) => {
            body += chunk;
            if (body.length > 1_000_000) {
                request.destroy();
                reject(new Error('Request body too large'));
            }
        });
        request.on('end', () => {
            if (!body) {
                resolve({});
                return;
            }
            try {
                resolve(JSON.parse(body));
            } catch (error) {
                reject(new Error('Invalid JSON body'));
            }
        });
    });
}

function cleanRequest(payload) {
    const resourceKey = String(payload.resourceKey || 'medical_kits').replace(/[^a-z0-9_]/gi, '');
    return {
        id: `REQ-${Date.now().toString().slice(-6)}`,
        location: String(payload.location || 'Unknown location').slice(0, 120),
        lat: Number(payload.lat || 10.3157),
        lng: Number(payload.lng || 123.8854),
        resourceKey,
        resourceLabel: String(payload.resourceLabel || resourceKey.replaceAll('_', ' ')).slice(0, 120),
        quantity: Math.max(Number(payload.quantity || 1), 1),
        urgency: String(payload.urgency || 'High').slice(0, 30),
        requestedBy: String(payload.requestedBy || 'Field responder').slice(0, 120),
        reason: String(payload.reason || 'Resource running low in the field.').slice(0, 500),
        status: 'Pending operator review',
        requestedAt: 'Demo now'
    };
}

function applyResourceAction(state, payload) {
    const request = state.requests.find((item) => item.id === payload.id);
    if (!request) return state;

    const partner = String(payload.partner || '').slice(0, 160);
    const nextPartner = String(payload.nextPartner || '').slice(0, 160);

    if (payload.action === 'send') {
        request.status = `Request sent to ${partner}`;
        request.assignedPartner = partner;
    }

    if (payload.action === 'reject') {
        request.status = nextPartner ? `Rejected by ${partner}; request sent to ${nextPartner}` : 'Rejected; no further partner available';
        request.rejectedPartner = partner;
        request.assignedPartner = nextPartner;
    }

    if (payload.action === 'accept') {
        request.status = `Accepted by ${partner}`;
        request.assignedPartner = partner;
        const stock = state.inventory.find((item) => item.key === request.resourceKey);
        if (stock) {
            const allocated = Math.min(Number(request.quantity || 0), Number(stock.available || 0));
            stock.available = Math.max(Number(stock.available || 0) - allocated, 0);
            stock.deployed = Number(stock.deployed || 0) + allocated;
            request.quantityAllocated = allocated;
        }
    }

    return state;
}

async function handleApi(request, response, pathname) {
    if (request.method === 'OPTIONS') {
        response.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Credentials': 'true'
        });
        response.end();
        return;
    }

    if (pathname === '/api/health') {
        sendJson(response, { ok: true, mode: 'backend' });
        return;
    }

    if (pathname === '/api/auth/me' && request.method === 'GET') {
        sendJson(response, { ok: true, user: safeUser(currentUser(request)) });
        return;
    }

    if (pathname === '/api/auth/signup' && request.method === 'POST') {
        const payload = await readBody(request);
        const email = normaliseEmail(payload.email);
        const password = String(payload.password || '');
        const name = String(payload.name || '').trim().slice(0, 120);
        const role = ['operations-manager', 'field-reporter', 'partner'].includes(payload.role) ? payload.role : 'field-reporter';
        const organisation = String(payload.organisation || (role === 'partner' ? 'Partner organisation' : 'Ziva Operations Desk')).trim().slice(0, 120);

        if (!name || !email.includes('@') || password.length < 8) {
            sendError(response, 'Enter a name, valid email, and password of at least 8 characters.', 422);
            return;
        }

        const users = readUsers();
        if (users.some((user) => user.email === email)) {
            sendError(response, 'An account with that email already exists.', 409);
            return;
        }

        const user = {
            id: `usr-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`,
            name,
            email,
            role,
            organisation,
            passwordHash: hashPassword(password),
            createdAt: new Date().toISOString()
        };
        users.push(user);
        writeJsonFile(usersFile, users);
        const session = createSession(user);
        sendJsonWithHeaders(response, { ok: true, user: safeUser(user) }, 201, { 'Set-Cookie': cookieHeader(session.token) });
        return;
    }

    if (pathname === '/api/auth/login' && request.method === 'POST') {
        const payload = await readBody(request);
        const email = normaliseEmail(payload.email);
        const user = readUsers().find((item) => item.email === email);

        if (!user || !verifyPassword(String(payload.password || ''), user.passwordHash)) {
            sendError(response, 'Email or password is incorrect.', 401);
            return;
        }

        const session = createSession(user);
        sendJsonWithHeaders(response, { ok: true, user: safeUser(user) }, 200, { 'Set-Cookie': cookieHeader(session.token) });
        return;
    }

    if (pathname === '/api/auth/logout' && request.method === 'POST') {
        const token = parseCookies(request)[sessionCookieName];
        if (token) deleteSession(token);
        sendJsonWithHeaders(response, { ok: true }, 200, { 'Set-Cookie': clearCookieHeader() });
        return;
    }

    const user = currentUser(request);
    if (!user) {
        sendError(response, 'Authentication required.', 401);
        return;
    }

    const state = readState();

    if (pathname === '/api/state' && request.method === 'GET') {
        sendJson(response, { ok: true, state, user: safeUser(user) });
        return;
    }

    if (pathname === '/api/state' && request.method === 'PUT') {
        if (!canOperate(user)) {
            sendError(response, 'Operator permission required.', 403);
            return;
        }
        const payload = await readBody(request);
        const nextState = {
            inventory: Array.isArray(payload.inventory) ? payload.inventory : state.inventory,
            requests: Array.isArray(payload.requests) ? payload.requests : state.requests,
            reviewedAlerts: Array.isArray(payload.reviewedAlerts) ? payload.reviewedAlerts : state.reviewedAlerts,
            approvedRoute: Boolean(payload.approvedRoute),
            routeDestinationId: payload.routeDestinationId || null
        };
        writeState(nextState);
        sendJson(response, { ok: true, state: nextState });
        return;
    }

    if (pathname === '/api/resource-requests' && request.method === 'POST') {
        const payload = await readBody(request);
        const created = cleanRequest(payload);
        state.requests.unshift(created);
        writeState(state);
        sendJson(response, { ok: true, request: created, state });
        return;
    }

    if (pathname === '/api/resource-requests/action' && request.method === 'POST') {
        if (!canOperate(user)) {
            sendError(response, 'Operator permission required.', 403);
            return;
        }
        const payload = await readBody(request);
        applyResourceAction(state, payload);
        writeState(state);
        sendJson(response, { ok: true, state });
        return;
    }

    if (pathname === '/api/alerts/review' && request.method === 'POST') {
        if (!canOperate(user)) {
            sendError(response, 'Operator permission required.', 403);
            return;
        }
        const payload = await readBody(request);
        const alertId = String(payload.id || '');
        if (alertId && !state.reviewedAlerts.includes(alertId)) state.reviewedAlerts.push(alertId);
        writeState(state);
        sendJson(response, { ok: true, state });
        return;
    }

    if (pathname === '/api/route/approval' && request.method === 'POST') {
        if (!canManage(user)) {
            sendError(response, 'Operations manager permission required.', 403);
            return;
        }
        const payload = await readBody(request);
        state.approvedRoute = Boolean(payload.approved);
        state.routeDestinationId = payload.routeDestinationId || state.routeDestinationId || null;
        writeState(state);
        sendJson(response, { ok: true, state });
        return;
    }

    if (pathname === '/api/reset' && request.method === 'POST') {
        if (!canManage(user)) {
            sendError(response, 'Operations manager permission required.', 403);
            return;
        }
        writeState(defaultState);
        sendJson(response, { ok: true, state: structuredClone(defaultState) });
        return;
    }

    sendError(response, 'API route not found', 404);
}

function serveStatic(response, pathname) {
    const requestedPath = pathname === '/' ? '/index.html' : pathname;
    const filePath = path.normalize(path.join(root, requestedPath));

    if (!filePath.startsWith(root)) {
        sendError(response, 'Forbidden', 403);
        return;
    }

    const finalPath = fs.existsSync(filePath) && fs.statSync(filePath).isFile() ? filePath : path.join(root, 'index.html');
    const extension = path.extname(finalPath);
    response.writeHead(200, { 'Content-Type': mimeTypes[extension] || 'application/octet-stream' });
    fs.createReadStream(finalPath).pipe(response);
}

const server = http.createServer(async (request, response) => {
    const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    try {
        if (url.pathname.startsWith('/api/')) {
            await handleApi(request, response, url.pathname);
            return;
        }
        serveStatic(response, url.pathname);
    } catch (error) {
        sendError(response, error.message || 'Server error', 500);
    }
});

function startServer() {
    server.on('error', (error) => {
        console.error(`Could not start Ziva backend on ${host}:${port}`);
        console.error(error.message);
        process.exit(1);
    });

    server.listen(port, host, () => {
        console.log(`Ziva web app running at http://${host === '0.0.0.0' ? '127.0.0.1' : host}:${port}`);
    });
}

if (require.main === module) {
    startServer();
}

module.exports = {
    applyResourceAction,
    cleanRequest,
    defaultState,
    hashPassword,
    safeUser,
    startServer,
    verifyPassword
};
