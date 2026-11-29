import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const TYPES_AUTORISES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
]

const TAILLE_MAX = 10 * 1024 * 1024

function libelleStatut(status) {
  if (status === 'approved') return 'Diplôme vérifié'
  if (status === 'rejected') return 'Demande refusée'
  return 'En attente de vérification'
}

export default function TeacherDiplomaVerification() {
  const [userId, setUserId] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [reviewingId, setReviewingId] = useState(null)
  const [openingId, setOpeningId] = useState(null)
  const [message, setMessage] = useState('')

  async function chargerDemandes() {
    setLoading(true)
    setMessage('')

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser()

      if (authError) throw authError
      if (!authData.user) throw new Error('Connexion obligatoire.')

      const id = authData.user.id
      setUserId(id)

      const { data: adminRow, error: adminError } = await supabase
        .from('iq_admins')
        .select('user_id')
        .eq('user_id', id)
        .maybeSingle()

      if (adminError) throw adminError

      const admin = Boolean(adminRow)
      setIsAdmin(admin)

      let query = supabase
        .from('teacher_diploma_requests')
        .select('*')
        .order('created_at', { ascending: false })

      if (!admin) {
        query = query.eq('teacher_id', id)
      }

      const { data, error } = await query

      if (error) throw error

      setRequests(data || [])
    } catch (error) {
      setMessage('Erreur de chargement : ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    chargerDemandes()
  }, [])

  async function televerserDiplome(event) {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) return

    if (!TYPES_AUTORISES.includes(file.type)) {
      setMessage('Choisis un fichier PDF, JPG ou PNG.')
      return
    }

    if (file.size <= 0 || file.size > TAILLE_MAX) {
      setMessage('Le fichier doit peser au maximum 10 Mo.')
      return
    }

    setUploading(true)
    setMessage('Envoi privé du diplôme en cours...')

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser()

      if (authError) throw authError
      if (!authData.user) throw new Error('Connexion obligatoire.')

      const extension = file.type === 'application/pdf'
        ? 'pdf'
        : file.type === 'image/jpeg'
          ? 'jpg'
          : 'png'

      const filePath = authData.user.id + '/' +
        crypto.randomUUID() + '.' + extension

      const { error: uploadError } = await supabase.storage
        .from('teacher-diplomas')
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false,
        })

      if (uploadError) throw uploadError

      const { error: insertError } = await supabase
        .from('teacher_diploma_requests')
        .insert({
          teacher_id: authData.user.id,
          file_path: filePath,
          original_file_name: file.name,
          mime_type: file.type,
          file_size: file.size,
          status: 'pending',
        })

      if (insertError) {
        throw new Error(
          'Le fichier a été téléversé, mais la demande n’a pas pu être enregistrée : ' +
          insertError.message
        )
      }

      setMessage('Diplôme envoyé. Il est maintenant en attente de vérification.')
      await chargerDemandes()
    } catch (error) {
      setMessage('Erreur d’envoi : ' + error.message)
    } finally {
      setUploading(false)
    }
  }

  async function ouvrirDiplome(request) {
    setOpeningId(request.id)
    setMessage('')

    try {
      const { data, error } = await supabase.storage
        .from('teacher-diplomas')
        .createSignedUrl(request.file_path, 60)

      if (error) throw error
      if (!data?.signedUrl) {
        throw new Error('Lien temporaire indisponible.')
      }

      window.open(data.signedUrl, '_blank', 'noopener,noreferrer')
    } catch (error) {
      setMessage('Impossible d’ouvrir le diplôme : ' + error.message)
    } finally {
      setOpeningId(null)
    }
  }

  async function examinerDemande(request, decision) {
    if (!isAdmin || !userId) {
      setMessage('Action réservée à l’administrateur.')
      return
    }

    if (!['approved', 'rejected'].includes(decision)) return

    const confirmation = decision === 'approved'
      ? 'Confirmer la validation de ce diplôme ?'
      : 'Confirmer le refus de cette demande ?'

    if (!window.confirm(confirmation)) return

    setReviewingId(request.id)
    setMessage('Enregistrement de la décision...')

    try {
      const { error } = await supabase
        .from('teacher_diploma_requests')
        .update({
          status: decision,
          admin_note: decision === 'approved'
            ? 'Diplôme vérifié et approuvé.'
            : 'Diplôme non approuvé. Une nouvelle demande peut être déposée.',
          reviewed_by: userId,
          reviewed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', request.id)

      if (error) throw error

      setMessage(
        decision === 'approved'
          ? 'Diplôme approuvé.'
          : 'Demande refusée.'
      )

      await chargerDemandes()
    } catch (error) {
      setMessage('Erreur de décision : ' + error.message)
    } finally {
      setReviewingId(null)
    }
  }

  const mesDemandes = isAdmin
    ? requests.filter(item => item.teacher_id === userId)
    : requests

  return (
    <section className="dashboard-card" style={{ marginBottom: 24 }}>
      <h2>Vérification des diplômes</h2>

      <p>
        Dépose un justificatif de qualification pour faire vérifier
        ton profil enseignant. Les documents restent privés.
      </p>

      <label htmlFor="teacher-diploma-file">
        Diplôme ou justificatif (PDF, JPG ou PNG)
      </label>

      <input
        id="teacher-diploma-file"
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
        onChange={televerserDiplome}
        disabled={uploading}
      />

      <small>
        Taille maximale : 10 Mo. Seuls toi et les administrateurs
        autorisés peuvent consulter le document.
      </small>

      <button
        type="button"
        className="primary"
        disabled={uploading}
        style={{ marginTop: 12 }}
        onClick={() => {
          document.getElementById('teacher-diploma-file')?.click()
        }}
      >
        {uploading ? 'Envoi en cours...' : 'Choisir et envoyer un diplôme'}
      </button>

      {message && (
        <p role="status" style={{ marginTop: 12 }}>
          {message}
        </p>
      )}

      <div style={{ marginTop: 20 }}>
        <h3>Mes demandes</h3>

        {loading ? (
          <p>Chargement des demandes...</p>
        ) : mesDemandes.length === 0 ? (
          <p>Aucun diplôme envoyé pour le moment.</p>
        ) : (
          mesDemandes.map(request => (
            <div
              key={request.id}
              style={{
                border: '1px solid var(--border-color, #ddd)',
                borderRadius: 10,
                padding: 12,
                marginBottom: 10,
              }}
            >
              <strong>{request.original_file_name || 'Document envoyé'}</strong>
              <p>{libelleStatut(request.status)}</p>
              <small>
                Envoyé le {new Date(request.created_at).toLocaleDateString('fr-FR')}
              </small>
            </div>
          ))
        )}
      </div>

      {isAdmin && (
        <div style={{ marginTop: 28 }}>
          <h3>Espace administrateur — demandes à examiner</h3>

          {loading ? (
            <p>Chargement...</p>
          ) : requests.length === 0 ? (
            <p>Aucune demande reçue.</p>
          ) : (
            requests.map(request => (
              <div
                key={request.id}
                style={{
                  border: '1px solid var(--border-color, #ddd)',
                  borderRadius: 10,
                  padding: 14,
                  marginBottom: 12,
                }}
              >
                <strong>Enseignant : {request.teacher_id}</strong>
                <p>{request.original_file_name || 'Document sans nom'}</p>
                <p>{libelleStatut(request.status)}</p>

                <button
                  type="button"
                  className="primary"
                  disabled={openingId === request.id}
                  onClick={() => ouvrirDiplome(request)}
                >
                  {openingId === request.id
                    ? 'Ouverture...'
                    : 'Consulter le document'}
                </button>

                {request.status === 'pending' && (
                  <div style={{
                    display: 'flex',
                    gap: 10,
                    flexWrap: 'wrap',
                    marginTop: 12,
                  }}>
                    <button
                      type="button"
                      className="primary"
                      disabled={reviewingId === request.id}
                      onClick={() => examinerDemande(request, 'approved')}
                    >
                      Approuver
                    </button>

                    <button
                      type="button"
                      disabled={reviewingId === request.id}
                      onClick={() => examinerDemande(request, 'rejected')}
                    >
                      Refuser
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </section>
  )
}