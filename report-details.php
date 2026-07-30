<?php
require 'data.php';
$id = (int) ($_GET['id'] ?? 1);
$selected = $reports[0];
foreach ($reports as $report) {
    if ($report['id'] === $id) $selected = $report;
}
require 'header.php';
?>
<section class="page-header">
    <div><p class="eyebrow">Report details</p><h1><?php echo htmlspecialchars($selected['title']); ?></h1></div>
    <a class="button" href="reports.php">Back to Reports</a>
</section>

<section class="report-detail-layout">
    <article class="panel report-main">
        <div class="report-title-row">
            <div>
                <p class="eyebrow"><?php echo htmlspecialchars($selected['category']); ?> report</p>
                <h2><?php echo htmlspecialchars($selected['location']); ?></h2>
            </div>
            <span class="status <?php echo strtolower($selected['priority']); ?>"><?php echo htmlspecialchars($selected['priority']); ?></span>
        </div>

        <div class="detail-grid">
            <div><span>Submitted by</span><strong><?php echo htmlspecialchars($selected['submittedBy']); ?></strong></div>
            <div><span>Owner</span><strong><?php echo htmlspecialchars($selected['organisation']); ?></strong></div>
            <div><span>Ownership type</span><strong><?php echo htmlspecialchars($selected['ownerType']); ?></strong></div>
            <div><span>Verification</span><strong><?php echo htmlspecialchars($selected['verified']); ?></strong></div>
            <div><span>Submitted</span><strong><?php echo htmlspecialchars($selected['submittedAt']); ?></strong></div>
            <div><span>Last updated</span><strong><?php echo htmlspecialchars($selected['updated']); ?></strong></div>
        </div>

        <div class="report-section">
            <h3>Situation</h3>
            <p><strong>Population affected:</strong> <?php echo htmlspecialchars($selected['populationAffected']); ?></p>
            <p><strong>Casualties:</strong> <?php echo htmlspecialchars($selected['casualties']); ?></p>
            <p><?php echo htmlspecialchars($selected['notes']); ?></p>
        </div>

        <div class="report-section">
            <h3>Needs reported</h3>
            <ul class="tag-list">
                <?php foreach ($selected['needs'] as $need): ?>
                    <li><?php echo htmlspecialchars($need); ?></li>
                <?php endforeach; ?>
            </ul>
        </div>

        <div class="report-section">
            <h3>Access and safety</h3>
            <p><strong>Road access:</strong> <?php echo htmlspecialchars($selected['roadAccess']); ?></p>
            <p><strong>Security:</strong> <?php echo htmlspecialchars($selected['security']); ?></p>
        </div>
    </article>

    <aside class="panel report-side">
        <h2>Operational decision</h2>
        <div class="side-block">
            <span>Assigned to</span>
            <strong><?php echo htmlspecialchars($selected['assignedTo']); ?></strong>
        </div>
        <div class="side-block">
            <span>Stock status</span>
            <p><?php echo htmlspecialchars($selected['stockStatus']); ?></p>
        </div>
        <div class="side-block">
            <span>Next action</span>
            <p><?php echo htmlspecialchars($selected['nextAction']); ?></p>
        </div>
        <div class="button-row">
            <a class="button primary" href="ai-planner.php">Open AI Planner</a>
            <a class="button" href="resource-requests.php">Resource Requests</a>
        </div>
    </aside>
</section>

<section class="two-column report-support">
    <article class="panel">
        <div class="section-header"><h2>Attachments</h2></div>
        <ul class="detail-list">
            <?php foreach ($selected['attachments'] as $attachment): ?>
                <li><?php echo htmlspecialchars($attachment); ?></li>
            <?php endforeach; ?>
        </ul>
    </article>
    <article class="panel">
        <div class="section-header"><h2>Verification history</h2></div>
        <ul class="detail-list">
            <?php foreach ($selected['history'] as $historyItem): ?>
                <li><?php echo htmlspecialchars($historyItem); ?></li>
            <?php endforeach; ?>
        </ul>
    </article>
</section>
<?php require 'footer.php'; ?>
