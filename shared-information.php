<?php require 'data.php'; require 'header.php'; ?>
<section class="page-header">
    <div><p class="eyebrow">Shared information</p><h1>Partner updates</h1></div>
</section>
<section class="panel filter-panel">
    <input placeholder="Filter by organisation">
    <input placeholder="Filter by location">
    <select><option>All source types</option><option>Partner update</option><option>Spreadsheet reference</option><option>Manual input</option></select>
    <select><option>All verification statuses</option><option>Verified</option><option>Unverified</option></select>
</section>
<section class="card-grid">
    <?php foreach ($reports as $report): ?>
        <article class="panel">
            <h2><?php echo htmlspecialchars($report['location']); ?></h2>
            <p><?php echo htmlspecialchars($report['title']); ?></p>
            <small><?php echo htmlspecialchars($report['organisation']); ?> · <?php echo htmlspecialchars($report['source']); ?> · <?php echo htmlspecialchars($report['updated']); ?></small>
        </article>
    <?php endforeach; ?>
</section>
<?php require 'footer.php'; ?>
