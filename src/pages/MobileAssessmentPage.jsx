import { ArrowLeft, ArrowRight, Camera, Mic, Save, Send } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const needCategories = [
  'Shelter',
  'Food and nutrition',
  'Water and sanitation',
  'Health',
  'Non-food items',
  'Psychosocial support',
  'Family reunification',
  'Tools and equipment',
]

const initialForm = {
  reportDate: new Date().toISOString().slice(0, 10),
  completedBy: '',
  organisationId: '',
  country: 'Philippines',
  disasterType: 'Typhoon',
  incidentDate: '',
  region: 'Central Visayas',
  district: 'Cebu City',
  subdistrict: '',
  locationId: '',
  locationName: '',
  latitude: '',
  longitude: '',
  totalPopulation: '',
  numberAffected: '',
  dead: '',
  injured: '',
  missing: '',
  displaced: '',
  populationSource: '',
  affectedPopulationLocation: '',
  accessible: 'Yes',
  populationMoving: 'No',
  movementDestination: '',
  roadStatus: 'Open',
  roadAccess: '',
  securityConcerns: '',
  accessSource: '',
  category: 'Medical',
  priority: 'High',
  stockStatus: '',
  organisationsAssigned: '',
  submissionNotes: '',
  sourceReferences: '',
  resourceRequestNeeded: 'no',
  requestedResourceKey: 'medical_kits',
  requestedQuantity: '',
  resourceUrgency: 'High',
  resourceRequestReason: '',
}

function createNeeds() {
  return needCategories.map((category) => ({
    category,
    severity: 'Low',
    description: '',
    people: '',
    verified: '',
    source: '',
  }))
}

