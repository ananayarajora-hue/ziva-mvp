<?php
$currentPage = basename($_SERVER['PHP_SELF']);
$activePageMap = [
    'report-details.php' => 'reports.php',
    'mobile-assessment.php' => 'mobile-app.php',
];
$activePage = $activePageMap[$currentPage] ?? $currentPage;
$navItems = [
    'dashboard.php' => 'Dashboard',
    'mobile-app.php' => 'Responder App',
    'reports.php' => 'Reports',
    'shared-information.php' => 'Shared Info',
    'resource-requests.php' => 'Resource Requests',
    'organisations.php' => 'Organisations',
    'inventory.php' => 'Inventory',
    'ai-planner.php' => 'AI Planner',
];
?>
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Ziva | Disaster Response Coordination</title>
    <link rel="manifest" href="manifest.json">
    <meta name="theme-color" content="#123a63">
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
    <link rel="stylesheet" href="assets/style.css">
</head>
<body>
    <header class="topbar">
        <a class="brand" href="dashboard.php">Ziva</a>
        <p>Disaster-response coordination</p>
        <span>Decision support only</span>
    </header>
    <div class="app-shell">
        <aside class="sidebar">
            <nav>
                <?php foreach ($navItems as $href => $label): ?>
                    <a class="<?php echo $activePage === $href ? 'active' : ''; ?>" href="<?php echo $href; ?>"><?php echo $label; ?></a>
                <?php endforeach; ?>
            </nav>
        </aside>
        <main class="content">
