<?php
$operationsCentre = [
    'name' => 'Cebu Operations Centre',
    'lat' => 10.3157,
    'lng' => 123.8854,
];

$locations = [
    [
        'id' => 'san-roque',
        'name' => 'Barangay San Roque',
        'lat' => 10.3298,
        'lng' => 123.9144,
        'need' => 'Critical medical support',
        'needCategory' => 'Medical',
        'medicalUrgency' => 'critical',
        'priority' => 5,
        'assignedOrganisations' => 0,
        'assessed' => true,
        'organisationsCovering' => 0,
        'lastUpdatedHours' => 3,
        'roadStatus' => 'open',
        'roadWarning' => 'Passable for 4x4 vehicles. Expect debris on shoulder roads.',
        'security' => 'clear',
        'vehicleRequired' => '4x4',
        'communityReached' => false,
        'status' => 'critical',
    ],
    [
        'id' => 'mabini',
        'name' => 'Barangay Mabini',
        'lat' => 10.3529,
        'lng' => 123.8921,
        'need' => 'Water shortage',
        'needCategory' => 'Water',
        'medicalUrgency' => 'moderate',
        'priority' => 4,
        'assignedOrganisations' => 1,
        'assessed' => true,
        'organisationsCovering' => 1,
        'lastUpdatedHours' => 14,
        'roadStatus' => 'partial',
        'roadWarning' => 'Northern access is partially blocked. Use the coastal road.',
        'security' => 'clear',
        'vehicleRequired' => 'truck',
        'communityReached' => true,
        'status' => 'warning',
    ],
    [
        'id' => 'esperanza',
        'name' => 'Barangay Esperanza',
        'lat' => 10.2865,
        'lng' => 123.9302,
        'need' => 'Unassessed community',
        'needCategory' => 'Assessment',
        'medicalUrgency' => 'unknown',
        'priority' => 4,
        'assignedOrganisations' => 0,
        'assessed' => false,
        'organisationsCovering' => 0,
        'lastUpdatedHours' => 0,
        'roadStatus' => 'open',
        'roadWarning' => 'Main route open. Confirm bridge condition before departure.',
        'security' => 'clear',
        'vehicleRequired' => '4x4',
        'communityReached' => false,
        'status' => 'warning',
    ],
    [
        'id' => 'guadalupe',
        'name' => 'Barangay Guadalupe',
        'lat' => 10.3341,
        'lng' => 123.8742,
        'need' => 'Medicine restock',
        'needCategory' => 'Medical',
        'medicalUrgency' => 'moderate',
        'priority' => 3,
        'assignedOrganisations' => 1,
        'assessed' => true,
        'organisationsCovering' => 1,
        'lastUpdatedHours' => 10,
        'roadStatus' => 'open',
        'roadWarning' => 'Open. Short access route available from the operations centre.',
        'security' => 'clear',
        'vehicleRequired' => 'van',
        'communityReached' => true,
        'status' => 'active',
    ],
    [
        'id' => 'talamban',
        'name' => 'Barangay Talamban',
        'lat' => 10.3713,
        'lng' => 123.9169,
        'need' => 'Food distribution',
        'needCategory' => 'Food',
        'medicalUrgency' => 'moderate',
        'priority' => 3,
        'assignedOrganisations' => 0,
        'assessed' => true,
        'organisationsCovering' => 0,
        'lastUpdatedHours' => 8,
        'roadStatus' => 'unsafe',
        'roadWarning' => 'Security incident reported on the approach road.',
        'security' => 'active concern',
        'vehicleRequired' => 'truck',
        'communityReached' => false,
        'status' => 'critical',
    ],
    [
        'id' => 'pasil',
        'name' => 'Barangay Pasil',
        'lat' => 10.2943,
        'lng' => 123.8939,
        'need' => 'Evacuation support',
        'needCategory' => 'Evacuation',
        'medicalUrgency' => 'high',
        'priority' => 4,
        'assignedOrganisations' => 2,
        'assessed' => true,
        'organisationsCovering' => 2,
        'lastUpdatedHours' => 2,
        'roadStatus' => 'closed',
        'roadWarning' => 'Main road closed due to flooding.',
        'security' => 'clear',
        'vehicleRequired' => 'boat',
        'communityReached' => false,
        'status' => 'critical',
    ],
];

