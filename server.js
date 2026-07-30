const http = require('http');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const storageDir = path.join(root, 'storage');
const stateFile = path.join(storageDir, 'web-state.json');
const port = Number(process.env.PORT || 8092);
const host = process.env.HOST || '0.0.0.0';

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

function sendJson(response, data, status = 200) {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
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
            'Access-Control-Allow-Headers': 'Content-Type'
        });
        response.end();
        return;
    }

    const state = readState();

    if (pathname === '/api/health') {
        sendJson(response, { ok: true, mode: 'backend' });
        return;
    }

    if (pathname === '/api/state' && request.method === 'GET') {
        sendJson(response, { ok: true, state });
        return;
    }

    if (pathname === '/api/state' && request.method === 'PUT') {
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
        const payload = await readBody(request);
        applyResourceAction(state, payload);
        writeState(state);
        sendJson(response, { ok: true, state });
        return;
    }

    if (pathname === '/api/alerts/review' && request.method === 'POST') {
        const payload = await readBody(request);
        const alertId = String(payload.id || '');
        if (alertId && !state.reviewedAlerts.includes(alertId)) state.reviewedAlerts.push(alertId);
        writeState(state);
        sendJson(response, { ok: true, state });
        return;
    }

    if (pathname === '/api/route/approval' && request.method === 'POST') {
        const payload = await readBody(request);
        state.approvedRoute = Boolean(payload.approved);
        state.routeDestinationId = payload.routeDestinationId || state.routeDestinationId || null;
        writeState(state);
        sendJson(response, { ok: true, state });
        return;
    }

    if (pathname === '/api/reset' && request.method === 'POST') {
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

server.on('error', (error) => {
    console.error(`Could not start Ziva backend on ${host}:${port}`);
    console.error(error.message);
    process.exit(1);
});

server.listen(port, host, () => {
    console.log(`Ziva web app running at http://${host === '0.0.0.0' ? '127.0.0.1' : host}:${port}`);
});
