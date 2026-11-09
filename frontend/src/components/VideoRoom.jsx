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
  const [status, setStatus] = useState('Connexion Ã  la salle vidÃ©o...')
  const [remoteStreams, setRemoteStreams] = useState([])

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
      },
    }).catch(err => {
      console.error('IQ LIVE â€” Signalisation :', err)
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
      console.log('IQ LIVE â€” Connexion :', peerId, pc.connectionState)

      if (pc.connectionState === 'connected') {
        setStatus('VisioconfÃ©rence connectÃ©e')
      }

      if (pc.connectionState === 'failed') {
        setStatus('Connexion vidÃ©o interrompue')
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
        console.error('IQ LIVE â€” Candidat ICE :', err)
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
      console.error('IQ LIVE â€” CrÃ©ation de lâ€™offre :', err)
      setError('Impossible de dÃ©marrer une connexion vidÃ©o.')
    } finally {
      makingOfferRef.current.delete(peerId)
    }
  }

  async function recevoirSignal(payload) {
    if (!payload || payload.from === selfIdRef.current) return
    if (payload.to && payload.to !== selfIdRef.current) return

    const peerId = payload.from
    if (!peerId) return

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
        console.error('IQ LIVE â€” RÃ©ception de lâ€™offre :', err)
        setError('Une connexion vidÃ©o nâ€™a pas pu Ãªtre Ã©tablie.')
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
        console.error('IQ LIVE â€” RÃ©ception de la rÃ©ponse :', err)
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
        console.error('IQ LIVE â€” Ajout du candidat :', err)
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
        console.log('IQ LIVE â€” Canal vidÃ©o :', channelStatus)

        if (!actif) return

        if (channelStatus === 'SUBSCRIBED') {
          setStatus('ConnectÃ© Ã  la salle vidÃ©o')

          envoyerSignal({
            type: 'join',
          })
        } else if (
          channelStatus === 'CHANNEL_ERROR' ||
          channelStatus === 'TIMED_OUT'
        ) {
          setStatus('Erreur de connexion vidÃ©o')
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
        throw new Error('La camÃ©ra nÃ©cessite HTTPS ou localhost.')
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
      console.error('IQ LIVE â€” AccÃ¨s camÃ©ra :', err)
      setError(
        err.message ||
        'Impossible dâ€™accÃ©der Ã  la camÃ©ra ou au microphone. VÃ©rifie les autorisations.'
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
    setStatus('CamÃ©ra arrÃªtÃ©e')
  }

  return (
    <section className="dashboard-card iq-video-room">
      <h2>IQ VidÃ©o â€” {displayName || 'Participant'}</h2>
      <p>{status}</p>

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
          Activer camÃ©ra et microphone
        </button>
      ) : (
        <div className="iq-video-controls">
          <button type="button" onClick={basculerCamera}>
            {cameraActive ? 'DÃ©sactiver camÃ©ra' : 'Activer camÃ©ra'}
          </button>

          <button type="button" onClick={basculerMicrophone}>
            {microphoneActive ? 'Couper microphone' : 'Activer microphone'}
          </button>

          <button type="button" onClick={quitterVisio}>
            Quitter la visioconfÃ©rence
          </button>
        </div>
      )}

      <AIProfessorPanel classId={classId} />
      <Whiteboard classId={classId} userId={userId} />
      <p className="iq-video-info">
        La connexion directe dÃ©pend du rÃ©seau des participants.
        Certains rÃ©seaux mobiles nÃ©cessiteront un serveur TURN.
      </p>
    </section>
  )
}

function RemoteVideo({ stream }) {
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
      <span>Participant</span>
    </div>
  )
}