$reports = [
    [
        'id' => 1,
        'source' => 'Mobile assessment',
        'organisation' => 'Ziva Team Alpha',
        'ownerType' => 'Ziva internal',
        'title' => 'Urgent medical cases',
        'location' => 'Barangay San Roque',
        'category' => 'Medical',
        'priority' => 'Critical',
        'verified' => 'Verified',
        'updated' => '3 hours ago',
        'submittedAt' => 'Today 06:42',
        'submittedBy' => 'Field Reporter A. Cruz',
        'populationAffected' => '640 people / 126 households',
        'casualties' => '8 serious injuries, 21 minor injuries, 1 pregnant patient requiring evacuation',
        'needs' => ['Trauma dressings', 'Oral rehydration salts', 'Ambulance referral', 'Temporary clinic table'],
        'stockStatus' => 'Team has 4 medical kits left and expects to run out within two hours.',
        'roadAccess' => 'Open to 4x4 vehicles. Debris on shoulder roads.',
        'security' => 'No active incident reported. Crowd control support requested near school entrance.',
        'assignedTo' => 'Unassigned - AI recommends Ziva Team Alpha plus Health Cluster support',
        'nextAction' => 'Approve medical route and send partner resource request for 12 medical kits.',
        'notes' => 'Patients are gathered at San Roque Elementary School. Local volunteers can assist with triage.',
        'attachments' => ['3 photos', 'GPS pin', 'Responder signature'],
        'history' => ['06:42 report submitted', '06:49 verified by operations desk', '07:05 included in AI route suggestion'],
    ],
    [
        'id' => 2,
        'source' => 'Partner update',
        'organisation' => 'Partner NGO: WaterAid Cebu',
        'ownerType' => 'External partner',
        'title' => 'Water supply interrupted',
        'location' => 'Barangay Mabini',
        'category' => 'Water',
        'priority' => 'High',
        'verified' => 'Verified',
        'updated' => '14 hours ago',
        'submittedAt' => 'Yesterday 18:20',
        'submittedBy' => 'WaterAid Cebu coordinator',
        'populationAffected' => '1,180 people / 244 households',
        'casualties' => 'No injury update in latest report',
        'needs' => ['Water purification packs', 'Water trucking', 'Jerry cans', 'Updated field check'],
        'stockStatus' => 'Partner reports stock below half-day coverage. Ziva warehouse has 240 packs available.',
        'roadAccess' => 'Partial road. Northern access blocked; coastal route usable for trucks.',
        'security' => 'Clear, but bridge condition needs confirmation before departure.',
        'assignedTo' => 'Partner NGO: WaterAid Cebu',
        'nextAction' => 'Request updated report and prepare 150 water purification packs.',
        'notes' => 'Last confirmed distribution was yesterday evening. Operators should confirm current queue length.',
        'attachments' => ['Partner spreadsheet row', 'Road note'],
        'history' => ['Yesterday 18:20 partner update received', 'Today 08:10 marked stale by AI planner'],
    ],
    [
        'id' => 3,
        'source' => 'Operator manual input',
        'organisation' => 'Ziva Operations Desk',
        'ownerType' => 'Ziva internal',
        'title' => 'No recent assessment',
        'location' => 'Barangay Esperanza',
        'category' => 'Assessment',
        'priority' => 'High',
        'verified' => 'Unverified',
        'updated' => 'Unknown',
        'submittedAt' => 'Today 07:30',
        'submittedBy' => 'Operations Manager',
        'populationAffected' => 'Unknown',
        'casualties' => 'Unknown',
        'needs' => ['Rapid assessment', 'Community contact confirmation', 'Road check'],
        'stockStatus' => 'No supplies assigned until assessment is complete.',
        'roadAccess' => 'Open road, bridge condition should be confirmed.',
        'security' => 'No security issue reported.',
        'assignedTo' => 'Unassigned - AI recommends assessment stop',
        'nextAction' => 'Send assessment team before committing relief stock.',
        'notes' => 'Community has not yet been reached by any listed organisation.',
        'attachments' => ['Operations note'],
        'history' => ['07:30 desk note created', '07:34 included in coverage gap review'],
    ],
    [
        'id' => 4,
        'source' => 'Cluster spreadsheet reference',
        'organisation' => 'Partner cluster: Health Cluster',
        'ownerType' => 'External partner',
        'title' => 'Medicine restock requested',
        'location' => 'Barangay Guadalupe',
        'category' => 'Medical',
        'priority' => 'Medium',
        'verified' => 'Verified',
        'updated' => '10 hours ago',
        'submittedAt' => 'Yesterday 22:05',
        'submittedBy' => 'Health Cluster duty officer',
        'populationAffected' => 'Clinic catchment: 900 people',
        'casualties' => 'Routine clinic demand, no mass casualty report',
        'needs' => ['Antibiotics', 'Paracetamol', 'Basic wound-care stock'],
        'stockStatus' => 'Health Cluster has 26 medical kits and Ziva has 18 kits in central stock.',
        'roadAccess' => 'Open, short van route from operations centre.',
        'security' => 'Clear.',
        'assignedTo' => 'Partner cluster: Health Cluster',
        'nextAction' => 'Do not prioritise above San Roque unless new medical urgency appears.',
        'notes' => 'Restock request is valid but lower urgency than active trauma reports.',
        'attachments' => ['Cluster spreadsheet reference'],
        'history' => ['Yesterday 22:05 reference imported', 'Today 08:00 checked against inventory'],
    ],
];