export default function MobileAssessmentPage() {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { organisations, locations, submitReport } = useData()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(() => ({
    ...initialForm,
    completedBy: profile?.full_name || '',
    organisationId: profile?.organisation_id || '',
    immediateNeeds: createNeeds(),
  }))
  const [files, setFiles] = useState([])
  const [status, setStatus] = useState('')
  const progress = `${Math.round((step / 7) * 100)}%`
  const percentageAffected = useMemo(() => {
    const total = Number(form.totalPopulation)
    const affected = Number(form.numberAffected)
    if (!total || !affected) return ''
    return `${Math.round((affected / total) * 100)}%`
  }, [form.totalPopulation, form.numberAffected])

  function setField(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
  }

  function updateNeed(index, field, value) {
    setForm((current) => ({
      ...current,
      immediateNeeds: current.immediateNeeds.map((need, needIndex) =>
        needIndex === index ? { ...need, [field]: value } : need,
      ),
    }))
  }

  function chooseLocation(locationId) {
    const location = locations.find((item) => item.id === locationId)
    setForm((current) => ({
      ...current,
      locationId,
      locationName: location?.name || current.locationName,
      latitude: location?.latitude || current.latitude,
      longitude: location?.longitude || current.longitude,
      roadStatus: location ? `${location.road_status[0].toUpperCase()}${location.road_status.slice(1)}` : current.roadStatus,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.completedBy || !form.organisationId || !form.locationName) {
      setStatus('Complete report details before submitting.')
      setStep(1)
      return
    }
    if (
      form.resourceRequestNeeded === 'yes' &&
      (!form.requestedQuantity || !form.resourceRequestReason)
    ) {
      setStatus('Complete the resource request quantity and reason before submitting.')
      setStep(7)
      return
    }
    await submitReport(
      {
        ...form,
        requestedResourceLabel:
          {
            medical_kits: 'Responder medical kits',
            water_packs: 'Water purification packs',
            food_packs: 'Food packs',
            shelter_kits: 'Shelter kits',
          }[form.requestedResourceKey] || form.requestedResourceKey,
        vulnerableGroups: {
          women: form.women,
          children: form.children,
          seniors: form.seniors,
          peopleWithDisabilities: form.peopleWithDisabilities,
          pregnantLactating: form.pregnantLactating,
          otherGroups: form.otherGroups,
          accessBarriers: form.accessBarriers,
          resourceAccessControl: form.resourceAccessControl,
          notes: form.vulnerableNotes,
        },
        responseActions: {
          authorityResponse: form.authorityResponse,
          hostNationalSocietyResponse: form.hostNationalSocietyResponse,
          participatingNationalSocieties: form.participatingNationalSocieties,
          federationIcrcResponse: form.federationIcrcResponse,
          ngoResponse: form.ngoResponse,
          donorResponse: form.donorResponse,
          coordinationBody: form.coordinationBody,
          actionsCompleted: form.actionsCompleted,
          actionsPlanned: form.actionsPlanned,
        },
      },
      files,
    )
    navigate('/reports')
  }

  function saveDraft() {
    localStorage.setItem('ziva-mobile-assessment-draft', JSON.stringify(form))
    setStatus('Draft saved on this device.')
  }

  return (
    <section className="page mobile-form-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Responder mobile app</p>
          <h1>Emergency assessment</h1>
        </div>
        <Link className="button-link" to="/responder">
          <ArrowLeft size={18} />
          Back
        </Link>
      </div>

      <form className="panel assessment-form" onSubmit={handleSubmit}>
        <div className="step-indicator">
          <span>Step {step} of 7</span>
          <div><i style={{ width: progress }} /></div>
        </div>

        {step === 1 && (
          <fieldset className="form-section">
            <legend>Report details</legend>
            <label>Report date <input type="date" required value={form.reportDate} onChange={(e) => setField('reportDate', e.target.value)} /></label>
            <label>Completed by <input required value={form.completedBy} onChange={(e) => setField('completedBy', e.target.value)} /></label>
            <label>Organisation
              <select required value={form.organisationId} onChange={(e) => setField('organisationId', e.target.value)}>
                <option value="">Select organisation</option>
                {organisations.map((organisation) => <option key={organisation.id} value={organisation.id}>{organisation.name}</option>)}
              </select>
            </label>
            <label>Country <input required value={form.country} onChange={(e) => setField('country', e.target.value)} /></label>
            <label>Disaster type <input value={form.disasterType} onChange={(e) => setField('disasterType', e.target.value)} /></label>
            <label>Incident date <input type="date" value={form.incidentDate} onChange={(e) => setField('incidentDate', e.target.value)} /></label>
            <div className="form-row">
              <label>Region <input value={form.region} onChange={(e) => setField('region', e.target.value)} /></label>
              <label>District <input value={form.district} onChange={(e) => setField('district', e.target.value)} /></label>
            </div>
            <label>Known location
              <select value={form.locationId} onChange={(e) => chooseLocation(e.target.value)}>
                <option value="">New or unlisted location</option>
                {locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}
              </select>
            </label>
            <label>Location name <input required value={form.locationName} onChange={(e) => setField('locationName', e.target.value)} /></label>
            <div className="form-row">
              <label>Latitude <input inputMode="decimal" value={form.latitude} onChange={(e) => setField('latitude', e.target.value)} /></label>
              <label>Longitude <input inputMode="decimal" value={form.longitude} onChange={(e) => setField('longitude', e.target.value)} /></label>
            </div>
          </fieldset>
        )}

        {step === 2 && (
          <fieldset className="form-section">
            <legend>Population impact</legend>
            <div className="form-row">
              <label>Total population <input inputMode="numeric" value={form.totalPopulation} onChange={(e) => setField('totalPopulation', e.target.value)} /></label>
              <label>Number affected <input inputMode="numeric" value={form.numberAffected} onChange={(e) => setField('numberAffected', e.target.value)} /></label>
            </div>
            <div className="form-row">
              <label>Dead <input inputMode="numeric" value={form.dead} onChange={(e) => setField('dead', e.target.value)} /></label>
              <label>Injured <input inputMode="numeric" value={form.injured} onChange={(e) => setField('injured', e.target.value)} /></label>
              <label>Missing <input inputMode="numeric" value={form.missing} onChange={(e) => setField('missing', e.target.value)} /></label>
              <label>Displaced <input inputMode="numeric" value={form.displaced} onChange={(e) => setField('displaced', e.target.value)} /></label>
            </div>
            <label>Source of figures <input value={form.populationSource} onChange={(e) => setField('populationSource', e.target.value)} /></label>
            <label>Percentage affected <input readOnly value={percentageAffected} /></label>
          </fieldset>
        )}

        {step === 3 && (
          <fieldset className="form-section">
            <legend>Location and access</legend>
            <label>Current location of affected population <input value={form.affectedPopulationLocation} onChange={(e) => setField('affectedPopulationLocation', e.target.value)} /></label>
            <div className="form-row">
              <label>Accessible <select value={form.accessible} onChange={(e) => setField('accessible', e.target.value)}><option>Yes</option><option>Partial</option><option>No</option></select></label>
              <label>Population moving <select value={form.populationMoving} onChange={(e) => setField('populationMoving', e.target.value)}><option>No</option><option>Yes</option></select></label>
            </div>
            <label>Destination <input value={form.movementDestination} onChange={(e) => setField('movementDestination', e.target.value)} /></label>
            <label>Road status <select value={form.roadStatus} onChange={(e) => setField('roadStatus', e.target.value)}><option>Open</option><option>Partial</option><option>Closed</option><option>Unsafe</option></select></label>
            <label>Road access <textarea value={form.roadAccess} onChange={(e) => setField('roadAccess', e.target.value)} /></label>
            <label>Security concerns <textarea value={form.securityConcerns} onChange={(e) => setField('securityConcerns', e.target.value)} /></label>
            <label>Source <input value={form.accessSource} onChange={(e) => setField('accessSource', e.target.value)} /></label>
          </fieldset>
        )}

        {step === 4 && (
          <fieldset className="form-section">
            <legend>Immediate needs</legend>
            <div className="needs-editor">
              {form.immediateNeeds.map((need, index) => (
                <article className="need-editor-row" key={need.category}>
                  <h3>{need.category}</h3>
                  <label>Severity <select value={need.severity} onChange={(e) => updateNeed(index, 'severity', e.target.value)}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></label>
                  <label>Description <input value={need.description} onChange={(e) => updateNeed(index, 'description', e.target.value)} /></label>
                  <label>People affected <input inputMode="numeric" value={need.people} onChange={(e) => updateNeed(index, 'people', e.target.value)} /></label>
                  <label>Source <input value={need.source} onChange={(e) => updateNeed(index, 'source', e.target.value)} /></label>
                </article>
              ))}
            </div>
          </fieldset>
        )}

        {step === 5 && (
          <fieldset className="form-section">
            <legend>Vulnerable groups</legend>
            <div className="form-row">
              <label>Women <input inputMode="numeric" value={form.women || ''} onChange={(e) => setField('women', e.target.value)} /></label>
              <label>Children <input inputMode="numeric" value={form.children || ''} onChange={(e) => setField('children', e.target.value)} /></label>
              <label>Seniors <input inputMode="numeric" value={form.seniors || ''} onChange={(e) => setField('seniors', e.target.value)} /></label>
            </div>
            <label>People with disabilities <input inputMode="numeric" value={form.peopleWithDisabilities || ''} onChange={(e) => setField('peopleWithDisabilities', e.target.value)} /></label>
            <label>Pregnant or lactating women <input inputMode="numeric" value={form.pregnantLactating || ''} onChange={(e) => setField('pregnantLactating', e.target.value)} /></label>
            <label>Other groups <input value={form.otherGroups || ''} onChange={(e) => setField('otherGroups', e.target.value)} /></label>
            <label>Access barriers <textarea value={form.accessBarriers || ''} onChange={(e) => setField('accessBarriers', e.target.value)} /></label>
            <label>Who controls access to resources <input value={form.resourceAccessControl || ''} onChange={(e) => setField('resourceAccessControl', e.target.value)} /></label>
          </fieldset>
        )}

        {step === 6 && (
          <fieldset className="form-section">
            <legend>Response actions</legend>
            <label>National or local authority response <textarea value={form.authorityResponse || ''} onChange={(e) => setField('authorityResponse', e.target.value)} /></label>
            <label>Host National Society response <textarea value={form.hostNationalSocietyResponse || ''} onChange={(e) => setField('hostNationalSocietyResponse', e.target.value)} /></label>
            <label>Participating National Societies <textarea value={form.participatingNationalSocieties || ''} onChange={(e) => setField('participatingNationalSocieties', e.target.value)} /></label>
            <label>Federation or ICRC response <textarea value={form.federationIcrcResponse || ''} onChange={(e) => setField('federationIcrcResponse', e.target.value)} /></label>
            <label>Local or international NGO response <textarea value={form.ngoResponse || ''} onChange={(e) => setField('ngoResponse', e.target.value)} /></label>
            <label>Donor response <textarea value={form.donorResponse || ''} onChange={(e) => setField('donorResponse', e.target.value)} /></label>
            <label>Coordination body <input value={form.coordinationBody || ''} onChange={(e) => setField('coordinationBody', e.target.value)} /></label>
            <label>Organisations currently assigned <textarea value={form.organisationsAssigned} onChange={(e) => setField('organisationsAssigned', e.target.value)} /></label>
            <label>Actions completed <textarea value={form.actionsCompleted || ''} onChange={(e) => setField('actionsCompleted', e.target.value)} /></label>
            <label>Actions planned <textarea value={form.actionsPlanned || ''} onChange={(e) => setField('actionsPlanned', e.target.value)} /></label>
          </fieldset>
        )}

        {step === 7 && (
          <fieldset className="form-section">
            <legend>Evidence and submission</legend>
            <div className="resource-request-block">
              <label>Are field resources running low?
                <select value={form.resourceRequestNeeded} onChange={(e) => setField('resourceRequestNeeded', e.target.value)}>
                  <option value="no">No</option>
                  <option value="yes">Yes, request more resources</option>
                </select>
              </label>
              <label>Resource needed
                <select value={form.requestedResourceKey} onChange={(e) => setField('requestedResourceKey', e.target.value)}>
                  <option value="medical_kits">Responder medical kits</option>
                  <option value="water_packs">Water purification packs</option>
                  <option value="food_packs">Food packs</option>
                  <option value="shelter_kits">Shelter kits</option>
                </select>
              </label>
              <div className="form-row">
                <label>Quantity requested <input inputMode="numeric" value={form.requestedQuantity} onChange={(e) => setField('requestedQuantity', e.target.value)} /></label>
                <label>Request urgency <select value={form.resourceUrgency} onChange={(e) => setField('resourceUrgency', e.target.value)}><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select></label>
              </div>
              <label>Reason for request <textarea value={form.resourceRequestReason} onChange={(e) => setField('resourceRequestReason', e.target.value)} /></label>
            </div>
            <label>Photos or documents <input type="file" multiple accept="image/*,.pdf" onChange={(e) => setFiles([...e.target.files])} /></label>
            <div className="evidence-shortcuts" aria-label="Evidence capture shortcuts">
              <button type="button" onClick={() => setStatus('Camera capture shortcut ready for the deployed phone app.')}>
                <Camera size={18} />
                Camera
              </button>
              <button type="button" onClick={() => setStatus('Voice note shortcut ready for the deployed phone app.')}>
                <Mic size={18} />
                Voice note
              </button>
            </div>
            <label>Stock status <textarea value={form.stockStatus} onChange={(e) => setField('stockStatus', e.target.value)} /></label>
            <label>Notes <textarea value={form.submissionNotes} onChange={(e) => setField('submissionNotes', e.target.value)} /></label>
            <label>Source references <textarea value={form.sourceReferences} onChange={(e) => setField('sourceReferences', e.target.value)} /></label>
            <label className="checkbox-row"><input type="checkbox" required /> Confirm assessment accuracy for manager review</label>
          </fieldset>
        )}

        <div className="wizard-actions">
          <button type="button" onClick={() => setStep((current) => Math.max(1, current - 1))} disabled={step === 1}>
            <ArrowLeft size={18} />
            Back
          </button>
          {step < 7 ? (
            <button type="button" className="primary" onClick={() => setStep((current) => Math.min(7, current + 1))}>
              Next
              <ArrowRight size={18} />
            </button>
          ) : (
            <button type="submit" className="success">
              <Send size={18} />
              Submit Assessment
            </button>
          )}
          <button type="button" onClick={saveDraft}>
            <Save size={18} />
            Save Draft
          </button>
        </div>
        {status && <p className="success-note">{status}</p>}
      </form>
    </section>
  )
}
