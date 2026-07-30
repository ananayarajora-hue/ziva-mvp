<?php require 'data.php'; require 'header.php'; ?>
<section class="page-header">
    <div>
        <p class="eyebrow">Operations dashboard</p>
        <h1>Today’s response picture</h1>
    </div>
    <a class="button primary" href="ai-planner.php">Generate Recommendation</a>
</section>

<section class="stats-grid">
    <article class="stat critical"><span>Critical needs</span><strong>3</strong></article>
    <article class="stat warning"><span>Stale reports</span><strong>1</strong></article>
    <article class="stat active"><span>Active organisations</span><strong><?php echo count($organisations); ?></strong></article>
    <article class="stat"><span>Resource requests</span><strong><?php echo count($resourceRequests); ?></strong></article>
</section>

<section class="two-column">
    <article class="panel">
        <div class="section-header">
            <h2>Live disaster map</h2>
            <span class="pill">Pulsating markers</span>
        </div>
        <div id="ziva-map" class="map"></div>
    </article>
    <article class="panel">
        <div class="section-header">
            <h2>Priority alerts</h2>
            <a href="reports.php">View reports</a>
        </div>
        <div class="alert-list">
            <?php foreach (array_slice($locations, 0, 4) as $location): ?>
                <?php $locationReports = zivaReportsForLocation($reports, $location['name']); ?>
                <button type="button" class="alert-item <?php echo $location['status']; ?>" data-alert-id="<?php echo htmlspecialchars($location['id']); ?>" data-report-id="<?php echo htmlspecialchars($locationReports[0]['id'] ?? ''); ?>">
                    <strong><?php echo htmlspecialchars($location['name']); ?></strong>
                    <span><?php echo htmlspecialchars($location['need']); ?> · <?php echo htmlspecialchars(ucfirst($location['roadStatus'])); ?> road</span>
                    <small>Open details and actions</small>
                </button>
            <?php endforeach; ?>
        </div>
    </article>
</section>
<?php require 'footer.php'; ?>