$organisations = [
    ['name' => 'Ziva Team Alpha', 'ownerType' => 'Ziva internal', 'type' => 'Field response team', 'activity' => 'Rapid assessment and medical first response', 'location' => 'Operations Centre', 'lat' => 10.3157, 'lng' => 123.8854, 'status' => 'Available', 'deployment' => 'Standby at Cebu Operations Centre', 'resources' => ['medical_kits' => 4, 'water_packs' => 0, 'food_packs' => 0, 'shelter_kits' => 0]],
    ['name' => 'Ziva Operations Desk', 'ownerType' => 'Ziva internal', 'type' => 'Coordination cell', 'activity' => 'Verification, routing, approvals, and partner requests', 'location' => 'Operations Centre', 'lat' => 10.3157, 'lng' => 123.8854, 'status' => 'Active', 'deployment' => 'Managing report verification and AI-supported dispatch approvals', 'resources' => ['medical_kits' => 18, 'water_packs' => 240, 'food_packs' => 420, 'shelter_kits' => 90]],
    ['name' => 'Partner NGO: WaterAid Cebu', 'ownerType' => 'External partner', 'type' => 'NGO', 'activity' => 'Water trucking and purification support', 'location' => 'Mabini', 'lat' => 10.3529, 'lng' => 123.8921, 'status' => 'Active', 'deployment' => 'One truck assigned to Mabini', 'resources' => ['medical_kits' => 0, 'water_packs' => 320, 'food_packs' => 0, 'shelter_kits' => 0]],
    ['name' => 'Partner cluster: Health Cluster', 'ownerType' => 'External partner', 'type' => 'Cluster partner', 'activity' => 'Clinic support and medicine restock', 'location' => 'Guadalupe', 'lat' => 10.3341, 'lng' => 123.8742, 'status' => 'Active', 'deployment' => 'Clinic support team in Guadalupe', 'resources' => ['medical_kits' => 26, 'water_packs' => 40, 'food_packs' => 0, 'shelter_kits' => 0]],
    ['name' => 'Partner NGO: Relief Kitchen', 'ownerType' => 'External partner', 'type' => 'NGO', 'activity' => 'Food distribution', 'location' => 'Carreta', 'lat' => 10.3149, 'lng' => 123.9104, 'status' => 'Available', 'deployment' => 'Mobile kitchen available for reassignment', 'resources' => ['medical_kits' => 0, 'water_packs' => 0, 'food_packs' => 850, 'shelter_kits' => 30]],
    ['name' => 'Partner NGO: ShelterLink Philippines', 'ownerType' => 'External partner', 'type' => 'NGO', 'activity' => 'Emergency shelter support', 'location' => 'Lahug', 'lat' => 10.3368, 'lng' => 123.8988, 'status' => 'Available', 'deployment' => 'Shelter team awaiting tasking', 'resources' => ['medical_kits' => 2, 'water_packs' => 80, 'food_packs' => 120, 'shelter_kits' => 180]],
];

