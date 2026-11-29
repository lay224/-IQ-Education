import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'

const MAX_AUDIO_SIZE = 10 * 1024 * 1024
const MAX_RECORDING_SECONDS = 120

export function DirectVoiceRecorder({
  conversationId,
  profileId,
  onSent,
  onError
}) {
  const [recording, setRecording] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState('')
  const [audioBlob, setAudioBlob] = useState(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)

  const recorderRef = useRef(null)
  const streamRef = useRef(null)
  const chunksRef = useRef([])
  const cancelRef = useRef(false)
  const intervalRef = useRef(null)
  const recordingStartedAtRef = useRef(0)

  function libererMicrophone() {
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
  }

  function arreterCompteur() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }

  function formaterDuree(secondes) {
    const minutes = Math.floor(secondes / 60)
    const reste = secondes % 60
    return `${String(minutes).padStart(2, '0')}:${String(reste).padStart(2, '0')}`
  }

  function supprimerApercu() {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl('')
    setAudioBlob(null)
  }

  useEffect(() => {
    return () => {
      cancelRef.current = true
      arreterCompteur()
      if (recorderRef.current?.state === 'recording') {
        recorderRef.current.stop()
      }
      libererMicrophone()
    }
  }, [])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  async function commencerEnregistrement() {
    try {
      supprimerApercu()
      cancelRef.current = false

      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        throw new Error('Ton navigateur ne prend pas en charge l’enregistrement audio.')
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const formats = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/ogg;codecs=opus',
        'audio/ogg',
        'audio/mp4'
      ]

      const format = formats.find(type =>
        MediaRecorder.isTypeSupported(type)
      )

      const recorder = new MediaRecorder(
        stream,
        format ? { mimeType: format } : undefined
      )

      chunksRef.current = []

      recorder.ondataavailable = event => {
        if (event.data.size > 0) chunksRef.current.push(event.data)
      }

      recorder.onstop = () => {
        arreterCompteur()
        libererMicrophone()
        setRecording(false)

        if (cancelRef.current) return

        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm'
        })

        if (!blob.size) {
          onError?.('Aucun son n’a été enregistré.')
          return
        }

        if (blob.size > MAX_AUDIO_SIZE) {
          onError?.('Le fichier audio dépasse la limite de 10 Mo.')
          return
        }

        setAudioBlob(blob)
        setPreviewUrl(URL.createObjectURL(blob))
      }

      recorder.onerror = () => {
        arreterCompteur()
        libererMicrophone()
        setRecording(false)
        onError?.('Une erreur est survenue pendant l’enregistrement.')
      }

      recorderRef.current = recorder
      recorder.start()
      recordingStartedAtRef.current = Date.now()
      setElapsedSeconds(0)
      setRecording(true)

      intervalRef.current = setInterval(() => {
        const elapsed = Math.floor(
          (Date.now() - recordingStartedAtRef.current) / 1000
        )

        setElapsedSeconds(Math.min(elapsed, MAX_RECORDING_SECONDS))

        if (
          elapsed >= MAX_RECORDING_SECONDS &&
          recorder.state === 'recording'
        ) {
          arreterCompteur()
          recorder.stop()
        }
      }, 250)
    } catch (error) {
      libererMicrophone()
      onError?.(error.message || 'Impossible d’accéder au microphone.')
    }
  }

  function arreterEnregistrement() {
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.stop()
    }
  }

  function annulerEnregistrement() {
    cancelRef.current = true
    arreterCompteur()

    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.stop()
    }

    libererMicrophone()
    supprimerApercu()
    setRecording(false)
  }

  async function envoyerAudio() {
    if (!audioBlob || !conversationId || !profileId || uploading) return

    setUploading(true)

    let chemin = null

    try {
      const mimeType = (audioBlob.type || 'audio/webm').split(';')[0]

      const extension = {
        'audio/webm': 'webm',
        'audio/ogg': 'ogg',
        'audio/mp4': 'mp4',
        'audio/mpeg': 'mp3',
        'audio/wav': 'wav'
      }[mimeType]

      if (!extension) {
        throw new Error('Format audio non pris en charge.')
      }

      const nomFichier = globalThis.crypto?.randomUUID?.()
        || `${Date.now()}-${Math.random().toString(36).slice(2)}`

      chemin = `${conversationId}/${profileId}/${nomFichier}.${extension}`

      const { error: uploadError } = await supabase.storage
        .from('direct-message-audio')
        .upload(chemin, audioBlob, {
          contentType: mimeType,
          upsert: false
        })

      if (uploadError) throw uploadError

      const { data: authData, error: authError } = await supabase.auth.getUser()
      if (authError) throw authError

      const authUserId = authData.user?.id

      console.log('DIAGNOSTIC VOCAL', {
        authUserId,
        profileId,
        conversationId
      })

      const { data, error } = await supabase
        .from('direct_messages')
        .insert({
          conversation_id: conversationId,
          sender_id: profileId,
          body: '',
          message_type: 'audio',
          audio_path: chemin
        })
        .select('id, conversation_id, sender_id, body, message_type, audio_path, created_at, read_at')
        .single()

      if (error) {
        console.error('ERREUR INSERTION VOCAL', {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint,
          authUserId,
          profileId,
          conversationId
        })

        throw new Error(
          `${error.message} | code: ${error.code || 'inconnu'} | détails: ${error.details || 'aucun'} | compte: ${authUserId || 'aucun'} | profil: ${profileId}`
        )
      }

      onSent?.(data)
      supprimerApercu()
    } catch (error) {
      if (chemin) {
        await supabase.storage
          .from('direct-message-audio')
          .remove([chemin])
      }

      onError?.('Impossible d’envoyer le vocal : ' + error.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="direct-voice-recorder">
      {recording ? (
        <>
          <p>🔴 Enregistrement en cours…</p>
          <p>
            Durée : {formaterDuree(elapsedSeconds)} / 02:00
          </p>
          <button type="button" onClick={arreterEnregistrement}>
            Terminer l’enregistrement
          </button>
          <button type="button" onClick={annulerEnregistrement}>
            Annuler
          </button>
        </>
      ) : previewUrl ? (
        <>
          <p>Aperçu du message vocal :</p>
          <audio controls src={previewUrl} />
          <button
            type="button"
            onClick={envoyerAudio}
            disabled={uploading}
          >
            {uploading ? 'Envoi du vocal…' : 'Envoyer le vocal'}
          </button>
          <button type="button" onClick={supprimerApercu} disabled={uploading}>
            Supprimer
          </button>
        </>
      ) : (
        <button type="button" onClick={commencerEnregistrement}>
          🎙️ Enregistrer un message vocal
        </button>
      )}
    </div>
  )
}

export function DirectVoicePlayer({ audioPath }) {
  const [audioUrl, setAudioUrl] = useState('')
  const [error, setError] = useState('')
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [playbackRate, setPlaybackRate] = useState(1)
  const audioRef = useRef(null)

  useEffect(() => {
    let actif = true

    async function chargerAudio() {
      if (!audioPath) return

      const { data, error: urlError } = await supabase.storage
        .from('direct-message-audio')
        .createSignedUrl(audioPath, 3600)

      if (!actif) return

      if (urlError) {
        setError('Lecture audio indisponible.')
        return
      }

      setAudioUrl(data.signedUrl)
    }

    chargerAudio()

    return () => {
      actif = false
    }
  }, [audioPath])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate
    }
  }, [playbackRate, audioUrl])

  function formaterTemps(secondes) {
    if (!Number.isFinite(secondes)) return '00:00'
    const minutes = Math.floor(secondes / 60)
    const reste = Math.floor(secondes % 60)
    return `${String(minutes).padStart(2, '0')}:${String(reste).padStart(2, '0')}`
  }

  async function basculerLecture() {
    const audio = audioRef.current
    if (!audio) return

    if (audio.paused) {
      try {
        await audio.play()
        setPlaying(true)
      } catch {
        setError('Impossible de lire ce message vocal.')
      }
    } else {
      audio.pause()
      setPlaying(false)
    }
  }

  function changerVitesse() {
    setPlaybackRate(vitesse => {
      if (vitesse === 1) return 1.5
      if (vitesse === 1.5) return 2
      return 1
    })
  }

  function changerPosition(value) {
    const audio = audioRef.current
    if (!audio || !Number.isFinite(audio.duration)) return
    audio.currentTime = Number(value)
    setCurrentTime(Number(value))
  }

  if (error) return <p>{error}</p>
  if (!audioUrl) return <p>Chargement du vocal…</p>

  return (
    <div className="direct-voice-player">
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onLoadedMetadata={e => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={e => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => setPlaying(false)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      />

      <button
        type="button"
        className="direct-voice-play"
        onClick={basculerLecture}
        aria-label={playing ? 'Mettre en pause' : 'Lire le message vocal'}
      >
        {playing ? '❚❚' : '▶'}
      </button>

      <div className="direct-voice-timeline">
        <input
          type="range"
          min="0"
          max={duration || 0}
          step="0.1"
          value={Math.min(currentTime, duration || 0)}
          onChange={e => changerPosition(e.target.value)}
          disabled={!duration}
          aria-label="Position du message vocal"
        />
        <div className="direct-voice-times">
          <span>{formaterTemps(currentTime)}</span>
          <span>{formaterTemps(duration)}</span>
        </div>
      </div>

      <button
        type="button"
        className="direct-voice-speed"
        onClick={changerVitesse}
        aria-label="Changer la vitesse de lecture"
      >
        {String(playbackRate).replace('.', ',')}×
      </button>
    </div>
  )
}
