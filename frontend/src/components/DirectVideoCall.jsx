import { useEffect, useRef, useState } from 'react'

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' }
]

export default function DirectVideoCall({
  supabase,
  conversationId,
  currentUserId,
  otherUserName
}) {
  const [status, setStatus] = useState('idle')
  const [connected, setConnected] = useState(false)
  const [microphoneActive, setMicrophoneActive] = useState(true)
  const [cameraActive, setCameraActive] = useState(true)
  const [localStream, setLocalStream] = useState(null)
  const [remoteStream, setRemoteStream] = useState(null)
  const [error, setError] = useState('')

  const channelRef = useRef(null)
  const peerRef = useRef(null)
  const localStreamRef = useRef(null)
  const callIdRef = useRef(null)
  const pendingCandidatesRef = useRef([])
  const localVideoRef = useRef(null)
  const remoteVideoRef = useRef(null)

  const topic = `iq-direct-call:${conversationId}`

  function fermerConnexion() {
    if (peerRef.current) {
      peerRef.current.ontrack = null
      peerRef.current.onicecandidate = null
      peerRef.current.close()
      peerRef.current = null
    }

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop())
      localStreamRef.current = null
    }

    callIdRef.current = null
    pendingCandidatesRef.current = []
    setLocalStream(null)
    setRemoteStream(null)
    setMicrophoneActive(true)
    setCameraActive(true)
    setStatus('idle')
  }

  async function envoyerSignal(payload) {
    if (!channelRef.current) return

    const { error: sendError } = await channelRef.current.send({
      type: 'broadcast',
      event: 'signal',
      payload: {
        ...payload,
        from: currentUserId,
        to: payload.to,
        conversationId
      }
    })

    if (sendError) {
      setError("Impossible d'envoyer le signal de l'appel : " + sendError.message)
    }
  }

  async function obtenirMedia() {
    setError('')

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("La caméra et le microphone ne sont pas accessibles dans ce navigateur.")
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    })

    localStreamRef.current = stream
    setLocalStream(stream)
    return stream
  }

  function creerConnexion(stream) {
    const peer = new RTCPeerConnection({ iceServers: ICE_SERVERS })
    peerRef.current = peer

    stream.getTracks().forEach(track => {
      peer.addTrack(track, stream)
    })

    peer.ontrack = event => {
      const incomingStream = event.streams?.[0]
      if (incomingStream) setRemoteStream(incomingStream)
    }

    peer.onicecandidate = event => {
      if (event.candidate && callIdRef.current) {
        envoyerSignal({
          type: 'candidate',
          callId: callIdRef.current,
          candidate: event.candidate.toJSON()
        })
      }
    }

    peer.onconnectionstatechange = () => {
      if (peer.connectionState === 'connected') {
        setStatus('active')
      }

      if (['failed', 'disconnected'].includes(peer.connectionState)) {
        setError("La connexion vidéo a été interrompue.")
      }
    }

    return peer
  }

  async function ajouterCandidatsEnAttente(peer) {
    const candidates = pendingCandidatesRef.current
    pendingCandidatesRef.current = []

    for (const candidate of candidates) {
      try {
        await peer.addIceCandidate(candidate)
      } catch (err) {
        console.error('Candidat ICE ignoré :', err)
      }
    }
  }

  async function commencerAppel() {
    if (!connected || status !== 'idle') return

    try {
      const newCallId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
      callIdRef.current = newCallId
      setStatus('outgoing')

      await envoyerSignal({
        type: 'call',
        callId: newCallId,
        to: null
      })
    } catch (err) {
      fermerConnexion()
      setError(err.message || "Impossible de lancer l'appel.")
    }
  }

  async function accepterAppel() {
    if (status !== 'incoming' || !callIdRef.current) return

    try {
      const stream = await obtenirMedia()
      creerConnexion(stream)
      setStatus('connecting')

      await envoyerSignal({
        type: 'accept',
        callId: callIdRef.current,
        to: null
      })
    } catch (err) {
      fermerConnexion()
      setError(err.message || "Impossible d'activer la caméra ou le microphone.")
    }
  }

  async function refuserAppel() {
    if (callIdRef.current) {
      await envoyerSignal({
        type: 'reject',
        callId: callIdRef.current,
        to: null
      })
    }

    fermerConnexion()
  }

  async function terminerAppel() {
    if (callIdRef.current) {
      await envoyerSignal({
        type: 'hangup',
        callId: callIdRef.current,
        to: null
      })
    }

    fermerConnexion()
  }

  function basculerMicrophone() {
    const stream = localStreamRef.current
    if (!stream) return

    const next = !microphoneActive
    stream.getAudioTracks().forEach(track => {
      track.enabled = next
    })
    setMicrophoneActive(next)
  }

  function basculerCamera() {
    const stream = localStreamRef.current
    if (!stream) return

    const next = !cameraActive
    stream.getVideoTracks().forEach(track => {
      track.enabled = next
    })
    setCameraActive(next)
  }

  useEffect(() => {
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = localStream
    }
  }, [localStream, status])

  useEffect(() => {
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream
    }
  }, [remoteStream, status])

  useEffect(() => {
    let actif = true

    const channel = supabase.channel(topic, {
      config: {
        private: true,
        broadcast: { self: false }
      }
    })

    channelRef.current = channel

    channel
      .on('broadcast', { event: 'signal' }, async ({ payload }) => {
        if (!actif || !payload) return
        if (payload.conversationId !== conversationId) return
        if (payload.from === currentUserId) return
        if (payload.to && payload.to !== currentUserId) return

        try {
          if (payload.type === 'call') {
            if (status !== 'idle' || callIdRef.current) {
              await envoyerSignal({
                type: 'busy',
                callId: payload.callId,
                to: payload.from
              })
              return
            }

            callIdRef.current = payload.callId
            setStatus('incoming')
          }

          if (payload.type === 'accept' &&
              payload.callId === callIdRef.current) {
            const stream = await obtenirMedia()
            const peer = creerConnexion(stream)
            const offer = await peer.createOffer()

            await peer.setLocalDescription(offer)

            await envoyerSignal({
              type: 'offer',
              callId: callIdRef.current,
              to: payload.from,
              description: peer.localDescription
            })
          }

          if (payload.type === 'offer' &&
              payload.callId === callIdRef.current) {
            const peer = peerRef.current
            if (!peer) return

            await peer.setRemoteDescription(payload.description)
            await ajouterCandidatsEnAttente(peer)

            const answer = await peer.createAnswer()
            await peer.setLocalDescription(answer)

            await envoyerSignal({
              type: 'answer',
              callId: callIdRef.current,
              to: payload.from,
              description: peer.localDescription
            })
          }

          if (payload.type === 'answer' &&
              payload.callId === callIdRef.current) {
            const peer = peerRef.current
            if (!peer) return

            await peer.setRemoteDescription(payload.description)
            await ajouterCandidatsEnAttente(peer)
            setStatus('connecting')
          }

          if (payload.type === 'candidate' &&
              payload.callId === callIdRef.current &&
              payload.candidate) {
            const peer = peerRef.current

            if (peer?.remoteDescription) {
              await peer.addIceCandidate(payload.candidate)
            } else {
              pendingCandidatesRef.current.push(payload.candidate)
            }
          }

          if (payload.type === 'reject' &&
              payload.callId === callIdRef.current) {
            fermerConnexion()
            setError("Ton correspondant a refusé l'appel.")
          }

          if (payload.type === 'busy' &&
              payload.callId === callIdRef.current) {
            fermerConnexion()
            setError("Ton correspondant est déjà en appel.")
          }

          if (payload.type === 'hangup' &&
              payload.callId === callIdRef.current) {
            fermerConnexion()
            setError("Ton correspondant a terminé l'appel.")
          }
        } catch (err) {
          console.error('Erreur appel vidéo :', err)
          fermerConnexion()
          setError(err.message || "Une erreur est survenue pendant l'appel.")
        }
      })
      .subscribe(channelStatus => {
        if (!actif) return

        setConnected(channelStatus === 'SUBSCRIBED')

        if (channelStatus === 'CHANNEL_ERROR' ||
            channelStatus === 'TIMED_OUT') {
          setError("Impossible de rejoindre le canal sécurisé de l'appel.")
        }
      })

    return () => {
      actif = false
      fermerConnexion()
      channelRef.current = null
      supabase.removeChannel(channel)
    }
  }, [supabase, topic, conversationId, currentUserId])

  return (
    <div className="direct-video-call">
      {error && <p role="alert">{error}</p>}

      {status === 'idle' && (
        <button
          type="button"
          className="primary"
          disabled={!connected}
          onClick={commencerAppel}
        >
          {connected ? '📹 Appel vidéo' : 'Connexion sécurisée...'}
        </button>
      )}

      {status === 'outgoing' && (
        <div>
          <p>Appel en cours vers {otherUserName}...</p>
          <button type="button" onClick={terminerAppel}>
            Annuler
          </button>
        </div>
      )}

      {status === 'incoming' && (
        <div>
          <p>Appel vidéo entrant de {otherUserName}</p>
          <button type="button" className="primary" onClick={accepterAppel}>
            Accepter
          </button>
          <button type="button" onClick={refuserAppel}>
            Refuser
          </button>
        </div>
      )}

      {['connecting', 'active'].includes(status) && (
        <div>
          <p>{status === 'active' ? 'Appel connecté' : 'Connexion vidéo...'}</p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '10px'
          }}>
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              style={{ width: '100%', background: '#111', borderRadius: '10px' }}
            />
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              style={{ width: '100%', background: '#111', borderRadius: '10px' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
            <button type="button" onClick={basculerMicrophone}>
              {microphoneActive ? 'Micro activé' : 'Micro coupé'}
            </button>
            <button type="button" onClick={basculerCamera}>
              {cameraActive ? 'Caméra activée' : 'Caméra coupée'}
            </button>
            <button type="button" onClick={terminerAppel}>
              Terminer l'appel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