$inventory = [
    ['key' => 'medical_vehicle', 'item' => '4x4 Medical Response Unit', 'available' => 1, 'deployed' => 0, 'notes' => 'Ready for field movement'],
    ['key' => 'utility_truck', 'item' => 'High-clearance utility truck', 'available' => 1, 'deployed' => 0, 'notes' => 'Use for partial roads'],
    ['key' => 'medical_kits', 'item' => 'Responder medical kits', 'available' => 18, 'deployed' => 4, 'notes' => 'Prioritise urgent care sites'],
    ['key' => 'water_packs', 'item' => 'Water purification packs', 'available' => 240, 'deployed' => 80, 'notes' => 'Suitable for Mabini route'],
    ['key' => 'food_packs', 'item' => 'Food packs', 'available' => 420, 'deployed' => 160, 'notes' => 'Ready for partner delivery'],
    ['key' => 'shelter_kits', 'item' => 'Shelter kits', 'available' => 90, 'deployed' => 35, 'notes' => 'Can support temporary shelter requests'],
];

$resourceRequests = [
    [
        'id' => 'REQ-1001',
        'location' => 'Barangay San Roque',
        'lat' => 10.3298,
        'lng' => 123.9144,
        'resourceKey' => 'medical_kits',
        'resourceLabel' => 'Responder medical kits',
        'quantity' => 12,
        'urgency' => 'Critical',
        'requestedBy' => 'Ziva Team Alpha',
        'reason' => 'Responder team reports medical kits will run out within two hours.',
        'status' => 'Pending operator review',
        'requestedAt' => 'Today 08:35',
    ],
    [
        'id' => 'REQ-1002',
        'location' => 'Barangay Mabini',
        'lat' => 10.3529,
        'lng' => 123.8921,
        'resourceKey' => 'water_packs',
        'resourceLabel' => 'Water purification packs',
        'quantity' => 150,
        'urgency' => 'High',
        'requestedBy' => 'Partner NGO: WaterAid Cebu',
        'reason' => 'Water distribution stock is below half-day coverage.',
        'status' => 'Pending operator review',
        'requestedAt' => 'Today 09:10',
    ],
];

$team = [
    'name' => 'Ziva Team Alpha',
    'currentLocation' => $operationsCentre['name'],
    'lat' => $operationsCentre['lat'],
    'lng' => $operationsCentre['lng'],
    'vehicles' => ['4x4', 'truck', 'van'],
];

function zivaDistanceKm($fromLat, $fromLng, $toLat, $toLng)
{
    $earthRadiusKm = 6371;
    $latDelta = deg2rad($toLat - $fromLat);
    $lngDelta = deg2rad($toLng - $fromLng);
    $a = sin($latDelta / 2) ** 2 + cos(deg2rad($fromLat)) * cos(deg2rad($toLat)) * sin($lngDelta / 2) ** 2;
    return $earthRadiusKm * (2 * atan2(sqrt($a), sqrt(1 - $a)));
}

function zivaScoreLocation($location, $distanceKm)
{
    $score = $location['priority'] * 100;
    $score += $location['medicalUrgency'] === 'critical' ? 350 : 0;
    $score += $location['medicalUrgency'] === 'high' ? 180 : 0;
    $score += $location['assignedOrganisations'] === 0 ? 160 : 0;
    $score += !$location['assessed'] ? 130 : 0;
    $score += $location['lastUpdatedHours'] >= 12 ? 90 : 0;
    $score += !$location['communityReached'] ? 80 : 0;
    $score -= $location['organisationsCovering'] >= 2 ? 120 : 0;
    $score -= $location['roadStatus'] === 'partial' ? 35 : 0;
    return $score - ($distanceKm * 8);
}

function zivaReason($location)
{
    $reasons = [];
    if ($location['medicalUrgency'] === 'critical') $reasons[] = 'critical medical need';
    if ($location['medicalUrgency'] === 'high') $reasons[] = 'high medical urgency';
    if ($location['assignedOrganisations'] === 0) $reasons[] = 'no organisation assigned';
    if (!$location['assessed']) $reasons[] = 'community has not yet been assessed';
    if ($location['lastUpdatedHours'] >= 12) $reasons[] = 'report not updated for ' . $location['lastUpdatedHours'] . ' hours';
    if (!$location['communityReached']) $reasons[] = 'community not yet reached';
    return ucfirst(implode(' and ', array_slice($reasons ?: ['nearest suitable unmet need'], 0, 3))) . '.';
}

