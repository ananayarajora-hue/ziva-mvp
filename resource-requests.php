<?php require 'data.php'; require 'header.php'; ?>
<section class="page-header">
    <div>
        <p class="eyebrow">Resource coordination</p>
        <h1>Field resource requests</h1>
    </div>
    <a class="button primary" href="inventory.php">View Inventory</a>
</section>

<section class="analysis-overview">
    <article class="panel analysis-intro">
        <p class="eyebrow">AI resource tracking</p>
        <h2>Requests are matched to the nearest partner with available resources</h2>
        <p class="muted">Ziva checks stock, deployment status, resource type, distance from the request location, and road/security context. Operators still send, approve, reject, or move the request to the next partner.</p>
        <div id="resourceStats" class="analysis-stats">
            <span><strong>0</strong> pending</span>
            <span><strong>0</strong> sent</span>
            <span><strong>0</strong> accepted</span>
            <span><strong>0</strong> deployed stock</span>
        </div>
    </article>
    <article class="panel data-sources">
        <h2>Workflow</h2>
        <ul>
            <li>Responder submits a resource request from the phone form.</li>
            <li>Ziva ranks NGOs by matching stock and distance.</li>
            <li>Operator sends the request to the best match.</li>
            <li>If rejected, Ziva sends it to the next match.</li>
            <li>If accepted, inventory is reduced and deployed stock increases.</li>
        </ul>
    </article>
</section>

<section class="two-column resource-workflow">
    <article class="panel">
        <div class="section-header">
            <h2>Requests from field teams</h2>
            <button id="refreshResourceRequests" type="button">Refresh</button>
        </div>
        <div id="resourceRequestList" class="request-list"></div>
    </article>

    <article class="panel">
        <div class="section-header">
            <h2>Inventory after deployments</h2>
            <span class="pill">Auto-tracked</span>
        </div>
        <div id="resourceInventoryList" class="inventory-track-list"></div>
    </article>
</section>
<?php require 'footer.php'; ?>
