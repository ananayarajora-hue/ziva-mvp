<?php require 'data.php'; require 'header.php'; ?>
<section class="mobile-form-page responder-app-surface">
    <div class="page-header">
        <div>
            <p class="eyebrow">Responder mobile app prototype</p>
            <h1>Emergency assessment</h1>
        </div>
        <span class="pill">Offline draft enabled</span>
    </div>

    <form id="assessmentForm" class="panel form-panel assessment-wizard">
        <div class="step-indicator">
            <span id="stepLabel">Step 1 of 7</span>
            <div><i id="stepProgress"></i></div>
        </div>

        <fieldset class="form-step active" data-step="1">
            <legend>Report Details</legend>
            <label>Report date <input name="reportDate" type="date" required></label>
            <label>Completed by <input name="completedBy" required placeholder="Responder name"></label>
            <label>Organisation <input name="organisation" required placeholder="Organisation name"></label>
            <label>Country <input name="country" value="Philippines" required></label>
            <label>Disaster type <input name="disasterType" placeholder="Flood, typhoon, earthquake"></label>
            <label>Incident date <input name="incidentDate" type="date"></label>
            <label>Region <input name="region" placeholder="Region"></label>
            <label>District <input name="district" placeholder="District"></label>
            <label>Subdistrict <input name="subdistrict" placeholder="Subdistrict"></label>
            <label>Location name <input name="locationName" required placeholder="Barangay or community"></label>
            <div class="field-pair">
                <label>Latitude <input name="latitude" inputmode="decimal" placeholder="10.3157"></label>
                <label>Longitude <input name="longitude" inputmode="decimal" placeholder="123.8854"></label>
            </div>
        </fieldset>

        <fieldset class="form-step" data-step="2">
            <legend>Population Impact</legend>
            <div class="field-pair">
                <label>Total population <input id="totalPopulation" name="totalPopulation" inputmode="numeric"></label>
                <label>Number affected <input id="numberAffected" name="numberAffected" inputmode="numeric"></label>
            </div>
            <div class="field-pair">
                <label>Dead <input name="dead" inputmode="numeric"></label>
                <label>Injured <input name="injured" inputmode="numeric"></label>
            </div>
            <div class="field-pair">
                <label>Missing <input name="missing" inputmode="numeric"></label>
                <label>Displaced <input name="displaced" inputmode="numeric"></label>
            </div>
            <label>Source of figures <input name="populationSource" placeholder="Local authority, community leader, field count"></label>
            <label>Percentage affected <input id="percentageAffected" name="percentageAffected" readonly placeholder="Calculated automatically"></label>
        </fieldset>

        <fieldset class="form-step" data-step="3">
            <legend>Location and Access</legend>
            <label>Current location of affected population <input name="affectedPopulationLocation" placeholder="Evacuation centre, homes, roadside"></label>
            <label>Accessible
                <select name="accessible">
                    <option>Yes</option>
                    <option>Partial</option>
                    <option>No</option>
                </select>
            </label>
            <label>Population moving
                <select name="populationMoving">
                    <option>No</option>
                    <option>Yes</option>
                </select>
            </label>
            <label>Destination <input name="movementDestination" placeholder="If population is moving"></label>
            <label>Road status
                <select name="roadStatus">
                    <option>Open</option>
                    <option>Partial</option>
                    <option>Closed</option>
                    <option>Unsafe</option>
                </select>
            </label>
            <label>Security concerns <textarea name="securityConcerns" placeholder="Access, safety, conflict, checkpoints"></textarea></label>
            <label>Source <input name="accessSource" placeholder="Who confirmed access information"></label>
        </fieldset>

        <fieldset class="form-step" data-step="4">
            <legend>Immediate Needs</legend>
            <?php
            $needFields = ['Shelter', 'Food and nutrition', 'Water and sanitation', 'Health', 'Non-food items', 'Psychosocial support', 'Family reunification', 'Tools and equipment'];
            foreach ($needFields as $need):
                $key = strtolower(preg_replace('/[^a-z0-9]+/i', '_', $need));
            ?>
                <div class="need-block">
                    <label><?php echo htmlspecialchars($need); ?>
                        <select name="<?php echo $key; ?>_severity">
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                            <option>Critical</option>
                        </select>
                    </label>
                    <label>Short description <input name="<?php echo $key; ?>_description" placeholder="Brief need details"></label>
                    <div class="field-pair">
                        <label>People affected <input name="<?php echo $key; ?>_people" inputmode="numeric"></label>
                        <label>Last verified time <input name="<?php echo $key; ?>_verified" type="datetime-local"></label>
                    </div>
                    <label>Source <input name="<?php echo $key; ?>_source" placeholder="Source for this need"></label>
                </div>
            <?php endforeach; ?>
        </fieldset>

        <fieldset class="form-step" data-step="5">
            <legend>Vulnerable Groups</legend>
            <div class="field-pair">
                <label>Women <input name="women" inputmode="numeric"></label>
                <label>Children <input name="children" inputmode="numeric"></label>
            </div>
            <div class="field-pair">
                <label>Seniors <input name="seniors" inputmode="numeric"></label>
                <label>People with disabilities <input name="peopleWithDisabilities" inputmode="numeric"></label>
            </div>
            <label>Pregnant or lactating women <input name="pregnantLactating" inputmode="numeric"></label>
            <label>Other groups <input name="otherGroups" placeholder="Specify other vulnerable groups"></label>
            <label>Access barriers <textarea name="accessBarriers" placeholder="Physical, social, security, documentation, language"></textarea></label>
            <label>Who controls access to resources <input name="resourceAccessControl" placeholder="Authority, community group, landowner"></label>
            <label>Notes <textarea name="vulnerableNotes"></textarea></label>
        </fieldset>

        <fieldset class="form-step" data-step="6">
            <legend>Response Actions</legend>
            <label>National or local authority response <textarea name="authorityResponse"></textarea></label>
            <label>Host National Society response <textarea name="hostNationalSocietyResponse"></textarea></label>
            <label>Participating National Societies <textarea name="participatingNationalSocieties"></textarea></label>
            <label>Federation or ICRC response <textarea name="federationIcrcResponse"></textarea></label>
            <label>Local or international NGO response <textarea name="ngoResponse"></textarea></label>
            <label>Donor response <textarea name="donorResponse"></textarea></label>
            <label>Coordination body <input name="coordinationBody" placeholder="Cluster, EOC, local council"></label>
            <label>Organisations currently assigned <textarea name="organisationsAssigned"></textarea></label>
            <label>Actions completed <textarea name="actionsCompleted"></textarea></label>
            <label>Actions planned <textarea name="actionsPlanned"></textarea></label>
        </fieldset>

        <fieldset id="resource-request" class="form-step" data-step="7">
            <legend>Evidence and Submission</legend>
            <div class="need-block resource-request-block">
                <h3>Resource request</h3>
                <label>Are field resources running low?
                    <select id="resourceRequestNeeded" name="resourceRequestNeeded">
                        <option value="no">No</option>
                        <option value="yes">Yes, request more resources</option>
                    </select>
                </label>
                <label>Resource needed
                    <select id="requestedResourceKey" name="requestedResourceKey">
                        <option value="medical_kits">Responder medical kits</option>
                        <option value="water_packs">Water purification packs</option>
                        <option value="food_packs">Food packs</option>
                        <option value="shelter_kits">Shelter kits</option>
                    </select>
                </label>
                <div class="field-pair">
                    <label>Quantity requested <input id="requestedQuantity" name="requestedQuantity" inputmode="numeric" placeholder="12"></label>
                    <label>Request urgency
                        <select id="resourceUrgency" name="resourceUrgency">
                            <option>Critical</option>
                            <option>High</option>
                            <option>Medium</option>
                            <option>Low</option>
                        </select>
                    </label>
                </div>
                <label>Reason for request <textarea id="resourceRequestReason" name="resourceRequestReason" placeholder="Explain what is running low and when the team will run out."></textarea></label>
            </div>
            <label>Photos <input name="photos" type="file" accept="image/*" multiple></label>
            <label>Notes <textarea name="submissionNotes" placeholder="Final notes for operations desk"></textarea></label>
            <label>Source references <textarea name="sourceReferences" placeholder="Document links, names, phone references"></textarea></label>
            <label class="checkbox-row">
                <input name="confirmation" type="checkbox" required>
                <span>I confirm this assessment is accurate to the best of my knowledge and can be reviewed by the operations manager.</span>
            </label>
        </fieldset>

        <div class="wizard-actions">
            <button id="prevStepButton" type="button">Back</button>
            <button id="nextStepButton" class="primary" type="button">Next</button>
            <button id="saveDraftButton" type="button">Save Draft</button>
            <button id="submitAssessmentButton" class="success" type="submit">Submit Assessment</button>
        </div>
        <p id="assessmentStatus" class="muted">Drafts are stored on this device for the prototype.</p>
    </form>
</section>
<?php require 'footer.php'; ?>