function zivaBuildRoute($locations, $team, $maxStops = 3)
{
    $eligible = [];
    $excluded = [];

    foreach ($locations as $location) {
        if (in_array($location['roadStatus'], ['closed', 'unsafe'], true) || $location['security'] !== 'clear') {
            $location['excludedReason'] = 'Road is ' . $location['roadStatus'] . ' or security is not clear.';
            $excluded[] = $location;
            continue;
        }
        if (!in_array($location['vehicleRequired'], $team['vehicles'], true)) {
            $location['excludedReason'] = 'Required vehicle is not available.';
            $excluded[] = $location;
            continue;
        }
        $distance = zivaDistanceKm($team['lat'], $team['lng'], $location['lat'], $location['lng']);
        $location['score'] = zivaScoreLocation($location, $distance);
        $location['distanceFromTeamKm'] = round($distance, 1);
        $location['reason'] = zivaReason($location);
        $eligible[] = $location;
    }

    usort($eligible, fn($a, $b) => $b['score'] <=> $a['score'] ?: $a['distanceFromTeamKm'] <=> $b['distanceFromTeamKm']);
    $stops = array_slice($eligible, 0, $maxStops);
    $ordered = [];
    $lat = $team['lat'];
    $lng = $team['lng'];

    while ($stops) {
        usort($stops, function ($a, $b) use ($lat, $lng) {
            $da = zivaDistanceKm($lat, $lng, $a['lat'], $a['lng']);
            $db = zivaDistanceKm($lat, $lng, $b['lat'], $b['lng']);
            return abs($a['score'] - $b['score']) < 45 ? $da <=> $db : $b['score'] <=> $a['score'];
        });
        $next = array_shift($stops);
        $next['legDistanceKm'] = round(zivaDistanceKm($lat, $lng, $next['lat'], $next['lng']), 1);
        $ordered[] = $next;
        $lat = $next['lat'];
        $lng = $next['lng'];
    }

    $distance = array_sum(array_column($ordered, 'legDistanceKm'));
    $partialPenalty = count(array_filter($ordered, fn($stop) => $stop['roadStatus'] === 'partial')) * 15;
    $minutes = max((int) round(($distance / 24) * 60 + $partialPenalty), 20);

    return [
        'start' => $team['currentLocation'],
        'startLat' => $team['lat'],
        'startLng' => $team['lng'],
        'team' => $team,
        'stops' => $ordered,
        'estimatedDistanceKm' => round($distance, 1),
        'estimatedTravelMinutes' => $minutes,
        'excluded' => $excluded,
        'alternative' => array_slice($eligible, $maxStops, 2),
    ];
}

function zivaFormatMinutes($minutes)
{
    $hours = intdiv($minutes, 60);
    $remaining = $minutes % 60;
    return $hours ? $hours . ' hour' . ($hours > 1 ? 's' : '') . ' ' . $remaining . ' minutes' : $remaining . ' minutes';
}

function zivaInventoryAvailable($inventory, $needle)
{
    foreach ($inventory as $item) {
        if (stripos($item['item'], $needle) !== false && (int) $item['available'] > 0) {
            return $item;
        }
    }

    return null;
}

function zivaReportsForLocation($reports, $locationName)
{
    return array_values(array_filter($reports, function ($report) use ($locationName) {
        return stripos($locationName, $report['location']) !== false || stripos($report['location'], str_replace('Barangay ', '', $locationName)) !== false;
    }));
}

function zivaOrganisationNamesForLocation($organisations, $locationName)
{
    $matches = [];
    foreach ($organisations as $organisation) {
        if (stripos($locationName, $organisation['location']) !== false || stripos($organisation['location'], str_replace('Barangay ', '', $locationName)) !== false) {
            $matches[] = $organisation['name'];
        }
    }

    return $matches;
}

