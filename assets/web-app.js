(function () {
    const centre = { name: 'Cebu Operations Centre', lat: 10.3157, lng: 123.8854 };
    const team = { name: 'Ziva Team Alpha', vehicles: ['4x4', 'truck', 'van'], lat: centre.lat, lng: centre.lng };
    const navItems = [
        ['dashboard', 'Dashboard'],
        ['mobile-app', 'Responder App'],
        ['reports', 'Reports'],
        ['shared-info', 'Shared Info'],
        ['resource-requests', 'Resource Requests'],
        ['organisations', 'Organisations'],
        ['inventory', 'Inventory'],
        ['planner', 'AI Planner']
    ];

    const locations = [
        { id: 'san-roque', name: 'Barangay San Roque', lat: 10.3298, lng: 123.9144, need: 'Critical medical support', needCategory: 'Medical', medicalUrgency: 'critical', priority: 5, assignedOrganisations: 0, assessed: true, organisationsCovering: 0, lastUpdatedHours: 3, roadStatus: 'open', roadWarning: 'Passable for 4x4 vehicles. Expect debris on shoulder roads.', security: 'clear', vehicleRequired: '4x4', communityReached: false, status: 'critical' },
        { id: 'mabini', name: 'Barangay Mabini', lat: 10.3529, lng: 123.8921, need: 'Water shortage', needCategory: 'Water', medicalUrgency: 'moderate', priority: 4, assignedOrganisations: 1, assessed: true, organisationsCovering: 1, lastUpdatedHours: 14, roadStatus: 'partial', roadWarning: 'Northern access is partially blocked. Use the coastal road.', security: 'clear', vehicleRequired: 'truck', communityReached: true, status: 'warning' },
        { id: 'esperanza', name: 'Barangay Esperanza', lat: 10.2865, lng: 123.9302, need: 'Unassessed community', needCategory: 'Assessment', medicalUrgency: 'unknown', priority: 4, assignedOrganisations: 0, assessed: false, organisationsCovering: 0, lastUpdatedHours: 0, roadStatus: 'open', roadWarning: 'Main route open. Confirm bridge condition before departure.', security: 'clear', vehicleRequired: '4x4', communityReached: false, status: 'warning' },
        { id: 'guadalupe', name: 'Barangay Guadalupe', lat: 10.3341, lng: 123.8742, need: 'Medicine restock', needCategory: 'Medical', medicalUrgency: 'moderate', priority: 3, assignedOrganisations: 1, assessed: true, organisationsCovering: 1, lastUpdatedHours: 10, roadStatus: 'open', roadWarning: 'Open. Short access route available from the operations centre.', security: 'clear', vehicleRequired: 'van', communityReached: true, status: 'active' },
        { id: 'talamban', name: 'Barangay Talamban', lat: 10.3713, lng: 123.9169, need: 'Food distribution', needCategory: 'Food', medicalUrgency: 'moderate', priority: 3, assignedOrganisations: 0, assessed: true, organisationsCovering: 0, lastUpdatedHours: 8, roadStatus: 'unsafe', roadWarning: 'Security incident reported on the approach road.', security: 'active concern', vehicleRequired: 'truck', communityReached: false, status: 'critical' },
        { id: 'pasil', name: 'Barangay Pasil', lat: 10.2943, lng: 123.8939, need: 'Evacuation support', needCategory: 'Evacuation', medicalUrgency: 'high', priority: 4, assignedOrganisations: 2, assessed: true, organisationsCovering: 2, lastUpdatedHours: 2, roadStatus: 'closed', roadWarning: 'Main road closed due to flooding.', security: 'clear', vehicleRequired: 'boat', communityReached: false, status: 'critical' }
    ];

    const reports = [
        { id: 1, locationId: 'san-roque', source: 'Mobile assessment', organisation: 'Ziva Team Alpha', ownerType: 'Ziva internal', title: 'Urgent medical cases', location: 'Barangay San Roque', category: 'Medical', priority: 'Critical', verified: 'Verified', updated: '3 hours ago', submittedAt: 'Today 06:42', submittedBy: 'Field Reporter A. Cruz', populationAffected: '640 people / 126 households', casualties: '8 serious injuries, 21 minor injuries, 1 pregnant patient requiring evacuation', needs: ['Trauma dressings', 'Oral rehydration salts', 'Ambulance referral', 'Temporary clinic table'], stockStatus: 'Team has 4 medical kits left and expects to run out within two hours.', roadAccess: 'Open to 4x4 vehicles. Debris on shoulder roads.', security: 'No active incident reported. Crowd control support requested near school entrance.', assignedTo: 'Unassigned - AI recommends Ziva Team Alpha plus Health Cluster support', nextAction: 'Approve medical route and send partner resource request for 12 medical kits.', notes: 'Patients are gathered at San Roque Elementary School. Local volunteers can assist with triage.', attachments: ['3 photos', 'GPS pin', 'Responder signature'], history: ['06:42 report submitted', '06:49 verified by operations desk', '07:05 included in AI route suggestion'] },
        { id: 2, locationId: 'mabini', source: 'Partner update', organisation: 'Partner NGO: WaterAid Cebu', ownerType: 'External partner', title: 'Water supply interrupted', location: 'Barangay Mabini', category: 'Water', priority: 'High', verified: 'Verified', updated: '14 hours ago', submittedAt: 'Yesterday 18:20', submittedBy: 'WaterAid Cebu coordinator', populationAffected: '1,180 people / 244 households', casualties: 'No injury update in latest report', needs: ['Water purification packs', 'Water trucking', 'Jerry cans', 'Updated field check'], stockStatus: 'Partner reports stock below half-day coverage. Ziva warehouse has 240 packs available.', roadAccess: 'Partial road. Northern access blocked; coastal route usable for trucks.', security: 'Clear, but bridge condition needs confirmation before departure.', assignedTo: 'Partner NGO: WaterAid Cebu', nextAction: 'Request updated report and prepare 150 water purification packs.', notes: 'Last confirmed distribution was yesterday evening. Operators should confirm current queue length.', attachments: ['Partner spreadsheet row', 'Road note'], history: ['Yesterday 18:20 partner update received', 'Today 08:10 marked stale by AI planner'] },
        { id: 3, locationId: 'esperanza', source: 'Operator manual input', organisation: 'Ziva Operations Desk', ownerType: 'Ziva internal', title: 'No recent assessment', location: 'Barangay Esperanza', category: 'Assessment', priority: 'High', verified: 'Unverified', updated: 'Unknown', submittedAt: 'Today 07:30', submittedBy: 'Operations Manager', populationAffected: 'Unknown', casualties: 'Unknown', needs: ['Rapid assessment', 'Community contact confirmation', 'Road check'], stockStatus: 'No supplies assigned until assessment is complete.', roadAccess: 'Open road, bridge condition should be confirmed.', security: 'No security issue reported.', assignedTo: 'Unassigned - AI recommends assessment stop', nextAction: 'Send assessment team before committing relief stock.', notes: 'Community has not yet been reached by any listed organisation.', attachments: ['Operations note'], history: ['07:30 desk note created', '07:34 included in coverage gap review'] },
        { id: 4, locationId: 'guadalupe', source: 'Cluster spreadsheet reference', organisation: 'Partner cluster: Health Cluster', ownerType: 'External partner', title: 'Medicine restock requested', location: 'Barangay Guadalupe', category: 'Medical', priority: 'Medium', verified: 'Verified', updated: '10 hours ago', submittedAt: 'Yesterday 22:05', submittedBy: 'Health Cluster duty officer', populationAffected: 'Clinic catchment: 900 people', casualties: 'Routine clinic demand, no mass casualty report', needs: ['Antibiotics', 'Paracetamol', 'Basic wound-care stock'], stockStatus: 'Health Cluster has 26 medical kits and Ziva has 18 kits in central stock.', roadAccess: 'Open, short van route from operations centre.', security: 'Clear.', assignedTo: 'Partner cluster: Health Cluster', nextAction: 'Do not prioritise above San Roque unless new medical urgency appears.', notes: 'Restock request is valid but lower urgency than active trauma reports.', attachments: ['Cluster spreadsheet reference'], history: ['Yesterday 22:05 reference imported', 'Today 08:00 checked against inventory'] }
    ];

    const organisations = [
        { name: 'Ziva Team Alpha', ownerType: 'Ziva internal', type: 'Field response team', activity: 'Rapid assessment and medical first response', location: 'Operations Centre', lat: 10.3157, lng: 123.8854, status: 'Available', deployment: 'Standby at Cebu Operations Centre', resources: { medical_kits: 4, water_packs: 0, food_packs: 0, shelter_kits: 0 } },
        { name: 'Ziva Operations Desk', ownerType: 'Ziva internal', type: 'Coordination cell', activity: 'Verification, routing, approvals, and partner requests', location: 'Operations Centre', lat: 10.3157, lng: 123.8854, status: 'Active', deployment: 'Managing report verification and AI-supported dispatch approvals', resources: { medical_kits: 18, water_packs: 240, food_packs: 420, shelter_kits: 90 } },
        { name: 'Partner NGO: WaterAid Cebu', ownerType: 'External partner', type: 'NGO', activity: 'Water trucking and purification support', location: 'Mabini', lat: 10.3529, lng: 123.8921, status: 'Active', deployment: 'One truck assigned to Mabini', resources: { medical_kits: 0, water_packs: 320, food_packs: 0, shelter_kits: 0 } },
        { name: 'Partner cluster: Health Cluster', ownerType: 'External partner', type: 'Cluster partner', activity: 'Clinic support and medicine restock', location: 'Guadalupe', lat: 10.3341, lng: 123.8742, status: 'Active', deployment: 'Clinic support team in Guadalupe', resources: { medical_kits: 26, water_packs: 40, food_packs: 0, shelter_kits: 0 } },
        { name: 'Partner NGO: Relief Kitchen', ownerType: 'External partner', type: 'NGO', activity: 'Food distribution', location: 'Carreta', lat: 10.3149, lng: 123.9104, status: 'Available', deployment: 'Mobile kitchen available for reassignment', resources: { medical_kits: 0, water_packs: 0, food_packs: 850, shelter_kits: 30 } },
        { name: 'Partner NGO: ShelterLink Philippines', ownerType: 'External partner', type: 'NGO', activity: 'Emergency shelter support', location: 'Lahug', lat: 10.3368, lng: 123.8988, status: 'Available', deployment: 'Shelter team awaiting tasking', resources: { medical_kits: 2, water_packs: 80, food_packs: 120, shelter_kits: 180 } }
    ];

    const baseInventory = [
        { key: 'medical_vehicle', item: '4x4 Medical Response Unit', available: 1, deployed: 0, notes: 'Ready for field movement' },
        { key: 'utility_truck', item: 'High-clearance utility truck', available: 1, deployed: 0, notes: 'Use for partial roads' },
        { key: 'medical_kits', item: 'Responder medical kits', available: 18, deployed: 4, notes: 'Prioritise urgent care sites' },
        { key: 'water_packs', item: 'Water purification packs', available: 240, deployed: 80, notes: 'Suitable for Mabini route' },
        { key: 'food_packs', item: 'Food packs', available: 420, deployed: 160, notes: 'Ready for partner delivery' },
        { key: 'shelter_kits', item: 'Shelter kits', available: 90, deployed: 35, notes: 'Can support temporary shelter requests' }
    ];

    const baseRequests = [
        { id: 'REQ-1001', location: 'Barangay San Roque', lat: 10.3298, lng: 123.9144, resourceKey: 'medical_kits', resourceLabel: 'Responder medical kits', quantity: 12, urgency: 'Critical', requestedBy: 'Ziva Team Alpha', reason: 'Responder team reports medical kits will run out within two hours.', status: 'Pending operator review', requestedAt: 'Today 08:35' },
        { id: 'REQ-1002', location: 'Barangay Mabini', lat: 10.3529, lng: 123.8921, resourceKey: 'water_packs', resourceLabel: 'Water purification packs', quantity: 150, urgency: 'High', requestedBy: 'Partner NGO: WaterAid Cebu', reason: 'Water distribution stock is below half-day coverage.', status: 'Pending operator review', requestedAt: 'Today 09:10' }
    ];

    const root = document.getElementById('appRoot');
    const state = loadState();
    let activeRoute = buildRoute(state.routeDestinationId);
    let mapInstance;
    let backendOnline = false;
    let authUser = null;

    function h(value) {
        return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[char]));
    }

    function loadState() {
        try {
            const stored = JSON.parse(localStorage.getItem('zivaWebState') || 'null');
            return stored || { inventory: baseInventory, requests: baseRequests, reviewedAlerts: [], approvedRoute: false, routeDestinationId: null };
        } catch (error) {
            return { inventory: baseInventory, requests: baseRequests, reviewedAlerts: [], approvedRoute: false, routeDestinationId: null };
        }
    }

    function saveState() {
        localStorage.setItem('zivaWebState', JSON.stringify(state));
        if (backendOnline && authUser) {
            fetch('api/state', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify(state)
            }).catch(() => {
                backendOnline = false;
            });
        }
    }

    async function api(path, options = {}) {
        const response = await fetch(path, {
            credentials: 'same-origin',
            ...options,
            headers: {
                ...(options.body ? { 'Content-Type': 'application/json' } : {}),
                ...(options.headers || {})
            }
        });
        let payload = null;
        try {
            payload = await response.json();
        } catch (error) {
            payload = {};
        }
        if (!response.ok) {
            throw new Error(payload.error || 'Request failed');
        }
        return payload;
    }

    function applyServerState(nextState) {
        if (!nextState) return;
        Object.assign(state, nextState);
        activeRoute = buildRoute(state.routeDestinationId);
        localStorage.setItem('zivaWebState', JSON.stringify(state));
    }

    async function hydrateBackend() {
        try {
            const payload = await api('api/state', { cache: 'no-store' });
            applyServerState(payload.state);
            render();
        } catch (error) {
            if (backendOnline) renderAuth('login', 'Your session expired. Sign in again to continue.');
        }
    }

    async function checkAuth() {
        try {
            const payload = await api('api/auth/me', { cache: 'no-store' });
            backendOnline = true;
            authUser = payload.user || null;
            if (!authUser) {
                renderAuth(routePage() === 'signup' ? 'signup' : 'login');
                return;
            }
            await hydrateBackend();
        } catch (error) {
            backendOnline = false;
            render();
        }
    }

    async function resetSharedState() {
        localStorage.removeItem('zivaWebState');
        if (!backendOnline) {
            location.reload();
            return;
        }
        try {
            const payload = await api('api/reset', { method: 'POST' });
            applyServerState(payload.state || loadState());
            saveState();
            render('resource-requests');
        } catch (error) {
            location.reload();
        }
    }

    function distanceKm(fromLat, fromLng, toLat, toLng) {
        const radius = 6371;
        const latDelta = (toLat - fromLat) * Math.PI / 180;
        const lngDelta = (toLng - fromLng) * Math.PI / 180;
        const a = Math.sin(latDelta / 2) ** 2 + Math.cos(fromLat * Math.PI / 180) * Math.cos(toLat * Math.PI / 180) * Math.sin(lngDelta / 2) ** 2;
        return radius * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
    }

    function formatMinutes(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return hours ? `${hours} hour${hours > 1 ? 's' : ''} ${mins} minutes` : `${mins} minutes`;
    }

    function reasonForLocation(location) {
        const reasons = [];
        if (location.medicalUrgency === 'critical') reasons.push('critical medical need');
        if (location.medicalUrgency === 'high') reasons.push('high medical urgency');
        if (location.assignedOrganisations === 0) reasons.push('no organisation assigned');
        if (!location.assessed) reasons.push('community has not yet been assessed');
        if (location.lastUpdatedHours >= 12) reasons.push(`report not updated for ${location.lastUpdatedHours} hours`);
        if (!location.communityReached) reasons.push('community not yet reached');
        if (location.roadStatus === 'closed' || location.roadStatus === 'unsafe') reasons.push(`route is ${location.roadStatus}`);
        return `${(reasons.length ? reasons : ['nearest suitable unmet need']).slice(0, 3).join(' and ')}.`;
    }

    function scoreLocation(location, distance) {
        let score = location.priority * 100;
        if (location.medicalUrgency === 'critical') score += 350;
        if (location.medicalUrgency === 'high') score += 180;
        if (location.assignedOrganisations === 0) score += 160;
        if (!location.assessed) score += 130;
        if (location.lastUpdatedHours >= 12) score += 90;
        if (!location.communityReached) score += 80;
        if (location.organisationsCovering >= 2) score -= 120;
        if (location.roadStatus === 'partial') score -= 35;
        return score - distance * 8;
    }

    function buildRoute(selectedId) {
        const eligible = locations.filter((location) => !['closed', 'unsafe'].includes(location.roadStatus) && location.security === 'clear' && team.vehicles.includes(location.vehicleRequired));
        let stops;
        if (selectedId) {
            stops = locations.filter((location) => location.id === selectedId);
        } else {
            stops = eligible
                .map((location) => {
                    const distance = distanceKm(team.lat, team.lng, location.lat, location.lng);
                    return { ...location, score: scoreLocation(location, distance), distanceFromTeamKm: Math.round(distance * 10) / 10 };
                })
                .sort((a, b) => b.score - a.score || a.distanceFromTeamKm - b.distanceFromTeamKm)
                .slice(0, 3);
        }
        let lat = team.lat;
        let lng = team.lng;
        const ordered = stops.map((stop) => {
            const legDistanceKm = Math.round(distanceKm(lat, lng, stop.lat, stop.lng) * 10) / 10;
            lat = stop.lat;
            lng = stop.lng;
            return { ...stop, legDistanceKm, reason: reasonForLocation(stop) };
        });
        const distance = Math.round(ordered.reduce((sum, stop) => sum + stop.legDistanceKm, 0) * 10) / 10;
        const partialPenalty = ordered.filter((stop) => stop.roadStatus === 'partial').length * 15;
        const blockedPenalty = ordered.filter((stop) => ['closed', 'unsafe'].includes(stop.roadStatus)).length * 25;
        return { start: centre.name, startLat: centre.lat, startLng: centre.lng, team, stops: ordered, estimatedDistanceKm: distance, estimatedTravelMinutes: Math.max(Math.round((distance / 24) * 60 + partialPenalty + blockedPenalty), 12), alternative: eligible.slice(3, 5) };
    }

    function reportForLocation(location) {
        return reports.find((report) => report.locationId === location.id);
    }

    function resourceKeyForLocation(location) {
        if (location.needCategory === 'Water') return 'water_packs';
        if (location.needCategory === 'Food') return 'food_packs';
        if (location.needCategory === 'Shelter') return 'shelter_kits';
        return 'medical_kits';
    }

    function resourceLabel(key) {
        return baseInventory.find((item) => item.key === key)?.item || key.replaceAll('_', ' ');
    }

    function getResourceCandidates(request) {
        const ranked = organisations.map((org) => {
            const available = Number(org.resources?.[request.resourceKey] || 0);
            const distance = distanceKm(Number(request.lat || centre.lat), Number(request.lng || centre.lng), Number(org.lat), Number(org.lng));
            const ownerPenalty = org.ownerType === 'External partner' ? 0 : 50;
            const statusPenalty = org.status === 'Available' ? 0 : 4;
            return { ...org, available, distance, score: available > 0 ? distance + ownerPenalty + statusPenalty : 9999 };
        }).filter((org) => org.available > 0).sort((a, b) => a.score - b.score);
        return ranked.filter((org) => org.ownerType === 'External partner').length ? ranked.filter((org) => org.ownerType === 'External partner') : ranked;
    }

    function setRoute(id) {
        activeRoute = buildRoute(id);
        state.approvedRoute = false;
        state.routeDestinationId = id || null;
        saveState();
        render('planner');
    }

    async function actionResource(id, action, partner, nextPartner) {
        const request = state.requests.find((item) => item.id === id);
        if (!request) return;
        if (backendOnline && authUser) {
            try {
                const payload = await api('api/resource-requests/action', {
                    method: 'POST',
                    body: JSON.stringify({ id, action, partner, nextPartner })
                });
                applyServerState(payload.state);
                render('resource-requests');
                return;
            } catch (error) {
                backendOnline = false;
            }
        }
        if (action === 'send') {
            request.status = `Request sent to ${partner}`;
            request.assignedPartner = partner;
        }
        if (action === 'reject') {
            request.status = nextPartner ? `Rejected by ${partner}; request sent to ${nextPartner}` : 'Rejected; no further partner available';
            request.rejectedPartner = partner;
            request.assignedPartner = nextPartner;
        }
        if (action === 'accept') {
            request.status = `Accepted by ${partner}`;
            request.assignedPartner = partner;
            const stock = state.inventory.find((item) => item.key === request.resourceKey);
            if (stock) {
                const allocated = Math.min(request.quantity, stock.available);
                stock.available -= allocated;
                stock.deployed += allocated;
                request.quantityAllocated = allocated;
            }
        }
        saveState();
        render('resource-requests');
    }

    async function requestForLocation(location) {
        const key = resourceKeyForLocation(location);
        const request = {
            id: `REQ-${Date.now().toString().slice(-6)}`,
            location: location.name,
            lat: location.lat,
            lng: location.lng,
            resourceKey: key,
            resourceLabel: resourceLabel(key),
            quantity: location.medicalUrgency === 'critical' ? 12 : 50,
            urgency: location.status === 'critical' ? 'Critical' : 'High',
            requestedBy: 'Ziva Operations Desk',
            reason: reasonForLocation(location),
            status: 'Pending operator review',
            requestedAt: 'Demo now'
        };
        if (backendOnline && authUser) {
            try {
                const payload = await api('api/resource-requests', {
                    method: 'POST',
                    body: JSON.stringify(request)
                });
                applyServerState(payload.state);
                window.location.hash = '#resource-requests';
                return;
            } catch (error) {
                backendOnline = false;
            }
        }
        state.requests.unshift(request);
        saveState();
        window.location.hash = '#resource-requests';
    }

    function renderNav(current) {
        const account = authUser
            ? `<div class="nav-account"><strong>${h(authUser.name)}</strong><span>${h(authUser.role)} · ${h(authUser.organisation)}</span><button type="button" id="logoutButton">Log out</button></div>`
            : `<div class="nav-account"><strong>${backendOnline ? 'Signed out' : 'Static demo mode'}</strong><span>${backendOnline ? 'Authentication required' : 'Local browser state'}</span></div>`;
        const links = navItems.map(([id, label]) => `<a class="${current === id ? 'active' : ''}" href="#${id}">${label}</a>`).join('');
        document.getElementById('appNav').innerHTML = `${links}${account}`;
        document.getElementById('mobileNav').innerHTML = [['dashboard', 'Dashboard'], ['mobile-app', 'App'], ['planner', 'Planner'], ['reports', 'Reports']].map(([id, label]) => `<a href="#${id}">${label}</a>`).join('');
        document.getElementById('logoutButton')?.addEventListener('click', async () => {
            try {
                await api('api/auth/logout', { method: 'POST' });
            } catch (error) {
                // The local session is cleared even if the network request fails.
            }
            authUser = null;
            renderAuth('login', 'You have been logged out.');
        });
    }

    function pageHeader(eyebrow, title, action = '') {
        return `<section class="page-header"><div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1></div>${action}</section>`;
    }

    function renderDashboard() {
        const stale = reports.filter((report) => report.updated.includes('14') || report.updated === 'Unknown').length;
        root.innerHTML = `
            ${pageHeader('Operations dashboard', "Today's response picture", '<a class="button primary" href="#planner">Generate Recommendation</a>')}
            <section class="stats-grid">
                <article class="stat critical"><span>Critical needs</span><strong>${locations.filter((l) => l.status === 'critical').length}</strong></article>
                <article class="stat warning"><span>Stale reports</span><strong>${stale}</strong></article>
                <article class="stat active"><span>Active organisations</span><strong>${organisations.length}</strong></article>
                <article class="stat"><span>Resource requests</span><strong>${state.requests.length}</strong></article>
            </section>
            <section class="two-column">
                <article class="panel">
                    <div class="section-header"><h2>Live disaster map</h2><span class="pill">Pulsating markers</span></div>
                    <div id="ziva-map" class="map"></div>
                </article>
                <article class="panel">
                    <div class="section-header"><h2>Priority alerts</h2><a href="#reports">View reports</a></div>
                    <div class="alert-list">
                        ${locations.slice(0, 4).map((location) => `
                            <button type="button" class="alert-item ${location.status} ${state.reviewedAlerts.includes(location.id) ? 'reviewed' : ''}" data-alert-id="${location.id}">
                                <strong>${h(location.name)}</strong>
                                <span>${h(location.need)} · ${h(location.roadStatus)} road</span>
                                <small>Open details and actions</small>
                            </button>
                        `).join('')}
                    </div>
                </article>
            </section>`;
        initMap();
        root.querySelector('.alert-list').addEventListener('click', (event) => {
            const card = event.target.closest('[data-alert-id]');
            const item = locations.find((location) => location.id === card?.dataset.alertId);
            if (item) openAlert(item);
        });
    }

    function initMap(showRoute = null) {
        const mapElement = document.getElementById('ziva-map');
        if (!mapElement || !window.L) return;
        if (mapInstance) mapInstance.remove();
        mapInstance = L.map(mapElement).setView([centre.lat, centre.lng], 12);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(mapInstance);
        L.marker([centre.lat, centre.lng], { icon: L.divIcon({ className: '', html: '<div class="ziva-start-marker">OC</div>', iconSize: [32, 32], iconAnchor: [16, 16] }) }).addTo(mapInstance);
        locations.forEach((location) => {
            const routeNumber = activeRoute.stops.findIndex((stop) => stop.id === location.id) + 1;
            L.marker([location.lat, location.lng], { icon: L.divIcon({ className: '', html: `<div class="ziva-pulse-marker ${location.status} ${location.roadStatus}">${routeNumber || '!'}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] }) })
                .bindPopup(`<strong>${h(location.name)}</strong><br>${h(location.need)}<br>Road: ${h(location.roadStatus)}`)
                .addTo(mapInstance);
        });
        if (showRoute) {
            const routeCoordinates = [[showRoute.startLat, showRoute.startLng], ...showRoute.stops.map((stop) => [stop.lat, stop.lng])];
            L.polyline(routeCoordinates, { color: '#1d6fd1', weight: 6, opacity: 0.9 }).addTo(mapInstance);
            mapInstance.fitBounds(L.latLngBounds(routeCoordinates).pad(0.24));
        } else {
            mapInstance.fitBounds(L.latLngBounds([[centre.lat, centre.lng], ...locations.map((l) => [l.lat, l.lng])]).pad(0.18));
        }
    }

    function openAlert(location) {
        const report = reportForLocation(location);
        const key = resourceKeyForLocation(location);
        const partner = getResourceCandidates({ resourceKey: key, lat: location.lat, lng: location.lng })[0];
        const modal = document.createElement('div');
        modal.className = 'modal-backdrop';
        modal.innerHTML = `
            <section class="alert-modal" role="dialog" aria-modal="true">
                <button type="button" class="modal-close" data-close>x</button>
                <div class="report-title-row"><div><p class="eyebrow">Priority alert</p><h2>${h(location.name)}</h2></div><span class="status ${(report?.priority || location.status).toLowerCase()}">${h(report?.priority || location.status)}</span></div>
                <div class="detail-grid">
                    <div><span>Need</span><strong>${h(location.need)}</strong></div>
                    <div><span>Road</span><strong>${h(location.roadStatus)} road</strong></div>
                    <div><span>Security</span><strong>${h(location.security)}</strong></div>
                    <div><span>Updated</span><strong>${h(report?.updated || `${location.lastUpdatedHours} hours ago`)}</strong></div>
                    <div><span>Owner</span><strong>${h(report?.organisation || 'No owner recorded')}</strong></div>
                    <div><span>Review</span><strong>${state.reviewedAlerts.includes(location.id) ? 'Reviewed' : 'Needs operator action'}</strong></div>
                </div>
                <div class="report-section"><h3>Reported details</h3><p><strong>Affected:</strong> ${h(report?.populationAffected || 'Not confirmed')}</p><p><strong>Casualties:</strong> ${h(report?.casualties || 'Not confirmed')}</p><p><strong>Access:</strong> ${h(report?.roadAccess || location.roadWarning)}</p></div>
                <div class="report-section"><h3>Needs</h3><ul class="tag-list">${(report?.needs || [location.need]).map((need) => `<li>${h(need)}</li>`).join('')}</ul></div>
                <div class="report-section"><h3>AI action context</h3><p>${h(report?.nextAction || reasonForLocation(location))}</p><p><strong>Nearest matching partner:</strong> ${partner ? `${h(partner.name)} · ${Math.round(partner.distance * 10) / 10} km · ${partner.available} available` : 'No matching partner stock found'}</p></div>
                <div class="modal-actions">
                    <a class="button primary" href="#report-${report?.id || 1}">View Full Report</a>
                    <button class="button" data-plan="${location.id}">Plan Route</button>
                    <button class="button" data-request="${location.id}">Request Resources</button>
                    <button class="success" data-review="${location.id}">Mark Reviewed</button>
                </div>
            </section>`;
        document.body.appendChild(modal);
        modal.addEventListener('click', (event) => {
            if (event.target === modal || event.target.closest('[data-close]')) modal.remove();
            const plan = event.target.closest('[data-plan]');
            const request = event.target.closest('[data-request]');
            const review = event.target.closest('[data-review]');
            if (plan) { modal.remove(); setRoute(plan.dataset.plan); }
            if (request) { modal.remove(); requestForLocation(location); }
            if (review) {
                const alertId = review.dataset.review;
                if (backendOnline && authUser) {
                    api('api/alerts/review', {
                        method: 'POST',
                        body: JSON.stringify({ id: alertId })
                    }).then((payload) => {
                        applyServerState(payload.state);
                        modal.remove();
                        render('dashboard');
                    }).catch(() => {
                        if (!state.reviewedAlerts.includes(alertId)) state.reviewedAlerts.push(alertId);
                        saveState();
                        modal.remove();
                        render('dashboard');
                    });
                    return;
                }
                if (!state.reviewedAlerts.includes(alertId)) state.reviewedAlerts.push(alertId);
                saveState();
                modal.remove();
                render('dashboard');
            }
        });
    }

    function renderPlanner() {
        root.innerHTML = `
            ${pageHeader('Operator-controlled AI planner', 'Route suggestion', `<span id="approvalStatus" class="status ${state.approvedRoute ? 'approved' : 'pending'}">${state.approvedRoute ? 'Approved by operations manager' : 'Pending manager review'}</span>`)}
            <section class="analysis-overview">
                <article class="panel analysis-intro"><h2>AI analysis</h2><p class="muted">Rule-based analysis of reports, organisations, stock, deployments, road access, security, medical urgency, coverage gaps, and distance. This is decision support only.</p><div class="analysis-stats"><span><strong>${reports.length}</strong> reports</span><span><strong>${organisations.length}</strong> organisations</span><span><strong>${state.inventory.length}</strong> stock records</span><span><strong>${locations.filter((l) => ['closed', 'unsafe'].includes(l.roadStatus)).length}</strong> blocked/unsafe roads</span></div></article>
                <article class="panel data-sources"><h2>Data used</h2><ul><li>Verified and unverified reports</li><li>Ziva internal teams and partner NGOs</li><li>Automatic inventory status</li><li>Road and security status</li></ul></article>
            </section>
            <section class="two-column planner-columns">
                <article class="panel">
                    <div class="section-header"><h2>Route 1</h2><span class="pill">${formatMinutes(activeRoute.estimatedTravelMinutes)}</span></div>
                    <div class="summary-grid"><div><span>Start</span><strong>${h(activeRoute.start)}</strong></div><div><span>Destination</span><strong>${h(activeRoute.stops[0]?.name)}</strong></div><div><span>Distance</span><strong>${activeRoute.estimatedDistanceKm} km</strong></div><div><span>Team</span><strong>${h(activeRoute.team.name)}</strong></div></div>
                    <div class="destination-picker"><h3>Pick a destination</h3><div class="destination-grid">${locations.slice(0, 4).map((location) => `<button class="destination-card ${location.status} ${activeRoute.stops[0]?.id === location.id ? 'selected' : ''}" data-destination="${location.id}"><strong>${h(location.name)}</strong><span>${h(location.need)}</span><small>${h(location.roadStatus)} road</small></button>`).join('')}</div></div>
                    <ol class="route-stops">${activeRoute.stops.map((stop, index) => `<li><span>${index + 1}</span><div><h3>${h(stop.name)}</h3><p>${h(stop.reason)}</p><small>${h(stop.need)} · ${h(stop.roadStatus)} road · ${stop.legDistanceKm} km</small></div></li>`).join('')}</ol>
                    <div class="warning-box">${activeRoute.stops.map((stop) => `<p><strong>${h(stop.name)}:</strong> ${h(stop.roadWarning)}</p>`).join('')}</div>
                    <div class="button-row"><button class="primary" id="showRoute">Show Route on Map</button><button id="regenerate">Regenerate Route</button><button id="alternative">Use Alternative Route</button><button class="success" id="approve">Approve Route</button></div>
                </article>
                <article class="panel"><div class="section-header"><h2>Map route</h2><span id="mapTravelTime" class="pill">Route hidden</span></div><div id="ziva-map" class="map tall"></div></article>
            </section>`;
        initMap();
        root.querySelectorAll('[data-destination]').forEach((button) => button.addEventListener('click', () => setRoute(button.dataset.destination)));
        document.getElementById('showRoute').addEventListener('click', () => { initMap(activeRoute); document.getElementById('mapTravelTime').textContent = formatMinutes(activeRoute.estimatedTravelMinutes); });
        document.getElementById('approve').addEventListener('click', async () => {
            state.approvedRoute = true;
            if (backendOnline && authUser) {
                try {
                    const payload = await api('api/route/approval', {
                        method: 'POST',
                        body: JSON.stringify({ approved: true, routeDestinationId: state.routeDestinationId })
                    });
                    applyServerState(payload.state);
                } catch (error) {
                    saveState();
                }
            } else {
                saveState();
            }
            render('planner');
        });
        document.getElementById('regenerate').addEventListener('click', () => { state.routeDestinationId = null; activeRoute = buildRoute(); saveState(); render('planner'); });
        document.getElementById('alternative').addEventListener('click', () => { if (activeRoute.alternative?.[0]) setRoute(activeRoute.alternative[0].id); });
    }

    function renderReports() {
        root.innerHTML = `${pageHeader('Reports', 'Incoming information')}<section class="panel table-panel"><table><thead><tr><th>Title</th><th>Location</th><th>Priority</th><th>Owner</th><th>Source</th><th>Status</th><th>Updated</th></tr></thead><tbody>${reports.map((report) => `<tr><td><a href="#report-${report.id}">${h(report.title)}</a></td><td>${h(report.location)}</td><td><span class="status ${report.priority.toLowerCase()}">${h(report.priority)}</span></td><td><strong>${h(report.organisation)}</strong><small>${h(report.ownerType)}</small></td><td>${h(report.source)}</td><td>${h(report.verified)}</td><td>${h(report.updated)}</td></tr>`).join('')}</tbody></table></section>`;
    }

    function renderReport(id) {
        const report = reports.find((item) => String(item.id) === String(id)) || reports[0];
        root.innerHTML = `
            ${pageHeader('Report details', h(report.title), '<a class="button" href="#reports">Back to Reports</a>')}
            <section class="report-detail-layout">
                <article class="panel report-main">
                    <div class="report-title-row"><div><p class="eyebrow">${h(report.category)} report</p><h2>${h(report.location)}</h2></div><span class="status ${report.priority.toLowerCase()}">${h(report.priority)}</span></div>
                    <div class="detail-grid"><div><span>Submitted by</span><strong>${h(report.submittedBy)}</strong></div><div><span>Owner</span><strong>${h(report.organisation)}</strong></div><div><span>Ownership type</span><strong>${h(report.ownerType)}</strong></div><div><span>Verification</span><strong>${h(report.verified)}</strong></div><div><span>Submitted</span><strong>${h(report.submittedAt)}</strong></div><div><span>Last updated</span><strong>${h(report.updated)}</strong></div></div>
                    <div class="report-section"><h3>Situation</h3><p><strong>Population affected:</strong> ${h(report.populationAffected)}</p><p><strong>Casualties:</strong> ${h(report.casualties)}</p><p>${h(report.notes)}</p></div>
                    <div class="report-section"><h3>Needs reported</h3><ul class="tag-list">${report.needs.map((need) => `<li>${h(need)}</li>`).join('')}</ul></div>
                    <div class="report-section"><h3>Access and safety</h3><p><strong>Road access:</strong> ${h(report.roadAccess)}</p><p><strong>Security:</strong> ${h(report.security)}</p></div>
                </article>
                <aside class="panel report-side"><h2>Operational decision</h2><div class="side-block"><span>Assigned to</span><strong>${h(report.assignedTo)}</strong></div><div class="side-block"><span>Stock status</span><p>${h(report.stockStatus)}</p></div><div class="side-block"><span>Next action</span><p>${h(report.nextAction)}</p></div><div class="button-row"><a class="button primary" href="#planner">Open AI Planner</a><a class="button" href="#resource-requests">Resource Requests</a></div></aside>
            </section>
            <section class="two-column report-support"><article class="panel"><h2>Attachments</h2><ul class="detail-list">${report.attachments.map((item) => `<li>${h(item)}</li>`).join('')}</ul></article><article class="panel"><h2>Verification history</h2><ul class="detail-list">${report.history.map((item) => `<li>${h(item)}</li>`).join('')}</ul></article></section>`;
    }

    function renderOrganisations() {
        root.innerHTML = `${pageHeader('Coordination', 'Organisation activities')}<section class="card-grid">${organisations.map((org) => `<article class="panel"><div class="section-header compact"><h2>${h(org.name)}</h2><span class="status ${org.ownerType === 'Ziva internal' ? 'active' : ''}">${h(org.ownerType)}</span></div><p>${h(org.activity)}</p><div class="org-meta"><span>${h(org.type)}</span><span>${h(org.location)}</span><span>${h(org.status)}</span></div><p class="muted">${h(org.deployment)}</p><div class="resource-chips">${Object.entries(org.resources).filter(([, qty]) => qty > 0).map(([key, qty]) => `<span>${h(key.replaceAll('_', ' '))}: ${qty}</span>`).join('')}</div></article>`).join('')}</section>`;
    }

    function renderInventory() {
        root.innerHTML = `${pageHeader('Inventory', 'Automatic stock tracking', '<a class="button primary" href="#resource-requests">Resource Requests</a>')}<section class="panel"><div class="section-header"><h2>AI-tracked inventory</h2><span class="pill">Updated by accepted deployments</span></div><div class="inventory-track-list">${state.inventory.map((item) => `<article class="inventory-row"><div><strong>${h(item.item)}</strong><span>${h(item.notes)}</span></div><div><b>${item.available}</b><span>available</span></div><div><b>${item.deployed}</b><span>deployed</span></div></article>`).join('')}</div></section>`;
    }

    function renderResourceRequests() {
        const pending = state.requests.filter((request) => request.status.includes('Pending')).length;
        const sent = state.requests.filter((request) => request.status.includes('sent')).length;
        const accepted = state.requests.filter((request) => request.status.includes('Accepted')).length;
        const deployed = state.inventory.reduce((sum, item) => sum + item.deployed, 0);
        root.innerHTML = `
            ${pageHeader('Resource coordination', 'Field resource requests', '<button class="button" id="resetDemo">Reset Demo State</button>')}
            <section class="panel analysis-intro"><h2>AI resource tracking</h2><p class="muted">The demo tracks resource requests from field reports, ranks external partners with matching stock by distance and status, and updates Ziva inventory when an operator accepts a deployment.</p><div class="analysis-stats"><span><strong>${pending}</strong> pending</span><span><strong>${sent}</strong> sent</span><span><strong>${accepted}</strong> accepted</span><span><strong>${deployed}</strong> deployed stock</span></div></section>
            <section class="two-column"><article class="panel"><div class="section-header"><h2>Operator workflow</h2></div><div class="request-list">${state.requests.map(renderRequestCard).join('')}</div></article><article class="panel"><div class="section-header"><h2>Inventory impact</h2><a href="#inventory">View inventory</a></div><div class="inventory-track-list">${state.inventory.map((item) => `<article class="inventory-row"><div><strong>${h(item.item)}</strong><span>${h(item.notes)}</span></div><div><b>${item.available}</b><span>available</span></div><div><b>${item.deployed}</b><span>deployed</span></div></article>`).join('')}</div></article></section>`;
        root.querySelectorAll('[data-resource-action]').forEach((button) => button.addEventListener('click', () => actionResource(button.dataset.requestId, button.dataset.resourceAction, button.dataset.partner, button.dataset.nextPartner)));
        document.getElementById('resetDemo').addEventListener('click', resetSharedState);
    }

    function renderRequestCard(request) {
        const candidates = getResourceCandidates(request);
        const currentPartner = request.assignedPartner || candidates[0]?.name || '';
        const currentIndex = Math.max(candidates.findIndex((candidate) => candidate.name === currentPartner), 0);
        const nextPartner = candidates[currentIndex + 1]?.name || '';
        return `<article class="request-card ${request.urgency.toLowerCase()}"><div class="recommendation-topline"><span>${h(request.urgency)}</span><strong>${h(request.status)}</strong></div><h3>${h(request.location)}</h3><p><strong>${h(request.quantity)} ${h(request.resourceLabel)}</strong> requested by ${h(request.requestedBy)}</p><p>${h(request.reason)}</p><div class="ai-match-box"><strong>AI suggested external partners</strong><ul>${candidates.slice(0, 3).map((candidate, index) => `<li class="${candidate.name === currentPartner ? 'selected' : ''}">${index + 1}. ${h(candidate.name)} · ${Math.round(candidate.distance * 10) / 10} km · ${candidate.available} available · ${h(candidate.status)}</li>`).join('') || '<li>No matching partner stock found.</li>'}</ul></div><div class="button-row"><button data-resource-action="send" data-request-id="${h(request.id)}" data-partner="${h(currentPartner)}">Send Request</button><button class="success" data-resource-action="accept" data-request-id="${h(request.id)}" data-partner="${h(currentPartner)}">Accept</button><button data-resource-action="reject" data-request-id="${h(request.id)}" data-partner="${h(currentPartner)}" data-next-partner="${h(nextPartner)}">Reject / Try Next</button></div></article>`;
    }

    function renderMobileApp() {
        root.innerHTML = `${pageHeader('Phone responder app', 'Downloadable app preview')}<section class="app-preview-layout"><article class="panel"><h2>Laptop operations view</h2><p class="muted">Managers use the dashboard to review reports, see the live map, approve AI-supported routes, and coordinate partner resource requests.</p><div class="link-list"><a class="button primary" href="#dashboard">Open Dashboard</a><a class="button" href="#planner">Open AI Planner</a></div></article><article class="phone-frame"><div class="phone-status">Ziva Field</div><div class="phone-card urgent"><span>Assessment</span><strong>Urgent medical cases</strong><small>Barangay San Roque</small></div><div class="phone-card warning"><span>Resource request</span><strong>Medical kits running low</strong><small>Save offline draft or submit now</small></div><div class="phone-actions"><a href="#mobile-report">New Report</a><a href="#mobile-report-resource">Request Stock</a></div></article><article class="panel"><h2>Shareable demo links</h2><div class="reference-box"><span>Dashboard</span><strong>${location.href.split('#')[0]}#dashboard</strong></div><div class="reference-box"><span>Phone preview</span><strong>${location.href.split('#')[0]}#mobile-app</strong></div><div class="reference-box"><span>Mobile report form</span><strong>${location.href.split('#')[0]}#mobile-report</strong></div></article></section>`;
    }

    function renderMobileReport(resourceMode = false) {
        root.innerHTML = `${pageHeader('Mobile assessment', 'Field report form', '<a class="button" href="#mobile-app">Back to App Preview</a>')}<form class="panel form-panel assessment-wizard" id="mobileForm"><fieldset class="form-step active"><legend>Incident report</legend><label>Location<input name="location" required value="Barangay San Roque"></label><label>Completed by<input name="completedBy" required value="Field Reporter"></label><label>Organisation<input name="organisation" required value="Ziva Team Alpha"></label><label>Priority<select name="priority"><option>Critical</option><option>High</option><option>Medium</option></select></label><label>Situation<textarea name="situation">Medical kits are running low and patients need urgent support.</textarea></label><div class="need-block"><label>Resource request needed?<select name="resourceRequestNeeded"><option value="${resourceMode ? 'yes' : 'no'}">${resourceMode ? 'Yes' : 'No'}</option><option value="${resourceMode ? 'no' : 'yes'}">${resourceMode ? 'No' : 'Yes'}</option></select></label><label>Resource<select name="requestedResourceKey"><option value="medical_kits">Responder medical kits</option><option value="water_packs">Water purification packs</option><option value="food_packs">Food packs</option><option value="shelter_kits">Shelter kits</option></select></label><label>Quantity<input type="number" name="requestedQuantity" value="12" min="1"></label><label>Reason<textarea name="resourceRequestReason">Team expects to run out within two hours.</textarea></label></div><button class="primary" type="submit">Submit assessment</button></fieldset><p id="formStatus" class="muted"></p></form>`;
        document.getElementById('mobileForm').addEventListener('submit', (event) => {
            event.preventDefault();
            const values = Object.fromEntries(new FormData(event.currentTarget).entries());
            if (values.resourceRequestNeeded === 'yes') {
                const key = values.requestedResourceKey;
                const request = { id: `REQ-${Date.now().toString().slice(-6)}`, location: values.location, lat: 10.3298, lng: 123.9144, resourceKey: key, resourceLabel: resourceLabel(key), quantity: Number(values.requestedQuantity || 1), urgency: values.priority, requestedBy: values.organisation, reason: values.resourceRequestReason, status: 'Pending operator review', requestedAt: 'Demo now' };
                if (backendOnline && authUser) {
                    api('api/resource-requests', {
                        method: 'POST',
                        body: JSON.stringify(request)
                    }).then((payload) => {
                        applyServerState(payload.state);
                        document.getElementById('formStatus').textContent = 'Assessment submitted. Resource request sent to operations for AI matching.';
                    }).catch(() => {
                        state.requests.unshift(request);
                        saveState();
                        document.getElementById('formStatus').textContent = 'Assessment saved locally. Backend sync is unavailable.';
                    });
                } else {
                    state.requests.unshift(request);
                    saveState();
                    document.getElementById('formStatus').textContent = 'Assessment submitted. Resource request sent to operations for AI matching.';
                }
            } else {
                document.getElementById('formStatus').textContent = 'Assessment submitted to the operations dashboard demo.';
            }
        });
    }

    function renderSharedInfo() {
        root.innerHTML = `${pageHeader('Shared information', 'Latest cross-organisation updates')}<section class="filter-panel"><input placeholder="Filter by location"><input placeholder="Filter by organisation"><select><option>All categories</option><option>Medical</option><option>Water</option></select><button>Apply Filters</button></section><section class="card-grid">${reports.map((report) => `<article class="panel"><h2>${h(report.location)}</h2><p>${h(report.title)}</p><small>${h(report.organisation)} · ${h(report.source)} · ${h(report.updated)}</small></article>`).join('')}</section>`;
    }

    function renderAuth(mode = 'login', message = '') {
        document.getElementById('appNav').innerHTML = '';
        document.getElementById('mobileNav').innerHTML = '';
        const isSignup = mode === 'signup';
        root.innerHTML = `
            <section class="auth-shell">
                <article class="panel auth-card">
                    <p class="eyebrow">Ziva secure access</p>
                    <h1>${isSignup ? 'Create account' : 'Sign in'}</h1>
                    <p class="muted">${isSignup ? 'Create a demo account for operations, field reporting, or partner coordination.' : 'Use your Ziva demo account to access shared reports, inventory, and route approvals.'}</p>
                    ${message ? `<p class="auth-message">${h(message)}</p>` : ''}
                    <form id="authForm" class="auth-form">
                        ${isSignup ? '<label>Name<input name="name" required autocomplete="name"></label>' : ''}
                        <label>Email<input name="email" type="email" required autocomplete="email" value="${isSignup ? '' : 'manager@ziva.demo'}"></label>
                        <label>Password<input name="password" type="password" required minlength="8" autocomplete="${isSignup ? 'new-password' : 'current-password'}" value="${isSignup ? '' : 'ZivaDemo123!'}"></label>
                        ${isSignup ? '<label>Role<select name="role"><option value="operations-manager">Operations manager</option><option value="field-reporter">Field reporter</option><option value="partner">Partner organisation</option></select></label><label>Organisation<input name="organisation" value="Ziva Operations Desk"></label>' : ''}
                        <button class="primary" type="submit">${isSignup ? 'Create Account' : 'Sign In'}</button>
                    </form>
                    <div class="auth-switch">
                        ${isSignup ? '<span>Already have an account?</span><a href="#login">Sign in</a>' : '<span>Need an account?</span><a href="#signup">Create one</a>'}
                    </div>
                    <div class="reference-box">
                        <span>Demo manager login</span>
                        <strong>manager@ziva.demo / ZivaDemo123!</strong>
                    </div>
                </article>
            </section>
        `;
        document.getElementById('authForm').addEventListener('submit', async (event) => {
            event.preventDefault();
            const values = Object.fromEntries(new FormData(event.currentTarget).entries());
            try {
                const payload = await api(isSignup ? 'api/auth/signup' : 'api/auth/login', {
                    method: 'POST',
                    body: JSON.stringify(values)
                });
                authUser = payload.user;
                backendOnline = true;
                await hydrateBackend();
                if (location.hash === '#login' || location.hash === '#signup') location.hash = '#dashboard';
            } catch (error) {
                renderAuth(mode, error.message);
            }
        });
    }

    function render(page = routePage()) {
        if (backendOnline && !authUser && !['login', 'signup'].includes(page)) {
            renderAuth('login');
            return;
        }
        if (page === 'login' || page === 'signup') {
            renderAuth(page);
            return;
        }
        renderNav(page.startsWith('report-') ? 'reports' : page);
        if (page === 'dashboard') renderDashboard();
        else if (page === 'planner') renderPlanner();
        else if (page === 'reports') renderReports();
        else if (page.startsWith('report-')) renderReport(page.replace('report-', ''));
        else if (page === 'organisations') renderOrganisations();
        else if (page === 'inventory') renderInventory();
        else if (page === 'resource-requests') renderResourceRequests();
        else if (page === 'mobile-app') renderMobileApp();
        else if (page === 'mobile-report') renderMobileReport(false);
        else if (page === 'mobile-report-resource') renderMobileReport(true);
        else if (page === 'shared-info') renderSharedInfo();
        else renderDashboard();
        window.scrollTo({ top: 0, behavior: 'auto' });
    }

    function routePage() {
        return location.hash.replace('#', '') || 'dashboard';
    }

    window.addEventListener('hashchange', () => render());
    root.innerHTML = '<section class="auth-shell"><article class="panel auth-card"><p class="eyebrow">Ziva</p><h1>Loading secure workspace</h1><p class="muted">Checking whether this demo has a backend session.</p></article></section>';
    checkAuth();
})();
