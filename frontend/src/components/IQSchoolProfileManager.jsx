import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import './IQSchoolProfileManager.css'

const emptyForm = {
  name: '',
  city: '',
  country: '',
  address: '',
  phone: '',
  email: '',
  website: '',
  description: '',
  logo_url: '',
  cover_url: '',
}

export default function IQSchoolProfileManager({ profile }) {
  const [schools, setSchools] = useState([])
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const loadSchools = useCallback(async () => {
    if (!profile?.id) {
      setLoading(false)
      return
    }

    setLoading(true)

    const { data: memberships, error: membershipError } = await supabase
      .from('school_memberships')
      .select('school_id')
      .eq('user_id', profile.id)
      .eq('role', 'admin')
      .eq('status', 'approved')

    if (membershipError) {
      setMessage('Impossible de charger tes établissements : ' + membershipError.message)
      setLoading(false)
      return
    }

    const ids = (memberships || []).map(item => item.school_id)

    if (!ids.length) {
      setSchools([])
      setSelected(null)
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('schools')
      .select('id,name,city,country,address,phone,email,website,description,logo_url,cover_url,school_type')
      .in('id', ids)
      .order('name')

    if (error) {
      setMessage('Impossible de charger les fiches : ' + error.message)
    } else {
      setSchools(data || [])
    }

    setLoading(false)
  }, [profile?.id])

  useEffect(() => {
    loadSchools()
  }, [loadSchools])

  function openEditor(school) {
    setSelected(school)
    setForm({
      ...emptyForm,
      ...school,
      address: school.address || '',
      phone: school.phone || '',
      email: school.email || '',
      website: school.website || '',
      description: school.description || '',
      logo_url: school.logo_url || '',
      cover_url: school.cover_url || '',
    })
    setMessage('')
  }

  function closeEditor() {
    setSelected(null)
    setMessage('')
  }

  async function uploadImage(event, field) {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file || !selected) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage('Format accepté : JPG, PNG ou WebP.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('Image trop volumineuse. Taille maximale : 5 Mo.')
      return
    }

    setSaving(true)
    setMessage('Téléversement de l’image...')

    const extension = file.type === 'image/png'
      ? 'png'
      : file.type === 'image/webp'
        ? 'webp'
        : 'jpg'

    const path = `${selected.id}/${field}-${crypto.randomUUID()}.${extension}`

    const { error } = await supabase.storage
      .from('school-assets')
      .upload(path, file, {
        contentType: file.type,
        upsert: false,
      })

    if (error) {
      setMessage('Téléversement impossible : ' + error.message)
    } else {
      const { data } = supabase.storage
        .from('school-assets')
        .getPublicUrl(path)

      setForm(current => ({ ...current, [field]: data.publicUrl }))
      setMessage('Image ajoutée. Enregistre la fiche pour confirmer.')
    }

    setSaving(false)
  }

  async function saveProfile(event) {
    event.preventDefault()
    if (!selected) return

    if (!form.name.trim() || !form.city.trim()) {
      setMessage('Le nom et la ville sont obligatoires.')
      return
    }

    setSaving(true)
    setMessage('Enregistrement du profil...')

    const updates = {
      name: form.name.trim(),
      city: form.city.trim(),
      country: form.country.trim(),
      address: form.address.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      website: form.website.trim(),
      description: form.description.trim(),
      logo_url: form.logo_url,
      cover_url: form.cover_url,
      updated_at: new Date().toISOString(),
    }

    const { data, error } = await supabase
      .from('schools')
      .update(updates)
      .eq('id', selected.id)
      .select('id,name,city,country,address,phone,email,website,description,logo_url,cover_url,school_type')
      .single()

    if (error) {
      setMessage('Enregistrement impossible : ' + error.message)
    } else {
      setSchools(current => current.map(item =>
        item.id === data.id ? data : item
      ))
      setSelected(data)
      setForm({ ...emptyForm, ...data })
      setMessage('Profil de l’établissement enregistré avec succès.')
    }

    setSaving(false)
  }

  return (
    <section className="iq-school-manager">
      <div className="iq-school-manager-heading">
        <div>
          <span className="iq-school-manager-eyebrow">ESPACE ADMINISTRATEUR</span>
          <h3>Gestion de mes établissements</h3>
          <p>Personnalise les informations et l’identité visuelle de tes établissements.</p>
        </div>
        <div className="iq-school-manager-icon">🏫</div>
      </div>

      {message && (
        <div className="iq-school-manager-message" role="status">
          {message}
        </div>
      )}

      {loading ? (
        <p>Chargement de tes établissements...</p>
      ) : schools.length === 0 ? (
        <div className="iq-school-manager-empty">
          Tu n’es administrateur d’aucun établissement pour le moment.
        </div>
      ) : (
        <div className="iq-school-manager-grid">
          {schools.map(school => (
            <article className="iq-school-manager-card" key={school.id}>
              <div className="iq-school-manager-cover">
                {school.cover_url && (
                  <img src={school.cover_url} alt="" />
                )}
              </div>
              <div className="iq-school-manager-card-body">
                {school.logo_url ? (
                  <img className="iq-school-manager-logo" src={school.logo_url} alt="Logo" />
                ) : (
                  <div className="iq-school-manager-logo-placeholder">🏫</div>
                )}
                <div className="iq-school-manager-card-info">
                  <strong>{school.name}</strong>
                  <span>{school.city}, {school.country}</span>
                </div>
                <button type="button" onClick={() => openEditor(school)}>
                  Gérer le profil
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {selected && (
        <div className="iq-school-manager-editor">
          <div className="iq-school-manager-editor-heading">
            <div>
              <span className="iq-school-manager-eyebrow">FICHE DE L’ÉTABLISSEMENT</span>
              <h4>Modifier le profil</h4>
            </div>
            <button type="button" className="iq-school-manager-close" onClick={closeEditor}>
              Fermer
            </button>
          </div>

          <form onSubmit={saveProfile}>
            <div className="iq-school-manager-images">
              <label>
                Image de couverture
                {form.cover_url && <img src={form.cover_url} alt="Aperçu de couverture" />}
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={event => uploadImage(event, 'cover_url')} disabled={saving} />
                <small>PNG, JPG ou WebP · 5 Mo maximum</small>
              </label>
              <label>
                Logo de l’établissement
                {form.logo_url && <img className="logo-preview" src={form.logo_url} alt="Aperçu du logo" />}
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={event => uploadImage(event, 'logo_url')} disabled={saving} />
                <small>PNG, JPG ou WebP · 5 Mo maximum</small>
              </label>
            </div>

            <div className="iq-school-manager-fields">
              <label>
                Nom de l’établissement *
                <input required maxLength={120} value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} />
              </label>
              <label>
                Ville *
                <input required maxLength={100} value={form.city} onChange={event => setForm({ ...form, city: event.target.value })} />
              </label>
              <label>
                Pays
                <input maxLength={100} value={form.country} onChange={event => setForm({ ...form, country: event.target.value })} />
              </label>
              <label>
                Adresse
                <input maxLength={250} value={form.address} onChange={event => setForm({ ...form, address: event.target.value })} />
              </label>
              <label>
                Téléphone
                <input type="tel" maxLength={40} value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} />
              </label>
              <label>
                Adresse e-mail
                <input type="email" maxLength={150} value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} />
              </label>
              <label className="full">
                Site web
                <input type="url" maxLength={250} placeholder="https://..." value={form.website} onChange={event => setForm({ ...form, website: event.target.value })} />
              </label>
              <label className="full">
                Présentation
                <textarea rows={5} maxLength={2000} value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} />
              </label>
            </div>

            <div className="iq-school-manager-actions">
              <button type="button" className="secondary" onClick={closeEditor} disabled={saving}>Annuler</button>
              <button type="submit" disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer le profil'}</button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}
