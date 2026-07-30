(function () {
    const locations = window.ZIVA_LOCATIONS || [];
    const route = window.ZIVA_ROUTE;
    const centre = window.ZIVA_OPERATIONS_CENTRE;
    const organisations = window.ZIVA_ORGANISATIONS || [];
    const reports = window.ZIVA_REPORTS || [];
    let activeRoute = route;
    let routePainter = null;

    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, (char) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        }[char]));
    }

    function formatMinutes(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return hours ? `${hours} hour${hours > 1 ? 's' : ''} ${mins} minutes` : `${mins} minutes`;
    }

    function distanceKm(fromLat, fromLng, toLat, toLng) {
        const radius = 6371;
        const latDelta = (toLat - fromLat) * Math.PI / 180;
        const lngDelta = (toLng - fromLng) * Math.PI / 180;
        const a = Math.sin(latDelta / 2) ** 2 +
            Math.cos(fromLat * Math.PI / 180) * Math.cos(toLat * Math.PI / 180) *
            Math.sin(lngDelta / 2) ** 2;
        return radius * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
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
        return `${(reasons.length ? reasons : ['selected by operations manager']).slice(0, 3).join(' and ')}.`;
    }

    function buildDirectRoute(location) {
        const distance = distanceKm(centre.lat, centre.lng, location.lat, location.lng);
        const roadPenalty = location.roadStatus === 'partial' ? 15 : 0;
        const blockedPenalty = location.roadStatus === 'closed' || location.roadStatus === 'unsafe' ? 25 : 0;
        const minutes = Math.max(Math.round((distance / 24) * 60 + roadPenalty + blockedPenalty), 12);

        return {
            start: centre.name,
            startLat: centre.lat,
            startLng: centre.lng,
            team: route?.team || { name: 'Team Alpha' },
            stops: [{ ...location, reason: reasonForLocation(location), legDistanceKm: Math.round(distance * 10) / 10 }],
            estimatedDistanceKm: Math.round(distance * 10) / 10,
            estimatedTravelMinutes: minutes,
            selectedOnly: true
        };
    }

    function setText(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    }

    function renderRouteDetails(nextRoute) {
        if (!nextRoute?.stops?.length) return;
        const firstStop = nextRoute.stops[0];
        setText('routeTimePill', formatMinutes(nextRoute.estimatedTravelMinutes));
        setText('summaryStart', nextRoute.start);
        setText('summaryDestination', firstStop.name);
        setText('summaryDistance', `${nextRoute.estimatedDistanceKm} km`);
        setText('summaryTeam', nextRoute.team?.name || 'Team Alpha');
        setText('mapTravelTime', 'Route hidden');

        const list = document.getElementById('routeStopsList');
        if (list) {
            list.innerHTML = nextRoute.stops.map((stop, index) => `
                <li>
                    <span>${index + 1}</span>
                    <div>
                        <h3>${stop.name}</h3>
                        <p>${stop.reason}</p>
                        <small>${stop.need} · ${stop.roadStatus.charAt(0).toUpperCase() + stop.roadStatus.slice(1)} road · ${stop.legDistanceKm} km</small>
                    </div>
                </li>
            `).join('');
        }

        const warnings = document.getElementById('routeWarnings');
        if (warnings) {
            warnings.classList.toggle('blocked', firstStop.roadStatus === 'closed' || firstStop.roadStatus === 'unsafe');
            warnings.innerHTML = nextRoute.stops.map((stop) => `<p><strong>${stop.name}:</strong> ${stop.roadWarning}</p>`).join('');
        }

        const status = document.getElementById('approvalStatus');
        if (status) {
            status.textContent = 'Pending manager review';
            status.classList.remove('approved');
            status.classList.add('pending');
        }
    }

    function initMap() {
        const mapElement = document.getElementById('ziva-map');
        if (!mapElement || !window.L || !centre) return;

        const map = L.map(mapElement).setView([centre.lat, centre.lng], 12);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);

        const markerLayer = L.layerGroup().addTo(map);
        const routeLayer = L.layerGroup().addTo(map);
        const stopLookup = new Map((route?.stops || []).map((stop, index) => [stop.id, index + 1]));

        L.marker([centre.lat, centre.lng], {
            icon: L.divIcon({ className: '', html: '<div class="ziva-start-marker">OC</div>', iconSize: [32, 32], iconAnchor: [16, 16] })
        }).bindPopup(`<strong>${centre.name}</strong><br>Operations centre`).addTo(markerLayer);

        locations.forEach((location) => {
            const number = stopLookup.get(location.id);
            const label = number || '!';
            const markerClass = [location.status, location.roadStatus, number ? 'route-stop' : 'unrouted'].join(' ');
            L.marker([location.lat, location.lng], {
                icon: L.divIcon({ className: '', html: `<div class="ziva-pulse-marker ${markerClass}">${label}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] })
            })
                .bindPopup(`<strong>${location.name}</strong><br>${location.need}<br>Road: ${location.roadStatus}<br>Click marker to preview route`)
                .on('click', () => {
                    const card = document.querySelector(`[data-route-target="${location.id}"]`);
                    if (card) card.click();
                })
                .addTo(markerLayer);
        });

        const allCoordinates = [[centre.lat, centre.lng], ...locations.map((location) => [location.lat, location.lng])];
        map.fitBounds(L.latLngBounds(allCoordinates).pad(0.18));

        routePainter = (nextRoute = activeRoute) => {
            if (!nextRoute) return;
            routeLayer.clearLayers();
            const routeCoordinates = [[nextRoute.startLat, nextRoute.startLng], ...nextRoute.stops.map((stop) => [stop.lat, stop.lng])];
            const blocked = nextRoute.stops.some((stop) => stop.roadStatus === 'closed' || stop.roadStatus === 'unsafe');
            const partial = nextRoute.stops.filter((stop) => stop.roadStatus === 'partial');
            L.polyline(routeCoordinates, { color: '#1d6fd1', weight: 6, opacity: 0.9, lineJoin: 'round' }).addTo(routeLayer);
            if (blocked) {
                L.polyline(routeCoordinates, { color: '#b42318', weight: 3, opacity: 0.9, dashArray: '8 8' }).addTo(routeLayer);
            }
            nextRoute.stops.forEach((stop, index) => {
                L.circleMarker([stop.lat, stop.lng], {
                    radius: 17,
                    color: '#ffffff',
                    weight: 3,
                    fillColor: blocked ? '#b42318' : '#1d6fd1',
                    fillOpacity: 0.92
                })
                    .bindTooltip(`Stop ${index + 1}: ${stop.name}`, {
                        permanent: true,
                        direction: 'top',
                        offset: [0, -18]
                    })
                    .addTo(routeLayer);
            });
            const warning = blocked
                ? ' | Warning: road is blocked or unsafe'
                : partial.length ? ` | Warning: partial road near ${partial.map((stop) => stop.name).join(', ')}` : '';
            const label = document.getElementById('mapTravelTime');
            if (label) label.textContent = `${formatMinutes(nextRoute.estimatedTravelMinutes)}${warning}`;
            map.fitBounds(L.latLngBounds(routeCoordinates).pad(0.24));
        };

        const showButton = document.getElementById('showRouteButton');
        if (showButton) showButton.addEventListener('click', () => routePainter(activeRoute));
    }

    function initPlannerControls() {
        const approve = document.getElementById('approveButton');
        const status = document.getElementById('approvalStatus');
        if (approve && status) {
            approve.addEventListener('click', () => {
                status.textContent = 'Approved by operations manager';
                status.classList.remove('pending');
                status.classList.add('approved');
            });
        }

        const alternative = document.getElementById('alternativeButton');
        const alternativeText = document.getElementById('alternativeText');
        if (alternative && alternativeText) {
            alternative.addEventListener('click', () => {
                const next = route?.alternative?.[0];
                alternativeText.textContent = next ? `${next.name} selected as the alternative next stop.` : 'No suitable alternative is available right now.';
            });
        }

        const regenerate = document.getElementById('regenerateButton');
        const refinementResult = document.getElementById('refinementResult');
        if (regenerate && refinementResult) {
            regenerate.addEventListener('click', () => {
                refinementResult.textContent = 'Route regenerated using the MVP rule set: unsafe roads excluded, urgent medical needs first, unassigned communities next.';
            });
        }

        const refine = document.getElementById('refineButton');
        const textarea = document.getElementById('refinement');
        if (refine && textarea && refinementResult) {
            refine.addEventListener('click', () => {
                const value = textarea.value.trim();
                refinementResult.textContent = value ? `Refinement applied: "${value}" Manager approval is still required.` : 'Add an instruction before applying a refinement.';
            });
        }

        const destinationCards = document.querySelectorAll('[data-route-target]');
        destinationCards.forEach((card) => {
            card.addEventListener('click', () => {
                const location = locations.find((item) => item.id === card.dataset.routeTarget);
                if (!location) return;
                activeRoute = buildDirectRoute(location);
                destinationCards.forEach((item) => item.classList.remove('selected'));
                card.classList.add('selected');
                renderRouteDetails(activeRoute);
                if (routePainter) routePainter(activeRoute);
            });
        });

        const recommendedRouteButton = document.getElementById('recommendedRouteButton');
        if (recommendedRouteButton) {
            recommendedRouteButton.addEventListener('click', () => {
                activeRoute = route;
                destinationCards.forEach((item) => item.classList.remove('selected'));
                renderRouteDetails(activeRoute);
                if (routePainter) routePainter(activeRoute);
            });
        }
    }

    function initMobileAssessment() {
        const form = document.getElementById('assessmentForm');
        const draftButton = document.getElementById('saveDraftButton');
        const status = document.getElementById('assessmentStatus');
        if (!form || !status) return;
        const steps = [...form.querySelectorAll('.form-step')];
        const prevButton = document.getElementById('prevStepButton');
        const nextButton = document.getElementById('nextStepButton');
        const submitButton = document.getElementById('submitAssessmentButton');
        const stepLabel = document.getElementById('stepLabel');
        const stepProgress = document.getElementById('stepProgress');
        const totalPopulation = document.getElementById('totalPopulation');
        const numberAffected = document.getElementById('numberAffected');
        const percentageAffected = document.getElementById('percentageAffected');
        let activeStep = window.location.hash === '#resource-request' ? steps.length - 1 : 0;

        const updateStep = () => {
            steps.forEach((step, index) => step.classList.toggle('active', index === activeStep));
            if (stepLabel) stepLabel.textContent = `Step ${activeStep + 1} of ${steps.length}`;
            if (stepProgress) stepProgress.style.width = `${((activeStep + 1) / steps.length) * 100}%`;
            if (prevButton) prevButton.disabled = activeStep === 0;
            if (nextButton) nextButton.hidden = activeStep === steps.length - 1;
            if (submitButton) submitButton.hidden = activeStep !== steps.length - 1;
            form.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };

        const updatePercentage = () => {
            const total = Number(totalPopulation?.value || 0);
            const affected = Number(numberAffected?.value || 0);
            if (!percentageAffected) return;
            percentageAffected.value = total > 0 && affected >= 0 ? `${Math.round((affected / total) * 1000) / 10}%` : '';
        };

        const saved = localStorage.getItem('zivaAssessmentDraft');
        if (saved) {
            const draft = JSON.parse(saved);
            Object.keys(draft).forEach((key) => {
                if (!form.elements[key] || form.elements[key].type === 'file') return;
                if (form.elements[key].type === 'checkbox') {
                    form.elements[key].checked = draft[key] === 'on' || draft[key] === true;
                    return;
                }
                form.elements[key].value = draft[key];
            });
            status.textContent = 'Offline draft restored on this device.';
        }

        const readForm = () => {
            const values = Object.fromEntries(new FormData(form).entries());
            const confirmation = form.elements.confirmation;
            if (confirmation) values.confirmation = confirmation.checked;
            return values;
        };
        if (draftButton) {
            draftButton.addEventListener('click', () => {
                localStorage.setItem('zivaAssessmentDraft', JSON.stringify(readForm()));
                status.textContent = 'Offline draft saved on this phone.';
            });
        }

        if (prevButton) {
            prevButton.addEventListener('click', () => {
                activeStep = Math.max(activeStep - 1, 0);
                updateStep();
            });
        }

        if (nextButton) {
            nextButton.addEventListener('click', () => {
                const requiredFields = [...steps[activeStep].querySelectorAll('[required]')];
                const invalid = requiredFields.find((field) => !field.checkValidity());
                if (invalid) {
                    invalid.reportValidity();
                    return;
                }
                localStorage.setItem('zivaAssessmentDraft', JSON.stringify(readForm()));
                activeStep = Math.min(activeStep + 1, steps.length - 1);
                updateStep();
            });
        }

        if (totalPopulation) totalPopulation.addEventListener('input', updatePercentage);
        if (numberAffected) numberAffected.addEventListener('input', updatePercentage);

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            const values = readForm();
            if (values.resourceRequestNeeded === 'yes') {
                const resourceSelect = form.elements.requestedResourceKey;
                const selectedOption = resourceSelect?.options[resourceSelect.selectedIndex];
                const requestPayload = {
                    location: values.locationName || values.affectedPopulationLocation || 'Unknown location',
                    lat: values.latitude || centre?.lat || 10.3157,
                    lng: values.longitude || centre?.lng || 123.8854,
                    resourceKey: values.requestedResourceKey || 'medical_kits',
                    resourceLabel: selectedOption?.textContent || 'Requested resource',
                    quantity: values.requestedQuantity || 1,
                    urgency: values.resourceUrgency || 'High',
                    requestedBy: values.completedBy || values.organisation || 'Field responder',
                    reason: values.resourceRequestReason || 'Resource running low in the field.'
                };

                try {
                    await fetch('api-resource-requests.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(requestPayload)
                    });
                } catch (error) {
                    localStorage.setItem('zivaPendingResourceRequest', JSON.stringify(requestPayload));
                }
            }
            localStorage.removeItem('zivaAssessmentDraft');
            localStorage.setItem('zivaLastAssessment', JSON.stringify({ ...values, submittedAt: new Date().toISOString() }));
            status.textContent = values.resourceRequestNeeded === 'yes'
                ? 'Assessment submitted. Resource request sent to operations for AI matching.'
                : 'Assessment saved for the prototype. In the MySQL version this will submit to the operations dashboard.';
            form.reset();
            activeStep = 0;
            updatePercentage();
            updateStep();
        });

        updatePercentage();
        updateStep();
    }

    function getResourceCandidates(request) {
        const ranked = organisations
            .map((org) => {
                const available = Number(org.resources?.[request.resourceKey] || 0);
                const distance = distanceKm(Number(request.lat || centre?.lat || 0), Number(request.lng || centre?.lng || 0), Number(org.lat || centre?.lat || 0), Number(org.lng || centre?.lng || 0));
                const statusPenalty = org.status === 'Available' ? 0 : 4;
                const ownerPenalty = org.ownerType === 'External partner' ? 0 : 50;
                return { ...org, available, distance, score: available > 0 ? distance + statusPenalty + ownerPenalty : 9999 };
            })
            .filter((org) => org.available > 0)
            .sort((a, b) => a.score - b.score);
        const externalPartners = ranked.filter((org) => org.ownerType === 'External partner');
        return externalPartners.length ? externalPartners : ranked;
    }

    async function loadResourceState() {
        const response = await fetch('api-resource-requests.php');
        if (!response.ok) throw new Error('Could not load resource requests');
        return response.json();
    }

    async function patchResourceRequest(payload) {
        const response = await fetch('api-resource-requests.php', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error('Could not update resource request');
        return response.json();
    }

    function renderResourceStats(state) {
        const stats = document.getElementById('resourceStats');
        if (!stats) return;
        const pending = state.requests.filter((request) => request.status.includes('Pending')).length;
        const sent = state.requests.filter((request) => request.status.includes('sent')).length;
        const accepted = state.requests.filter((request) => request.status.includes('Accepted')).length;
        const deployed = state.inventory.reduce((sum, item) => sum + Number(item.deployed || 0), 0);
        stats.innerHTML = `
            <span><strong>${pending}</strong> pending</span>
            <span><strong>${sent}</strong> sent</span>
            <span><strong>${accepted}</strong> accepted</span>
            <span><strong>${deployed}</strong> deployed stock</span>
        `;
    }

    function renderResourceInventory(state) {
        const list = document.getElementById('resourceInventoryList') || document.getElementById('inventoryAutoList');
        if (!list) return;
        list.innerHTML = state.inventory.map((item) => `
            <article class="inventory-row">
                <div>
                    <strong>${escapeHtml(item.item)}</strong>
                    <span>${escapeHtml(item.notes)}</span>
                </div>
                <div>
                    <b>${Number(item.available || 0)}</b>
                    <span>available</span>
                </div>
                <div>
                    <b>${Number(item.deployed || 0)}</b>
                    <span>deployed</span>
                </div>
            </article>
        `).join('');
    }

    function renderResourceRequests(state) {
        const list = document.getElementById('resourceRequestList');
        if (!list) return;

        if (!state.requests.length) {
            list.innerHTML = '<p class="muted">No field resource requests yet.</p>';
            return;
        }

        list.innerHTML = state.requests.map((request) => {
            const candidates = getResourceCandidates(request);
            const currentPartner = request.assignedPartner || candidates[0]?.name || '';
            const currentIndex = Math.max(candidates.findIndex((candidate) => candidate.name === currentPartner), 0);
            const nextPartner = candidates[currentIndex + 1]?.name || '';
            const candidateMarkup = candidates.length
                ? candidates.slice(0, 3).map((candidate, index) => `
                    <li class="${candidate.name === currentPartner ? 'selected' : ''}">
                        ${index + 1}. ${escapeHtml(candidate.name)} · ${Math.round(candidate.distance * 10) / 10} km · ${candidate.available} available · ${escapeHtml(candidate.status)}
                    </li>
                `).join('')
                : '<li>No matching partner stock found.</li>';

            return `
                <article class="request-card ${escapeHtml(request.urgency).toLowerCase()}">
                    <div class="recommendation-topline">
                        <span>${escapeHtml(request.urgency)}</span>
                        <strong>${escapeHtml(request.status)}</strong>
                    </div>
                    <h3>${escapeHtml(request.location)}</h3>
                    <p><strong>${escapeHtml(request.quantity)} ${escapeHtml(request.resourceLabel)}</strong> requested by ${escapeHtml(request.requestedBy)}</p>
                    <p>${escapeHtml(request.reason)}</p>
                    <div class="ai-match-box">
                        <strong>AI suggested external partners</strong>
                        <ul>${candidateMarkup}</ul>
                    </div>
                    <div class="button-row">
                        <button type="button" data-resource-action="send" data-request-id="${escapeHtml(request.id)}" data-partner="${escapeHtml(currentPartner)}">Send Request</button>
                        <button class="success" type="button" data-resource-action="accept" data-request-id="${escapeHtml(request.id)}" data-partner="${escapeHtml(currentPartner)}">Accept</button>
                        <button type="button" data-resource-action="reject" data-request-id="${escapeHtml(request.id)}" data-partner="${escapeHtml(currentPartner)}" data-next-partner="${escapeHtml(nextPartner)}">Reject / Try Next</button>
                    </div>
                </article>
            `;
        }).join('');
    }

    async function refreshResourceWorkflow() {
        const requestList = document.getElementById('resourceRequestList');
        const inventoryList = document.getElementById('resourceInventoryList') || document.getElementById('inventoryAutoList');
        if (!requestList && !inventoryList) return;
        try {
            const state = await loadResourceState();
            renderResourceStats(state);
            renderResourceRequests(state);
            renderResourceInventory(state);
        } catch (error) {
            if (requestList) requestList.innerHTML = '<p class="muted">Resource requests could not be loaded.</p>';
        }
    }

    function initResourceWorkflow() {
        const requestList = document.getElementById('resourceRequestList');
        const refreshButton = document.getElementById('refreshResourceRequests');
        if (refreshButton) refreshButton.addEventListener('click', refreshResourceWorkflow);
        if (requestList) {
            requestList.addEventListener('click', async (event) => {
                const button = event.target.closest('[data-resource-action]');
                if (!button) return;
                button.disabled = true;
                await patchResourceRequest({
                    id: button.dataset.requestId,
                    action: button.dataset.resourceAction,
                    partner: button.dataset.partner,
                    nextPartner: button.dataset.nextPartner
                });
                await refreshResourceWorkflow();
            });
        }
        refreshResourceWorkflow();
    }

    function reportForLocation(location) {
        const shortName = String(location.name || '').replace('Barangay ', '');
        return reports.find((report) => report.location === location.name || String(report.location || '').includes(shortName));
    }

    function orgsForLocation(location) {
        const shortName = String(location.name || '').replace('Barangay ', '');
        return organisations.filter((org) => String(location.name || '').includes(org.location) || String(org.location || '').includes(shortName));
    }

    function getReviewedAlerts() {
        try {
            return JSON.parse(localStorage.getItem('zivaReviewedAlerts') || '[]');
        } catch (error) {
            return [];
        }
    }

    function alertCardById(id) {
        return [...document.querySelectorAll('[data-alert-id]')].find((card) => card.dataset.alertId === id);
    }

    function setReviewedAlert(id) {
        const reviewed = new Set(getReviewedAlerts());
        reviewed.add(id);
        localStorage.setItem('zivaReviewedAlerts', JSON.stringify([...reviewed]));
        alertCardById(id)?.classList.add('reviewed');
    }

    function ensureAlertModal() {
        let modal = document.getElementById('alertModal');
        if (modal) return modal;

        modal = document.createElement('div');
        modal.id = 'alertModal';
        modal.className = 'modal-backdrop';
        modal.hidden = true;
        modal.innerHTML = `
            <section class="alert-modal" role="dialog" aria-modal="true" aria-labelledby="alertModalTitle">
                <button type="button" class="modal-close" data-alert-close aria-label="Close alert details">x</button>
                <div id="alertModalContent"></div>
            </section>
        `;
        document.body.appendChild(modal);
        modal.addEventListener('click', (event) => {
            if (event.target === modal || event.target.closest('[data-alert-close]')) modal.hidden = true;
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') modal.hidden = true;
        });
        return modal;
    }

    function renderAlertModal(location) {
        const modal = ensureAlertModal();
        const content = modal.querySelector('#alertModalContent');
        const report = reportForLocation(location);
        const linkedOrgs = orgsForLocation(location);
        const matchingResources = getResourceCandidates({
            resourceKey: location.needCategory === 'Water' ? 'water_packs' : location.needCategory === 'Food' ? 'food_packs' : 'medical_kits',
            lat: location.lat,
            lng: location.lng
        });
        const reviewed = getReviewedAlerts().includes(location.id);
        const reportHref = report ? `report-details.php?id=${encodeURIComponent(report.id)}` : 'reports.php';
        const needs = report?.needs?.length ? report.needs : [location.need];

        content.innerHTML = `
            <div class="report-title-row">
                <div>
                    <p class="eyebrow">Priority alert</p>
                    <h2 id="alertModalTitle">${escapeHtml(location.name)}</h2>
                </div>
                <span class="status ${escapeHtml(report?.priority || location.status)}">${escapeHtml(report?.priority || location.status)}</span>
            </div>
            <div class="detail-grid">
                <div><span>Need</span><strong>${escapeHtml(location.need)}</strong></div>
                <div><span>Road</span><strong>${escapeHtml(location.roadStatus)} road</strong></div>
                <div><span>Security</span><strong>${escapeHtml(location.security)}</strong></div>
                <div><span>Updated</span><strong>${escapeHtml(report?.updated || `${location.lastUpdatedHours} hours ago`)}</strong></div>
                <div><span>Owner</span><strong>${escapeHtml(report?.organisation || 'No owner recorded')}</strong></div>
                <div><span>Review</span><strong>${reviewed ? 'Reviewed by operator' : 'Needs operator action'}</strong></div>
            </div>
            <div class="report-section">
                <h3>Reported details</h3>
                <p><strong>Affected:</strong> ${escapeHtml(report?.populationAffected || 'Not confirmed')}</p>
                <p><strong>Casualties:</strong> ${escapeHtml(report?.casualties || 'Not confirmed')}</p>
                <p><strong>Access note:</strong> ${escapeHtml(report?.roadAccess || location.roadWarning)}</p>
                <p><strong>Safety note:</strong> ${escapeHtml(report?.security || location.security)}</p>
            </div>
            <div class="report-section">
                <h3>Needs</h3>
                <ul class="tag-list">${needs.map((need) => `<li>${escapeHtml(need)}</li>`).join('')}</ul>
            </div>
            <div class="report-section">
                <h3>AI action context</h3>
                <p>${escapeHtml(report?.nextAction || reasonForLocation(location))}</p>
                <p><strong>Assigned coverage:</strong> ${linkedOrgs.length ? linkedOrgs.map((org) => escapeHtml(org.name)).join(', ') : 'No organisation linked yet'}</p>
                <p><strong>Nearest matching partner stock:</strong> ${matchingResources[0] ? `${escapeHtml(matchingResources[0].name)} · ${Math.round(matchingResources[0].distance * 10) / 10} km · ${matchingResources[0].available} available` : 'No matching partner stock found'}</p>
            </div>
            <div class="modal-actions">
                <a class="button primary" href="${reportHref}">View Full Report</a>
                <a class="button" href="ai-planner.php">Plan Route</a>
                <a class="button" href="resource-requests.php">Request Resources</a>
                <button type="button" class="success" data-alert-reviewed="${escapeHtml(location.id)}">Mark Reviewed</button>
            </div>
        `;
        modal.hidden = false;
        modal.querySelector('[data-alert-reviewed]')?.addEventListener('click', (event) => {
            setReviewedAlert(event.currentTarget.dataset.alertReviewed);
            event.currentTarget.textContent = 'Reviewed';
        });
    }

    function initAlertActions() {
        const alertList = document.querySelector('.alert-list');
        if (!alertList) return;
        getReviewedAlerts().forEach((id) => alertCardById(id)?.classList.add('reviewed'));
        alertList.addEventListener('click', (event) => {
            const card = event.target.closest('[data-alert-id]');
            if (!card) return;
            const location = locations.find((item) => item.id === card.dataset.alertId);
            if (location) renderAlertModal(location);
        });
    }

    function initReferenceLinks() {
        const host = window.location.host || '127.0.0.1:8092';
        const dashboardUrl = `${window.location.protocol}//${host}/dashboard.php`;
        const mobileUrl = `${window.location.protocol}//${host}/mobile-app.php`;
        const reportingUrl = `${window.location.protocol}//${host}/mobile-assessment.php`;
        const linkTargets = {
            dashboardLink: dashboardUrl,
            phoneLink: mobileUrl,
            previewDashboardLink: dashboardUrl,
            previewPhoneLink: mobileUrl,
            reportingLink: reportingUrl
        };

        Object.entries(linkTargets).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        });
    }

    function initPwaShell() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('service-worker.js').catch(() => {});
        }
    }

    initMap();
    initPlannerControls();
    initMobileAssessment();
    initResourceWorkflow();
    initAlertActions();
    initReferenceLinks();
    initPwaShell();
})();
