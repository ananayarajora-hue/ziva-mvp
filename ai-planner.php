<?php require 'data.php'; require 'header.php'; ?>
<section class="page-header">
    <div>
        <p class="eyebrow">Operator-controlled AI planner</p>
        <h1>Route suggestion</h1>
    </div>
    <span id="approvalStatus" class="status pending">Pending manager review</span>
</section>

<section class="analysis-overview">
    <article class="panel analysis-intro">
        <p class="eyebrow">Automatic operations analysis</p>
        <h2>Ziva has reviewed the current response data</h2>
        <p class="muted">This section is generated automatically from the prototype reports, organisation activities, current deployments, stock records, road access, security status, and the route rules. It is still decision support only.</p>
        <div class="analysis-stats">
            <span><strong><?php echo count($reports); ?></strong> reports</span>
            <span><strong><?php echo count($organisations); ?></strong> organisations</span>
            <span><strong><?php echo count($inventory); ?></strong> stock records</span>
            <span><strong><?php echo count($locations); ?></strong> communities</span>
        </div>
    </article>
    <article class="panel data-sources">
        <h2>Data accessed</h2>
        <ul>
            <li>Verified and unverified reports</li>
            <li>Organisation activities and deployments</li>
            <li>Available vehicles and supplies</li>
            <li>Road accessibility and security concerns</li>
            <li>Coverage gaps, stale updates, and duplicate coverage</li>
        </ul>
    </article>
</section>

<section class="recommendation-section">
    <div class="section-header">
        <h2>Automatic suggestions</h2>
        <span class="pill"><?php echo count($recommendations); ?> suggestions</span>
    </div>
    <div class="recommendation-grid">
        <?php foreach ($recommendations as $recommendation): ?>
            <article class="recommendation-card <?php echo strtolower(htmlspecialchars($recommendation['priority'])); ?>">
                <div class="recommendation-topline">
                    <span><?php echo htmlspecialchars($recommendation['priority']); ?></span>
                    <strong><?php echo htmlspecialchars($recommendation['confidence']); ?> confidence</strong>
                </div>
                <h3><?php echo htmlspecialchars($recommendation['location']); ?></h3>
                <p><strong>Recommended action:</strong> <?php echo htmlspecialchars($recommendation['action']); ?></p>
                <p><strong>Reason:</strong> <?php echo htmlspecialchars($recommendation['reason']); ?></p>
                <details>
                    <summary>Data used</summary>
                    <ul>
                        <?php foreach ($recommendation['dataUsed'] as $dataPoint): ?>
                            <li><?php echo htmlspecialchars($dataPoint); ?></li>
                        <?php endforeach; ?>
                    </ul>
                </details>
            </article>
        <?php endforeach; ?>
    </div>
</section>

<section class="two-column planner-columns">
    <article class="panel">
        <div class="section-header">
            <h2>Route 1</h2>
            <span id="routeTimePill" class="pill"><?php echo htmlspecialchars(zivaFormatMinutes($route['estimatedTravelMinutes'])); ?></span>
        </div>
        <p class="planner-help">Default view shows Ziva’s recommended multi-stop route. Select a community below to preview a direct route to that location before approving anything.</p>
        <div class="summary-grid">
            <div><span>Start</span><strong id="summaryStart"><?php echo htmlspecialchars($route['start']); ?></strong></div>
            <div><span>Destination</span><strong id="summaryDestination"><?php echo htmlspecialchars($route['stops'][0]['name']); ?></strong></div>
            <div><span>Distance</span><strong id="summaryDistance"><?php echo htmlspecialchars((string) $route['estimatedDistanceKm']); ?> km</strong></div>
            <div><span>Team</span><strong id="summaryTeam"><?php echo htmlspecialchars($route['team']['name']); ?></strong></div>
        </div>
        <div class="destination-picker">
            <div class="section-header compact">
                <h3>Select a destination to preview route</h3>
                <button id="recommendedRouteButton" type="button">Recommended Route</button>
            </div>
            <div class="destination-grid">
                <?php foreach ($locations as $location): ?>
                    <button class="destination-card <?php echo htmlspecialchars($location['status']); ?>" type="button" data-route-target="<?php echo htmlspecialchars($location['id']); ?>">
                        <strong><?php echo htmlspecialchars($location['name']); ?></strong>
                        <span><?php echo htmlspecialchars($location['need']); ?></span>
                        <small><?php echo htmlspecialchars(ucfirst($location['roadStatus'])); ?> road · <?php echo htmlspecialchars($location['assignedOrganisations'] === 0 ? 'No org assigned' : $location['assignedOrganisations'] . ' org assigned'); ?></small>
                    </button>
                <?php endforeach; ?>
            </div>
        </div>
        <ol id="routeStopsList" class="route-stops">
            <?php foreach ($route['stops'] as $index => $stop): ?>
                <li>
                    <span><?php echo $index + 1; ?></span>
                    <div>
                        <h3><?php echo htmlspecialchars($stop['name']); ?></h3>
                        <p><?php echo htmlspecialchars($stop['reason']); ?></p>
                        <small><?php echo htmlspecialchars($stop['need']); ?> · <?php echo htmlspecialchars(ucfirst($stop['roadStatus'])); ?> road · <?php echo htmlspecialchars((string) $stop['legDistanceKm']); ?> km</small>
                    </div>
                </li>
            <?php endforeach; ?>
        </ol>
        <div id="routeWarnings" class="warning-box">
            <?php foreach ($route['stops'] as $stop): ?>
                <p><strong><?php echo htmlspecialchars($stop['name']); ?>:</strong> <?php echo htmlspecialchars($stop['roadWarning']); ?></p>
            <?php endforeach; ?>
        </div>
        <div class="button-row">
            <button id="showRouteButton" class="primary" type="button">Show Route on Map</button>
            <button id="alternativeButton" type="button">Use Alternative Route</button>
            <button id="regenerateButton" type="button">Regenerate Route</button>
            <button id="approveButton" class="success" type="button">Approve Route</button>
        </div>
    </article>

    <article class="panel">
        <div class="section-header">
            <h2>Map route</h2>
            <span id="mapTravelTime" class="pill">Route hidden</span>
        </div>
        <div id="ziva-map" class="map tall"></div>
    </article>
</section>

<section class="three-column">
    <article class="panel">
        <h2>Alternative</h2>
        <p id="alternativeText"><?php echo $route['alternative'] ? htmlspecialchars($route['alternative'][0]['name']) . ' is available if the primary route changes.' : 'No accessible alternative is available right now.'; ?></p>
    </article>
    <article class="panel">
        <h2>Excluded</h2>
        <?php foreach ($route['excluded'] as $excluded): ?>
            <p><strong><?php echo htmlspecialchars($excluded['name']); ?></strong><br><?php echo htmlspecialchars($excluded['excludedReason']); ?></p>
        <?php endforeach; ?>
    </article>
    <article class="panel">
        <h2>Refine recommendation</h2>
        <textarea id="refinement" placeholder="Avoid blocked roads and prioritise communities with urgent medical needs."></textarea>
        <button id="refineButton" type="button">Apply Refinement</button>
        <p id="refinementResult" class="muted">No refinement applied yet.</p>
    </article>
</section>

<?php require 'footer.php'; ?>
