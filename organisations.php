<?php require 'data.php'; require 'header.php'; ?>
<section class="page-header">
    <div><p class="eyebrow">Coordination</p><h1>Organisation activities</h1></div>
</section>
<section class="card-grid">
    <?php foreach ($organisations as $org): ?>
        <article class="panel">
            <div class="section-header compact">
                <h2><?php echo htmlspecialchars($org['name']); ?></h2>
                <span class="status <?php echo $org['ownerType'] === 'Ziva internal' ? 'active' : ''; ?>"><?php echo htmlspecialchars($org['ownerType']); ?></span>
            </div>
            <p><?php echo htmlspecialchars($org['activity']); ?></p>
            <div class="org-meta">
                <span><?php echo htmlspecialchars($org['type']); ?></span>
                <span><?php echo htmlspecialchars($org['location']); ?></span>
                <span><?php echo htmlspecialchars($org['status']); ?></span>
            </div>
            <p class="muted"><?php echo htmlspecialchars($org['deployment']); ?></p>
            <div class="resource-chips">
                <?php foreach ($org['resources'] as $resource => $quantity): ?>
                    <?php if ((int) $quantity > 0): ?>
                        <span><?php echo htmlspecialchars(str_replace('_', ' ', $resource)); ?>: <?php echo (int) $quantity; ?></span>
                    <?php endif; ?>
                <?php endforeach; ?>
            </div>
        </article>
    <?php endforeach; ?>
</section>
<?php require 'footer.php'; ?>
