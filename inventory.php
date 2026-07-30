<?php require 'data.php'; require 'header.php'; ?>
<section class="page-header">
    <div><p class="eyebrow">Resources</p><h1>Inventory</h1></div>
    <a class="button primary" href="resource-requests.php">Resource Requests</a>
</section>
<section class="panel">
    <div class="section-header">
        <h2>Automatic inventory tracking</h2>
        <span class="pill">Available vs deployed</span>
    </div>
    <div id="inventoryAutoList" class="inventory-track-list">
        <?php foreach ($inventory as $item): ?>
            <article class="inventory-row">
                <div>
                    <strong><?php echo htmlspecialchars($item['item']); ?></strong>
                    <span><?php echo htmlspecialchars($item['notes']); ?></span>
                </div>
                <div>
                    <b><?php echo htmlspecialchars((string) $item['available']); ?></b>
                    <span>available</span>
                </div>
                <div>
                    <b><?php echo htmlspecialchars((string) $item['deployed']); ?></b>
                    <span>deployed</span>
                </div>
            </article>
        <?php endforeach; ?>
    </div>
</section>
<?php require 'footer.php'; ?>