function zivaBuildRecommendations($locations, $reports, $organisations, $inventory, $route)
{
    $recommendations = [];
    $medicalKits = zivaInventoryAvailable($inventory, 'medical kits');
    $waterPacks = zivaInventoryAvailable($inventory, 'Water purification');
    $utilityTruck = zivaInventoryAvailable($inventory, 'utility truck');
    $medicalVehicle = zivaInventoryAvailable($inventory, 'Medical Response');

    foreach ($locations as $location) {
        $locationReports = zivaReportsForLocation($reports, $location['name']);
        $organisationNames = zivaOrganisationNamesForLocation($organisations, $location['name']);
        $dataUsed = [
            count($locationReports) . ' report' . (count($locationReports) === 1 ? '' : 's'),
            count($organisationNames) . ' organisation' . (count($organisationNames) === 1 ? '' : 's') . ' linked',
            ucfirst($location['roadStatus']) . ' road',
        ];

        if ($location['medicalUrgency'] === 'critical' && $location['assignedOrganisations'] === 0 && $location['roadStatus'] === 'open') {
            $recommendations[] = [
                'priority' => 'Critical',
                'location' => $location['name'],
                'action' => 'Deploy Team Alpha with medical kits',
                'reason' => 'Critical medical need, no organisation assigned, road is open, and the team has a suitable vehicle.',
                'dataUsed' => array_merge($dataUsed, [$medicalKits ? $medicalKits['available'] . ' medical kits available' : 'Medical kit stock needs confirmation', $medicalVehicle ? 'Medical response vehicle available' : 'Medical vehicle unavailable']),
                'confidence' => $medicalKits && $medicalVehicle ? 'High' : 'Medium',
            ];
        }

        if (!$location['assessed'] && $location['assignedOrganisations'] === 0 && $location['roadStatus'] === 'open') {
            $recommendations[] = [
                'priority' => 'High',
                'location' => $location['name'],
                'action' => 'Send assessment team before assigning supplies',
                'reason' => 'Community has not yet been assessed and no organisation is currently assigned.',
                'dataUsed' => array_merge($dataUsed, ['Coverage gap rule', 'Route suggestion includes this stop']),
                'confidence' => 'High',
            ];
        }

        if ($location['lastUpdatedHours'] >= 12) {
            $recommendations[] = [
                'priority' => 'Medium',
                'location' => $location['name'],
                'action' => 'Request updated report and prepare matching stock',
                'reason' => 'The latest information is stale and may no longer reflect current needs.',
                'dataUsed' => array_merge($dataUsed, [$location['lastUpdatedHours'] . ' hours since update', $waterPacks ? $waterPacks['available'] . ' water purification packs available' : 'Water stock needs confirmation']),
                'confidence' => $location['roadStatus'] === 'partial' ? 'Medium' : 'High',
            ];
        }

        if ($location['organisationsCovering'] >= 2) {
            $recommendations[] = [
                'priority' => 'Medium',
                'location' => $location['name'],
                'action' => 'Review possible duplicated coverage before dispatching another team',
                'reason' => 'Multiple organisations are already associated with this location.',
                'dataUsed' => array_merge($dataUsed, ['Duplication rule', implode(', ', $organisationNames ?: ['Organisation details not listed'])]),
                'confidence' => 'Medium',
            ];
        }

        if (in_array($location['roadStatus'], ['closed', 'unsafe'], true)) {
            $recommendations[] = [
                'priority' => 'Critical',
                'location' => $location['name'],
                'action' => 'Do not assign field route until access and security are cleared',
                'reason' => 'Road or security conditions block a normal deployment route.',
                'dataUsed' => array_merge($dataUsed, [$location['roadWarning'], $utilityTruck ? 'Utility truck available for partial roads only' : 'No high-clearance vehicle confirmed']),
                'confidence' => 'High',
            ];
        }
    }

    $recommendations[] = [
        'priority' => 'High',
        'location' => $route['stops'][0]['name'],
        'action' => 'Approve or adjust the suggested route after review',
        'reason' => 'The route engine selected the highest practical combination of medical urgency, coverage gap, access, vehicle fit, and distance.',
        'dataUsed' => [
            count($reports) . ' reports analysed',
            count($organisations) . ' organisation records analysed',
            count($inventory) . ' stock records analysed',
            zivaFormatMinutes($route['estimatedTravelMinutes']) . ' estimated route time',
        ],
        'confidence' => 'High',
    ];

    usort($recommendations, function ($a, $b) {
        $rank = ['Critical' => 3, 'High' => 2, 'Medium' => 1, 'Low' => 0];
        return ($rank[$b['priority']] ?? 0) <=> ($rank[$a['priority']] ?? 0);
    });

    return $recommendations;
}

$route = zivaBuildRoute($locations, $team);
$recommendations = zivaBuildRecommendations($locations, $reports, $organisations, $inventory, $route);
?>
