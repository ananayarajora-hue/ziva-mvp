        </main>
    </div>
    <nav class="mobile-nav">
        <a href="dashboard.php">Dashboard</a>
        <a href="mobile-app.php">App</a>
        <a href="ai-planner.php">Planner</a>
        <a href="reports.php">Reports</a>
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
