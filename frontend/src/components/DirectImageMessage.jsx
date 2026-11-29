import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

export function DirectImageSender({
  conversationId,
  profileId,
  replyToMessageId,
  onSent,
  onError
}) {
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  function choisirImage(event) {
    const image = event.target.files?.[0]
    event.target.value = ''

    if (!image) return

    if (!IMAGE_TYPES.includes(image.type)) {
      onError?.('Format accepté : JPEG, PNG, WebP ou GIF.')
      return
    }

    if (image.size > MAX_IMAGE_SIZE) {
      onError?.('La photo ne doit pas dépasser 5 Mo.')
      return
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl)

    setFile(image)
    setPreviewUrl(URL.createObjectURL(image))
  }

  function annulerImage() {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl('')
    setFile(null)
  }

  async function envoyerImage() {
    if (!file || !conversationId || !profileId || uploading) return

    setUploading(true)
    let chemin = null

    try {
      const extension = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
        'image/gif': 'gif'
      }[file.type]

      const nomFichier = globalThis.crypto?.randomUUID?.()
        || `${Date.now()}-${Math.random().toString(36).slice(2)}`

      chemin = `${conversationId}/${profileId}/${nomFichier}.${extension}`

      const { error: uploadError } = await supabase.storage
        .from('direct-message-images')
        .upload(chemin, file, {
          contentType: file.type,
          upsert: false
        })

      if (uploadError) throw uploadError

      const { data, error } = await supabase
        .from('direct_messages')
        .insert({
          conversation_id: conversationId,
          sender_id: profileId,
          body: '',
          message_type: 'image',
          image_path: chemin,
          reply_to_message_id: replyToMessageId || null
        })
        .select('id, conversation_id, sender_id, body, message_type, audio_path, image_path, created_at, read_at, reply_to_message_id, edited_at')
        .single()

      if (error) throw error

      onSent?.(data)
      annulerImage()
    } catch (error) {
      if (chemin) {
        await supabase.storage
          .from('direct-message-images')
          .remove([chemin])
      }

      onError?.('Impossible d’envoyer la photo : ' + error.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="direct-image-sender">
      {previewUrl ? (
        <>
          <p>Aperçu de la photo :</p>
          <img
            className="direct-image-preview"
            src={previewUrl}
            alt="Aperçu de la photo à envoyer"
          />
          <div className="direct-image-actions">
            <button
              type="button"
              onClick={envoyerImage}
              disabled={uploading}
            >
              {uploading ? 'Envoi de la photo…' : 'Envoyer la photo'}
            </button>
            <button
              type="button"
              onClick={annulerImage}
              disabled={uploading}
            >
              Annuler
            </button>
          </div>
        </>
      ) : (
        <label className="direct-image-choose">
          🖼️ Choisir une photo
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={choisirImage}
          />
        </label>
      )}
      <small>JPEG, PNG, WebP ou GIF · 5 Mo maximum</small>
    </div>
  )
}

export function DirectImagePlayer({ imagePath }) {
  const [imageUrl, setImageUrl] = useState('')
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    let actif = true

    async function chargerImage() {
      if (!imagePath) return

      setImageUrl('')
      setError('')

      const { data, error: urlError } = await supabase.storage
        .from('direct-message-images')
        .createSignedUrl(imagePath, 3600)

      if (!actif) return

      if (urlError) {
        setError('Affichage de la photo indisponible.')
        return
      }

      setImageUrl(data.signedUrl)
    }

    chargerImage()

    return () => {
      actif = false
    }
  }, [imagePath])

  useEffect(() => {
    if (!expanded) return

    function fermerAvecEchap(event) {
      if (event.key === 'Escape') setExpanded(false)
    }

    window.addEventListener('keydown', fermerAvecEchap)
    return () => window.removeEventListener('keydown', fermerAvecEchap)
  }, [expanded])

  if (error) return <p>{error}</p>
  if (!imageUrl) return <p>Chargement de la photo…</p>

  return (
    <>
      <button
        type="button"
        className="direct-image-open"
        onClick={() => setExpanded(true)}
        aria-label="Afficher la photo en grand"
      >
        <img
          className="direct-message-image"
          src={imageUrl}
          alt="Photo reçue"
          loading="lazy"
        />
        <span>Agrandir la photo</span>
      </button>

      {expanded && (
        <div
          className="direct-image-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Photo agrandie"
          onClick={() => setExpanded(false)}
        >
          <button
            type="button"
            className="direct-image-close"
            onClick={() => setExpanded(false)}
            aria-label="Fermer la photo"
          >
            ✕
          </button>
          <img
            src={imageUrl}
            alt="Photo agrandie"
            onClick={event => event.stopPropagation()}
          />
        </div>
      )}
    </>
  )
}
