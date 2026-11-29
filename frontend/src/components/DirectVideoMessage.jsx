import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const MAX_VIDEO_SIZE = 20 * 1024 * 1024

const VIDEO_TYPES = {
  'video/mp4': 'mp4',
  'video/webm': 'webm'
}

export function DirectVideoSender({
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

  function choisirVideo(event) {
    const video = event.target.files?.[0]
    event.target.value = ''

    if (!video) return

    if (!VIDEO_TYPES[video.type]) {
      onError?.('Format accepté : MP4 ou WebM.')
      return
    }

    if (video.size > MAX_VIDEO_SIZE) {
      onError?.('La vidéo ne doit pas dépasser 20 Mo.')
      return
    }

    setFile(video)
    setPreviewUrl(URL.createObjectURL(video))
  }

  function annulerVideo() {
    setPreviewUrl('')
    setFile(null)
  }

  async function envoyerVideo() {
    if (!file || !conversationId || !profileId || uploading) return

    setUploading(true)
    let chemin = null

    try {
      const extension = VIDEO_TYPES[file.type]
      const nomFichier = globalThis.crypto?.randomUUID?.()
        || `${Date.now()}-${Math.random().toString(36).slice(2)}`

      chemin = `${conversationId}/${profileId}/${nomFichier}.${extension}`

      const { error: uploadError } = await supabase.storage
        .from('direct-message-videos')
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
          message_type: 'video',
          video_path: chemin,
          reply_to_message_id: replyToMessageId || null
        })
        .select('id, conversation_id, sender_id, body, message_type, audio_path, image_path, video_path, created_at, read_at, reply_to_message_id, edited_at')
        .single()

      if (error) throw error

      onSent?.(data)
      annulerVideo()
    } catch (error) {
      if (chemin) {
        await supabase.storage
          .from('direct-message-videos')
          .remove([chemin])
      }

      onError?.('Impossible d’envoyer la vidéo : ' + error.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="direct-video-sender">
      {previewUrl ? (
        <>
          <p>Aperçu de la vidéo :</p>
          <video
            className="direct-video-preview"
            src={previewUrl}
            controls
            playsInline
            preload="metadata"
          />
          <div className="direct-video-actions">
            <button
              type="button"
              onClick={envoyerVideo}
              disabled={uploading}
            >
              {uploading ? 'Envoi de la vidéo…' : 'Envoyer la vidéo'}
            </button>
            <button
              type="button"
              onClick={annulerVideo}
              disabled={uploading}
            >
              Annuler
            </button>
          </div>
        </>
      ) : (
        <label className="direct-video-choose">
          🎬 Choisir une vidéo
          <input
            type="file"
            accept="video/mp4,video/webm"
            onChange={choisirVideo}
          />
        </label>
      )}
      <small>MP4 ou WebM · 20 Mo maximum</small>
    </div>
  )
}

export function DirectVideoPlayer({ videoPath }) {
  const [videoUrl, setVideoUrl] = useState('')
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    let actif = true

    async function chargerVideo() {
      if (!videoPath) return

      setVideoUrl('')
      setError('')

      const { data, error: urlError } = await supabase.storage
        .from('direct-message-videos')
        .createSignedUrl(videoPath, 3600)

      if (!actif) return

      if (urlError) {
        setError('Lecture de la vidéo indisponible.')
        return
      }

      setVideoUrl(data.signedUrl)
    }

    chargerVideo()

    return () => {
      actif = false
    }
  }, [videoPath])

  useEffect(() => {
    if (!expanded) return

    function fermerAvecEchap(event) {
      if (event.key === 'Escape') setExpanded(false)
    }

    window.addEventListener('keydown', fermerAvecEchap)
    return () => window.removeEventListener('keydown', fermerAvecEchap)
  }, [expanded])

  if (error) return <p>{error}</p>
  if (!videoUrl) return <p>Chargement de la vidéo…</p>

  return (
    <div className="direct-video-player">
      <video
        className="direct-message-video"
        src={videoUrl}
        controls
        playsInline
        preload="metadata"
      />
      <button
        type="button"
        className="direct-video-open"
        onClick={() => setExpanded(true)}
      >
        Agrandir la vidéo
      </button>

      {expanded && (
        <div
          className="direct-video-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Vidéo agrandie"
          onClick={() => setExpanded(false)}
        >
          <button
            type="button"
            className="direct-video-close"
            onClick={() => setExpanded(false)}
            aria-label="Fermer la vidéo"
          >
            ✕
          </button>
          <video
            className="direct-video-expanded"
            src={videoUrl}
            controls
            autoPlay
            playsInline
            onClick={event => event.stopPropagation()}
          />
        </div>
      )}
    </div>
  )
}
