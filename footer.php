        </main>
    </div>
    <nav class="mobile-nav">
        <a class="<?php echo $activePage === 'dashboard.php' ? 'active' : ''; ?>" href="dashboard.php">Dashboard</a>
        <a class="<?php echo $activePage === 'mobile-app.php' ? 'active' : ''; ?>" href="mobile-app.php">App</a>
        <a class="<?php echo $activePage === 'ai-planner.php' ? 'active' : ''; ?>" href="ai-planner.php">Planner</a>
        <a class="<?php echo $activePage === 'reports.php' ? 'active' : ''; ?>" href="reports.php">Reports</a>
    </nav>
    <script>
        window.ZIVA_OPERATIONS_CENTRE = <?php echo json_encode($operationsCentre ?? null); ?>;
        window.ZIVA_LOCATIONS = <?php echo json_encode($locations ?? []); ?>;
        window.ZIVA_ROUTE = <?php echo json_encode($route ?? null); ?>;
        window.ZIVA_ORGANISATIONS = <?php echo json_encode($organisations ?? []); ?>;
        window.ZIVA_INVENTORY = <?php echo json_encode($inventory ?? []); ?>;
        window.ZIVA_REPORTS = <?php echo json_encode($reports ?? []); ?>;
    </script>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <script src="assets/app.js"></script>
</body>
</html>
