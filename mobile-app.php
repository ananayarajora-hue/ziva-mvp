<?php require 'data.php'; require 'header.php'; ?>
<section class="page-header">
    <div>
        <p class="eyebrow">Separate responder app</p>
        <h1>Ziva Field App Preview</h1>
    </div>
    <a class="button primary" href="mobile-assessment.php">Open Reporting Form</a>
</section>

<section class="app-preview-layout">
    <article class="panel">
        <h2>What this is</h2>
        <p class="muted">This page shows what responders will install and use on their phones. For the prototype it runs in the browser as a PWA-style app, with offline draft saving through localStorage.</p>
        <div class="link-list">
            <a class="button primary" href="mobile-assessment.php">Responder reporting app</a>
            <a class="button" href="dashboard.php">Laptop dashboard</a>
        </div>
    </article>

    <article class="phone-frame" aria-label="Responder mobile app preview">
        <div class="phone-status">Ziva Field</div>
        <div class="phone-card urgent">
            <span>Current assignment</span>
            <strong>Barangay San Roque</strong>
            <small>Critical medical need · Open road</small>
        </div>
        <div class="phone-actions">
            <a href="mobile-assessment.php">New assessment</a>
            <a href="mobile-assessment.php#resource-request">Request resources</a>
        </div>
        <div class="phone-card">
            <span>Offline drafts</span>
            <strong>Saved on device</strong>
            <small>Drafts sync later in the full build.</small>
        </div>
        <div class="phone-card warning">
            <span>Road warning</span>
            <strong>Partial access near Mabini</strong>
            <small>Use coastal road if assigned.</small>
        </div>
    </article>

    <article class="panel">
        <h2>Install reference</h2>
        <p class="muted">Later this can be packaged as a downloadable app. For now, test it by opening the phone link in Safari or Chrome and choosing “Add to Home Screen.”</p>
        <div class="reference-box">
            <span>Laptop dashboard</span>
            <strong id="previewDashboardLink">http://127.0.0.1:8092/dashboard.php</strong>
        </div>
        <div class="reference-box">
            <span>Phone app on same Wi-Fi</span>
            <strong id="previewPhoneLink">http://10.160.6.223:8092/mobile-app.php</strong>
        </div>
    </article>
</section>
<?php require 'footer.php'; ?>
