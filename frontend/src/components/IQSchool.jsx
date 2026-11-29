import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import './IQSchool.css'
import IQSchoolProfileManager from './IQSchoolProfileManager'
import IQSchoolMembersManager from './IQSchoolMembersManager'
import IQSchoolClassesManager from './IQSchoolClassesManager'
import IQSchoolTimetable from './IQSchoolTimetable'
import IQSchoolAttendance from './IQSchoolAttendance'

export default function IQSchool({ profile }) {
  const [schools, setSchools] = useState([])
  const [memberships, setMemberships] = useState([])
  const [requests, setRequests] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [requestedRole, setRequestedRole] = useState('student')
  const [form, setForm] = useState({
    name: '',
    city: '',
    country: 'Guinée',
    school_type: 'school',
    description: '',
  })

  const loadData = useCallback(async () => {
    if (!profile?.id) {
      setLoading(false)
      return
    }

    setLoading(true)

    const [schoolResult, membershipResult, requestResult] = await Promise.all([
      supabase
        .from('schools')
        .select('id,name,city,country,school_type,description,created_at')
        .eq('is_public', true)
        .order('name'),
      supabase
        .from('school_memberships')
        .select('id,school_id,role,status,schools(name,city,country)')
        .eq('user_id', profile.id),
      supabase
        .from('school_memberships')
        .select('id,school_id,user_id,role,status,schools(name)')
        .eq('status', 'pending'),
    ])

    if (schoolResult.error) {
      setMessage('Impossible de charger les établissements. Vérifie que la migration SQL a été appliquée.')
    } else {
      setSchools(schoolResult.data || [])
    }

    setMemberships(membershipResult.data || [])
    setRequests(requestResult.data || [])
    setLoading(false)
  }, [profile?.id])

  useEffect(() => {
    loadData()
  }, [loadData])

  const membershipFor = (schoolId) =>
    memberships.find((item) => item.school_id === schoolId)

  async function createSchool(event) {
    event.preventDefault()
    if (!form.name.trim() || !form.city.trim()) {
      setMessage('Indique au minimum le nom et la ville de l’établissement.')
      return
    }

    setSaving(true)
    setMessage('Création de la fiche établissement...')

    const { error } = await supabase.rpc('iq_school_create', {
      p_name: form.name.trim(),
      p_city: form.city.trim(),
      p_country: form.country.trim() || 'Guinée',
      p_school_type: form.school_type,
      p_description: form.description.trim(),
    })

    if (error) {
      setMessage('Création impossible : ' + error.message)
    } else {
      setMessage('Établissement créé. Tu en es maintenant administrateur.')
      setForm({
        name: '',
        city: '',
        country: 'Guinée',
        school_type: 'school',
        description: '',
      })
      await loadData()
    }

    setSaving(false)
  }

  async function joinSchool(schoolId) {
    setSaving(true)
    setMessage('Envoi de ta demande...')

    const { error } = await supabase.rpc('iq_school_request_membership', {
      p_school_id: schoolId,
      p_role: requestedRole,
    })

    setMessage(error
      ? 'Demande impossible : ' + error.message
      : 'Ta demande a été envoyée. Elle attend la validation de l’établissement.')

    await loadData()
    setSaving(false)
  }

  async function reviewRequest(membershipId, approved) {
    setSaving(true)

    const { error } = await supabase.rpc('iq_school_review_membership', {
      p_membership_id: membershipId,
      p_approved: approved,
    })

    setMessage(error
      ? 'Action impossible : ' + error.message
      : approved ? 'Demande acceptée.' : 'Demande refusée.')

    await loadData()
    setSaving(false)
  }

  const normalizedSearch = search.trim().toLocaleLowerCase()
  const filteredSchools = schools.filter((school) =>
    [school.name, school.city, school.country, school.description]
      .filter(Boolean)
      .some((value) => value.toLocaleLowerCase().includes(normalizedSearch))
  )

  const adminSchoolIds = memberships
    .filter((item) => item.role === 'admin' && item.status === 'approved')
    .map((item) => item.school_id)

  const visibleRequests = requests.filter((item) =>
    adminSchoolIds.includes(item.school_id)
  )

  return (
    <section className="iq-school">
      <header className="iq-school-hero">
        <div>
          <span className="iq-school-tag">IQ ÉDUCATION · IQ SCHOOL</span>
          <h2>Les établissements réunis dans un seul espace</h2>
          <p>
            Découvre les écoles, collèges, lycées et universités.
            Rejoins une communauté ou crée la fiche de ton établissement.
          </p>
        </div>
        <div className="iq-school-hero-icon" aria-hidden="true">🏫</div>
      </header>

      {message && (
        <div className="iq-school-message" role="status">
          {message}
        </div>
      )}

      <div className="iq-school-stats">
        <article>
          <strong>{schools.length}</strong>
          <span>Établissements</span>
        </article>
        <article>
          <strong>{memberships.filter((item) => item.status === 'approved').length}</strong>
          <span>Mes adhésions</span>
        </article>
        <article>
          <strong>{memberships.filter((item) => item.status === 'pending').length}</strong>
          <span>Mes demandes en attente</span>
        </article>
      </div>

      <div className="iq-school-layout">
        <div className="iq-school-main">
          <div className="iq-school-section-heading">
            <div>
              <span className="iq-school-eyebrow">ANNUAIRE</span>
              <h3>Découvrir les établissements</h3>
            </div>
          </div>

          <input
            className="iq-school-search"
            type="search"
            placeholder="Rechercher par nom, ville ou pays..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <div className="iq-school-role-select">
            <label htmlFor="iq-school-role">Je souhaite rejoindre comme :</label>
            <select
              id="iq-school-role"
              value={requestedRole}
              onChange={(event) => setRequestedRole(event.target.value)}
            >
              <option value="student">Élève / étudiant</option>
              <option value="teacher">Enseignant</option>
            </select>
          </div>

          {loading ? (
            <p className="iq-school-empty">Chargement des établissements...</p>
          ) : filteredSchools.length === 0 ? (
            <div className="iq-school-empty">
              <span>🏫</span>
              <strong>Aucun établissement trouvé</strong>
              <p>Tu peux créer sa fiche dans le formulaire prévu à cet effet.</p>
            </div>
          ) : (
            <div className="iq-school-list">
              {filteredSchools.map((school) => {
                const membership = membershipFor(school.id)
                return (
                  <article className="iq-school-card" key={school.id}>
                    <div className="iq-school-card-icon">🏛️</div>
                    <div className="iq-school-card-content">
                      <h4>{school.name}</h4>
                      <p>{school.city}, {school.country}</p>
                      <span className="iq-school-type">
                        {school.school_type === 'university'
                          ? 'Université'
                          : school.school_type === 'college'
                            ? 'Collège'
                            : school.school_type === 'high_school'
                              ? 'Lycée'
                              : 'École'}
                      </span>
                      {school.description && <p className="iq-school-description">{school.description}</p>}
                    </div>
                    <div className="iq-school-card-action">
                      {membership?.status === 'approved' ? (
                        <span className="iq-school-status approved">
                          {membership.role === 'admin' ? 'Administrateur' : 'Membre'}
                        </span>
                      ) : membership?.status === 'pending' ? (
                        <span className="iq-school-status pending">En attente</span>
                      ) : membership?.status === 'rejected' ? (
                        <button type="button" disabled={saving} onClick={() => joinSchool(school.id)}>
                          Réessayer
                        </button>
                      ) : (
                        <button type="button" disabled={saving} onClick={() => joinSchool(school.id)}>
                          Demander à rejoindre
                        </button>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>

        <aside className="iq-school-sidebar">
          <div className="iq-school-create">
            <span className="iq-school-eyebrow">ESPACE ÉTABLISSEMENT</span>
            <h3>Créer une fiche officielle</h3>
            <p>
              Tu représentes un établissement ? Crée sa fiche et deviens
              son premier administrateur.
            </p>

            <form onSubmit={createSchool}>
              <label htmlFor="iq-school-name">Nom de l’établissement</label>
              <input
                id="iq-school-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Ex. Lycée..."
                maxLength={120}
                required
              />

              <label htmlFor="iq-school-city">Ville</label>
              <input
                id="iq-school-city"
                value={form.city}
                onChange={(event) => setForm({ ...form, city: event.target.value })}
                placeholder="Ex. Conakry"
                maxLength={100}
                required
              />

              <label htmlFor="iq-school-country">Pays</label>
              <input
                id="iq-school-country"
                value={form.country}
                onChange={(event) => setForm({ ...form, country: event.target.value })}
                maxLength={100}
              />

              <label htmlFor="iq-school-type">Type d’établissement</label>
              <select
                id="iq-school-type"
                value={form.school_type}
                onChange={(event) => setForm({ ...form, school_type: event.target.value })}
              >
                <option value="school">École</option>
                <option value="college">Collège</option>
                <option value="high_school">Lycée</option>
                <option value="university">Université</option>
              </select>

              <label htmlFor="iq-school-description">Présentation</label>
              <textarea
                id="iq-school-description"
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                placeholder="Présente brièvement cet établissement..."
                maxLength={1000}
                rows={4}
              />

              <button className="iq-school-primary" type="submit" disabled={saving}>
                {saving ? 'Traitement...' : 'Créer mon établissement'}
              </button>
            </form>
          </div>
        </aside>
      </div>

      {visibleRequests.length > 0 && (
        <section className="iq-school-admin">
          <span className="iq-school-eyebrow">ADMINISTRATION</span>
          <h3>Demandes d’adhésion à examiner</h3>
          {visibleRequests.map((request) => (
            <article className="iq-school-request" key={request.id}>
              <div>
                <strong>{request.schools?.name || 'Établissement'}</strong>
                <p>
                  Compte : {request.user_id.slice(0, 8)}… ·
                  {request.role === 'teacher' ? ' Enseignant' : ' Élève / étudiant'}
                </p>
              </div>
              <div className="iq-school-request-actions">
                <button type="button" disabled={saving} onClick={() => reviewRequest(request.id, true)}>
                  Accepter
                </button>
                <button type="button" className="reject" disabled={saving} onClick={() => reviewRequest(request.id, false)}>
                  Refuser
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

            <IQSchoolProfileManager profile={profile} />

      <IQSchoolMembersManager profile={profile} />

      <IQSchoolClassesManager profile={profile} />

      <IQSchoolTimetable profile={profile} />

      <IQSchoolAttendance profile={profile} />

      <p className="iq-school-footnote">
        Les demandes d’adhésion sont soumises à validation. Seuls les administrateurs
        autorisés peuvent gérer les membres de leur établissement.
      </p>
    </section>
  )
}



