<?php require 'data.php'; require 'header.php'; ?>
<section class="page-header">
    <div><p class="eyebrow">Reports</p><h1>Incoming information</h1></div>
</section>
<section class="panel table-panel">
    <table>
        <thead><tr><th>Title</th><th>Location</th><th>Priority</th><th>Owner</th><th>Source</th><th>Status</th><th>Updated</th></tr></thead>
        <tbody>
            <?php foreach ($reports as $report): ?>
                <tr>
                    <td><a href="report-details.php?id=<?php echo $report['id']; ?>"><?php echo htmlspecialchars($report['title']); ?></a></td>
                    <td><?php echo htmlspecialchars($report['location']); ?></td>
                    <td><span class="status <?php echo strtolower($report['priority']); ?>"><?php echo htmlspecialchars($report['priority']); ?></span></td>
                    <td>
                        <strong><?php echo htmlspecialchars($report['organisation']); ?></strong>
                        <small><?php echo htmlspecialchars($report['ownerType']); ?></small>
                    </td>
                    <td><?php echo htmlspecialchars($report['source']); ?></td>
                    <td><?php echo htmlspecialchars($report['verified']); ?></td>
                    <td><?php echo htmlspecialchars($report['updated']); ?></td>
                </tr>
            <?php endforeach; ?>
        </tbody>
    </table>
</section>
<?php require 'footer.php'; ?>
