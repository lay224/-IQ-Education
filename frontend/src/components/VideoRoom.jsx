import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import Whiteboard from './Whiteboard'
import AIProfessorPanel from './AIProfessorPanel'

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
]

export default function VideoRoom({ classId, userId, displayName }) {
  const localVideoRef = useRef(null)
  const localStreamRef = useRef(null)
  const channelRef = useRef(null)
  const peersRef = useRef(new Map())
  const remoteStreamsRef = useRef(new Map())
  const pendingCandidatesRef = useRef(new Map())
  const knownPeersRef = useRef(new Set())
  const makingOfferRef = useRef(new Set())

  const selfIdRef = useRef(
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`
  )

  const [cameraActive, setCameraActive] = useState(false)
  const [microphoneActive, setMicrophoneActive] = useState(false)
  const [isStarted, setIsStarted] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('Connexion à la salle vidéo...')
  const [remoteStreams, setRemoteStreams] = useState([])
  const [remoteNames, setRemoteNames] = useState({})

  function envoyerSignal(payload) {
    const channel = channelRef.current
    if (!channel) return

    channel.send({
      type: 'broadcast',
      event: 'signal',
      payload: {
        ...payload,
        from: selfIdRef.current,
        user_id: userId,
        display_name: displayName || 'Participant',
      },
    }).catch(err => {
      console.error('IQ LIVE — Signalisation :', err)
    })
  }

  function actualiserFlux() {
    setRemoteStreams(
      Array.from(remoteStreamsRef.current.entries()).map(([id, stream]) => ({
        id,
        stream,
      }))
    )
  }

  function supprimerPair(peerId) {
    const pc = peersRef.current.get(peerId)

    if (pc) {
      pc.ontrack = null
      pc.onicecandidate = null
      pc.onconnectionstatechange = null
      pc.close()
    }

    peersRef.current.delete(peerId)
    remoteStreamsRef.current.delete(peerId)
    setRemoteNames(previous => {
      const next = { ...previous }
      delete next[peerId]
      return next
    })
    pendingCandidatesRef.current.delete(peerId)
    knownPeersRef.current.delete(peerId)
    makingOfferRef.current.delete(peerId)

    actualiserFlux()
  }

  function creerConnexion(peerId) {
    if (peersRef.current.has(peerId)) {
      return peersRef.current.get(peerId)
    }

    const pc = new RTCPeerConnection({
      iceServers: ICE_SERVERS,
    })

    const localStream = localStreamRef.current

    if (localStream) {
      localStream.getTracks().forEach(track => {
        pc.addTrack(track, localStream)
      })
    }

    pc.onicecandidate = event => {
      if (event.candidate) {
        envoyerSignal({
          type: 'candidate',
          to: peerId,
          candidate: event.candidate,
        })
      }
    }

    pc.ontrack = event => {
      const stream = event.streams?.[0]
      if (stream) {
        remoteStreamsRef.current.set(peerId, stream)
        actualiserFlux()
      }
    }

    pc.onconnectionstatechange = () => {
      console.log('IQ LIVE — Connexion :', peerId, pc.connectionState)

      if (pc.connectionState === 'connected') {
        setStatus('Visioconférence connectée')
      }

      if (pc.connectionState === 'failed') {
        setStatus('Connexion vidéo interrompue')
        supprimerPair(peerId)
      }
    }

    peersRef.current.set(peerId, pc)
    return pc
  }

  async function traiterCandidats(peerId, pc) {
    const queue = pendingCandidatesRef.current.get(peerId) || []

    for (const candidate of queue) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate))
      } catch (err) {
        console.error('IQ LIVE — Candidat ICE :', err)
      }
    }

    pendingCandidatesRef.current.delete(peerId)
  }

  async function creerOffre(peerId) {
    if (!localStreamRef.current) return

    const pc = creerConnexion(peerId)

    if (
      makingOfferRef.current.has(peerId) ||
      pc.signalingState !== 'stable'
    ) {
      return
    }

    try {
      makingOfferRef.current.add(peerId)

      const offer = await pc.createOffer()
      await pc.setLocalDescription(offer)

      envoyerSignal({
        type: 'offer',
        to: peerId,
        description: pc.localDescription,
      })
    } catch (err) {
      console.error('IQ LIVE — Création de l’offre :', err)
      setError('Impossible de démarrer une connexion vidéo.')
    } finally {
      makingOfferRef.current.delete(peerId)
    }
  }

  async function recevoirSignal(payload) {
    if (!payload || payload.from === selfIdRef.current) return
    if (payload.to && payload.to !== selfIdRef.current) return

    const peerId = payload.from
    if (!peerId) return

    if (payload.type !== 'leave' && payload.display_name) {
      setRemoteNames(previous => ({
        ...previous,
        [peerId]: payload.display_name,
      }))
    }

    if (payload.type === 'join') {
      knownPeersRef.current.add(peerId)

      envoyerSignal({
        type: 'hello',
        to: peerId,
      })

      if (
        localStreamRef.current &&
        selfIdRef.current.localeCompare(peerId) < 0
      ) {
        await creerOffre(peerId)
      }

      return
    }

    if (payload.type === 'leave') {
      supprimerPair(peerId)
      return
    }

    if (payload.type === 'hello' || payload.type === 'ready') {
      knownPeersRef.current.add(peerId)

      if (
        localStreamRef.current &&
        selfIdRef.current.localeCompare(peerId) < 0
      ) {
        await creerOffre(peerId)
      }

      return
    }

    if (payload.type === 'offer') {
      const pc = creerConnexion(peerId)

      try {
        await pc.setRemoteDescription(
          new RTCSessionDescription(payload.description)
        )

        await traiterCandidats(peerId, pc)

        const answer = await pc.createAnswer()
        await pc.setLocalDescription(answer)

        envoyerSignal({
          type: 'answer',
          to: peerId,
          description: pc.localDescription,
        })
      } catch (err) {
        console.error('IQ LIVE — Réception de l’offre :', err)
        setError('Une connexion vidéo n’a pas pu être établie.')
      }

      return
    }

    if (payload.type === 'answer') {
      const pc = peersRef.current.get(peerId)

      if (!pc || pc.signalingState !== 'have-local-offer') return

      try {
        await pc.setRemoteDescription(
          new RTCSessionDescription(payload.description)
        )

        await traiterCandidats(peerId, pc)
      } catch (err) {
        console.error('IQ LIVE — Réception de la réponse :', err)
      }

      return
    }

    if (payload.type === 'candidate') {
      const pc = peersRef.current.get(peerId)

      if (!pc || !pc.remoteDescription) {
        const queue = pendingCandidatesRef.current.get(peerId) || []
        queue.push(payload.candidate)
        pendingCandidatesRef.current.set(peerId, queue)
        return
      }

      try {
        await pc.addIceCandidate(
          new RTCIceCandidate(payload.candidate)
        )
      } catch (err) {
        console.error('IQ LIVE — Ajout du candidat :', err)
      }
    }
  }

  useEffect(() => {
    if (!classId || !userId) {
      setStatus('Salle ou profil non disponible')
      return
    }

    let actif = true

    const channel = supabase
      .channel(`iq-video-${classId}`, {
        config: {
          broadcast: {
            self: false,
          },
        },
      })
      .on('broadcast', { event: 'signal' }, ({ payload }) => {
        if (actif) recevoirSignal(payload)
      })
      .subscribe(channelStatus => {
        console.log('IQ LIVE — Canal vidéo :', channelStatus)

        if (!actif) return

        if (channelStatus === 'SUBSCRIBED') {
          setStatus('Connecté à la salle vidéo')

          envoyerSignal({
            type: 'join',
          })
        } else if (
          channelStatus === 'CHANNEL_ERROR' ||
          channelStatus === 'TIMED_OUT'
        ) {
          setStatus('Erreur de connexion vidéo')
        }
      })

    channelRef.current = channel

    return () => {
      actif = false

      envoyerSignal({
        type: 'leave',
      })

      peersRef.current.forEach(pc => pc.close())
      peersRef.current.clear()
      remoteStreamsRef.current.clear()
      pendingCandidatesRef.current.clear()
      knownPeersRef.current.clear()
      makingOfferRef.current.clear()

      localStreamRef.current?.getTracks().forEach(track => track.stop())
      localStreamRef.current = null
      channelRef.current = null

      supabase.removeChannel(channel)
    }
  }, [classId, userId])

  async function demarrerCamera() {
    setError('')

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('La caméra nécessite HTTPS ou localhost.')
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      })

      localStreamRef.current = stream

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
      }

      setCameraActive(true)
      setMicrophoneActive(true)
      setIsStarted(true)

      envoyerSignal({
        type: 'ready',
      })

      for (const peerId of knownPeersRef.current) {
        if (selfIdRef.current.localeCompare(peerId) < 0) {
          await creerOffre(peerId)
        }
      }
    } catch (err) {
      console.error('IQ LIVE — Accès caméra :', err)
      setError(
        err.message ||
        'Impossible d’accéder à la caméra ou au microphone. Vérifie les autorisations.'
      )
    }
  }

  function basculerCamera() {
    const track = localStreamRef.current?.getVideoTracks()[0]

    if (track) {
      track.enabled = !track.enabled
      setCameraActive(track.enabled)
    }
  }

  function basculerMicrophone() {
    const track = localStreamRef.current?.getAudioTracks()[0]

    if (track) {
      track.enabled = !track.enabled
      setMicrophoneActive(track.enabled)
    }
  }

  function quitterVisio() {
    envoyerSignal({
      type: 'leave',
    })

    peersRef.current.forEach(pc => pc.close())
    peersRef.current.clear()
    remoteStreamsRef.current.clear()
    pendingCandidatesRef.current.clear()
    knownPeersRef.current.clear()
    makingOfferRef.current.clear()

    localStreamRef.current?.getTracks().forEach(track => track.stop())
    localStreamRef.current = null

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null
    }

    setRemoteStreams([])
    setCameraActive(false)
    setMicrophoneActive(false)
    setIsStarted(false)
    setError('')
    setStatus('Caméra arrêtée')
  }

  return (
    <section className="dashboard-card iq-video-room">
      <h2>IQ Vidéo — {displayName || 'Participant'}</h2>
      <p>{status}</p>
      <p className="iq-video-participant-count">
        Participants vidéo : {remoteStreams.length + (isStarted ? 1 : 0)}
      </p>

      <div className="iq-video-grid">
        <div className="iq-video-tile">
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
          />
          <span>Moi</span>
        </div>

        {remoteStreams.map(remote => (
          <RemoteVideo
            key={remote.id}
            stream={remote.stream}
            name={remoteNames[remote.id] || 'Participant'}
          />
        ))}
      </div>

      {error && (
        <p role="alert" className="iq-video-error">
          {error}
        </p>
      )}

      {!isStarted ? (
        <button type="button" onClick={demarrerCamera}>
          Activer caméra et microphone
        </button>
      ) : (
        <div className="iq-video-controls">
          <button type="button" onClick={basculerCamera}>
            {cameraActive ? 'Désactiver caméra' : 'Activer caméra'}
          </button>

          <button type="button" onClick={basculerMicrophone}>
            {microphoneActive ? 'Couper microphone' : 'Activer microphone'}
          </button>

          <button type="button" onClick={quitterVisio}>
            Quitter la visioconférence
          </button>
        </div>
      )}

      <AIProfessorPanel classId={classId} />
      <Whiteboard classId={classId} userId={userId} />
      <p className="iq-video-info">
        La connexion directe dépend du réseau des participants.
        Certains réseaux mobiles nécessiteront un serveur TURN.
      </p>
    </section>
  )
}

function RemoteVideo({ stream, name }) {
  const videoRef = useRef(null)

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream
    }

    return () => {
      if (videoRef.current) {
        videoRef.current.srcObject = null
      }
    }
  }, [stream])

  return (
    <div className="iq-video-tile">
      <video
        ref={videoRef}
        autoPlay
        playsInline
      />
      <span>{name}</span>
    </div>
  )
}