import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Whiteboard({ classId, userId }) {
  const canvasRef = useRef(null)
  const channelRef = useRef(null)
  const objectsRef = useRef([])
  const redoRef = useRef([])
  const activeRef = useRef(null)
  const previewRef = useRef(null)
  const selfIdRef = useRef(
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`
  )

  const [tool, setTool] = useState('pen')
  const [shape, setShape] = useState('line')
  const [color, setColor] = useState('#173b78')
  const [width, setWidth] = useState(3)
  const [textValue, setTextValue] = useState('')
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)
  const [saveStatus, setSaveStatus] = useState('Chargement du tableau...')
  const loadedRef = useRef(false)
  const saveQueueRef = useRef(Promise.resolve())

  function actualiserHistorique() {
    setCanUndo(objectsRef.current.length > 0)
    setCanRedo(redoRef.current.length > 0)
  }

  function envoyer(type, data = {}, to = null) {
    const channel = channelRef.current
    if (!channel) return

    const result = channel.send({
      type: 'broadcast',
      event: 'board',
      payload: {
        type,
        ...data,
        from: selfIdRef.current,
        user_id: userId,
        to,
      },
    })

    if (result && typeof result.catch === 'function') {
      result.catch(error => console.error('IQ Tableau :', error))
    }
  }

  function envoyerEtat() {
    envoyer('board-state', {
      objects: objectsRef.current.slice(-250),
    })
  }

  async function chargerTableau() {
    loadedRef.current = false
    setSaveStatus('Chargement du tableau...')

    const { data, error } = await supabase
      .from('whiteboard_states')
      .select('content, updated_at')
      .eq('class_id', classId)
      .maybeSingle()

    if (error) throw error

    objectsRef.current = Array.isArray(data?.content)
      ? data.content.slice(-250)
      : []

    redoRef.current = []
    loadedRef.current = true

    actualiserHistorique()
    redessiner()

    setSaveStatus(
      data ? 'Dernier tableau restauré' : 'Nouveau tableau prêt'
    )
  }

  function sauvegarderTableau() {
    if (!loadedRef.current || !classId || !userId) return

    const content = objectsRef.current.slice(-250)

    setSaveStatus('Enregistrement en cours...')

    saveQueueRef.current = saveQueueRef.current
      .catch(() => {})
      .then(async () => {
        const { error } = await supabase
          .from('whiteboard_states')
          .upsert(
            {
              class_id: classId,
              content,
              updated_by: userId,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'class_id' }
          )

        if (error) throw error

        setSaveStatus('Tableau enregistré')
      })
      .catch(error => {
        console.error('IQ Tableau - sauvegarde :', error)
        setSaveStatus('Échec de sauvegarde : vérifie les autorisations Supabase.')
      })
  }

  function dessinerObjet(ctx, object, canvas) {
    if (!object) return

    const ratio = canvas.width / Math.max(
      1,
      canvas.getBoundingClientRect().width
    )

    ctx.save()
    ctx.strokeStyle = object.color || '#173b78'
    ctx.fillStyle = object.color || '#173b78'
    ctx.lineWidth = Math.max(1, (object.width || 3) * ratio)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    if (object.kind === 'pen' || object.kind === 'eraser') {
      const points = object.points || []
      if (!points.length) {
        ctx.restore()
        return
      }

      if (object.kind === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out'
        ctx.lineWidth = Math.max(12, (object.width || 3) * 4) * ratio
      }

      ctx.beginPath()
      ctx.moveTo(points[0].x * canvas.width, points[0].y * canvas.height)

      if (points.length === 1) {
        ctx.arc(
          points[0].x * canvas.width,
          points[0].y * canvas.height,
          Math.max(1, ctx.lineWidth / 2),
          0,
          Math.PI * 2
        )
        ctx.fill()
      } else {
        for (let i = 1; i < points.length; i++) {
          ctx.lineTo(
            points[i].x * canvas.width,
            points[i].y * canvas.height
          )
        }
        ctx.stroke()
      }
    }

    if (object.kind === 'text') {
      ctx.globalCompositeOperation = 'source-over'
      ctx.font = `600 ${Math.max(14, object.size || 22) * ratio}px Arial`
      ctx.textBaseline = 'top'
      ctx.fillText(
        object.text || '',
        object.x * canvas.width,
        object.y * canvas.height
      )
    }

    if (object.kind === 'shape') {
      ctx.globalCompositeOperation = 'source-over'

      const x1 = object.start.x * canvas.width
      const y1 = object.start.y * canvas.height
      const x2 = object.end.x * canvas.width
      const y2 = object.end.y * canvas.height

      ctx.beginPath()

      if (object.shape === 'line') {
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
      }

      if (object.shape === 'rectangle') {
        ctx.strokeRect(x1, y1, x2 - x1, y2 - y1)
      }

      if (object.shape === 'circle') {
        const cx = (x1 + x2) / 2
        const cy = (y1 + y2) / 2
        const radius = Math.sqrt(
          Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2)
        ) / 2
        ctx.arc(cx, cy, radius, 0, Math.PI * 2)
        ctx.stroke()
      }

      if (object.shape === 'arrow') {
        const angle = Math.atan2(y2 - y1, x2 - x1)
        const headLength = 13 * ratio

        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()

        ctx.beginPath()
        ctx.moveTo(x2, y2)
        ctx.lineTo(
          x2 - headLength * Math.cos(angle - Math.PI / 6),
          y2 - headLength * Math.sin(angle - Math.PI / 6)
        )
        ctx.moveTo(x2, y2)
        ctx.lineTo(
          x2 - headLength * Math.cos(angle + Math.PI / 6),
          y2 - headLength * Math.sin(angle + Math.PI / 6)
        )
        ctx.stroke()
      }
    }

    ctx.restore()
  }

  function redessiner() {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    objectsRef.current.forEach(object => {
      dessinerObjet(ctx, object, canvas)
    })

    if (previewRef.current) {
      dessinerObjet(ctx, previewRef.current, canvas)
    }
  }

  function obtenirPoint(event) {
    const rect = canvasRef.current.getBoundingClientRect()

    return {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
    }
  }

  function ajouterObjet(object) {
    objectsRef.current = [...objectsRef.current, object].slice(-250)
    redoRef.current = []
    actualiserHistorique()
    redessiner()
    envoyerEtat()
    sauvegarderTableau()
  }

  function commencerDessin(event) {
    if (event.button !== 0 && event.pointerType === 'mouse') return

    event.preventDefault()

    const canvas = canvasRef.current
    if (!canvas) return

    const point = obtenirPoint(event)

    if (tool === 'text') {
      const value = textValue.trim()
      if (!value) return

      ajouterObjet({
        id: `${selfIdRef.current}-${Date.now()}-${Math.random()}`,
        kind: 'text',
        text: value,
        x: point.x,
        y: point.y,
        color,
        size: Math.max(16, width * 6),
      })

      setTextValue('')
      setTool('pen')
      return
    }

    canvas.setPointerCapture(event.pointerId)

    if (tool === 'shape') {
      activeRef.current = { mode: 'shape', pointerId: event.pointerId }
      previewRef.current = {
        id: `${selfIdRef.current}-${Date.now()}-${Math.random()}`,
        kind: 'shape',
        shape,
        start: point,
        end: point,
        color,
        width,
      }
      redessiner()
      return
    }

    const object = {
      id: `${selfIdRef.current}-${Date.now()}-${Math.random()}`,
      kind: tool === 'eraser' ? 'eraser' : 'pen',
      color,
      width,
      points: [point],
    }

    objectsRef.current = [...objectsRef.current, object].slice(-250)
    redoRef.current = []
    activeRef.current = {
      mode: 'stroke',
      pointerId: event.pointerId,
      object,
    }

    actualiserHistorique()
    redessiner()
    envoyer('stroke-start', { object })
  }

  function continuerDessin(event) {
    const active = activeRef.current
    if (!active) return

    event.preventDefault()
    const point = obtenirPoint(event)

    if (active.mode === 'shape') {
      if (!previewRef.current) return
      previewRef.current = { ...previewRef.current, end: point }
      redessiner()
      return
    }

    if (active.mode === 'stroke') {
      const object = active.object
      const previous = object.points[object.points.length - 1]
      object.points.push(point)

      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')

      if (ctx && canvas) {
        dessinerObjet(ctx, {
          ...object,
          points: [previous, point],
        }, canvas)
      }

      envoyer('stroke-point', {
        objectId: object.id,
        point,
      })
    }
  }

  function terminerDessin(event) {
    const active = activeRef.current
    if (!active) return

    if (active.mode === 'shape' && previewRef.current) {
      objectsRef.current = [
        ...objectsRef.current,
        previewRef.current,
      ].slice(-250)

      previewRef.current = null
      redoRef.current = []
      actualiserHistorique()
      redessiner()
      envoyerEtat()
      sauvegarderTableau()
    }

    if (active.mode === 'stroke') {
      envoyer('stroke-end', { objectId: active.object.id })
      sauvegarderTableau()
    }

    activeRef.current = null

    const canvas = canvasRef.current
    try {
      if (canvas?.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId)
      }
    } catch {
      // Le pointeur peut déjà avoir été libéré par le navigateur.
    }
  }

  function annuler() {
    if (!objectsRef.current.length) return

    const object = objectsRef.current[objectsRef.current.length - 1]
    objectsRef.current = objectsRef.current.slice(0, -1)
    redoRef.current = [...redoRef.current, object].slice(-250)

    actualiserHistorique()
    redessiner()
    envoyerEtat()
    sauvegarderTableau()
  }

  function retablir() {
    if (!redoRef.current.length) return

    const object = redoRef.current[redoRef.current.length - 1]
    redoRef.current = redoRef.current.slice(0, -1)
    objectsRef.current = [...objectsRef.current, object].slice(-250)

    actualiserHistorique()
    redessiner()
    envoyerEtat()
    sauvegarderTableau()
  }

  function effacerTableau() {
    objectsRef.current = []
    redoRef.current = []
    activeRef.current = null
    previewRef.current = null

    actualiserHistorique()
    redessiner()
    envoyerEtat()
    sauvegarderTableau()
  }

  function recevoir(payload) {
    if (!payload || payload.from === selfIdRef.current) return
    if (payload.to && payload.to !== selfIdRef.current) return

    if (payload.type === 'request-state') {
      envoyer('board-state', {
        objects: objectsRef.current.slice(-250),
      }, payload.from)
      return
    }

    if (payload.type === 'board-state') {
      objectsRef.current = (payload.objects || []).slice(-250)
      redoRef.current = []
      actualiserHistorique()
      redessiner()
      return
    }

    if (payload.type === 'stroke-start') {
      const object = payload.object
      if (!object || objectsRef.current.some(item => item.id === object.id)) return

      objectsRef.current = [...objectsRef.current, object].slice(-250)
      redoRef.current = []
      actualiserHistorique()
      redessiner()
      return
    }

    if (payload.type === 'stroke-point') {
      const object = objectsRef.current.find(item => item.id === payload.objectId)
      if (!object || !payload.point) return

      object.points.push(payload.point)
      redessiner()
      return
    }

    if (payload.type === 'stroke-end') {
      sauvegarderTableau()
    }
  }

  useEffect(() => {
    if (!classId || !userId) return

    let actif = true
    loadedRef.current = false

    const channel = supabase
      .channel(`iq-whiteboard-${classId}`, {
        config: { broadcast: { self: false } },
      })
      .on('broadcast', { event: 'board' }, ({ payload }) => {
        if (actif) recevoir(payload)
      })
      .subscribe(status => {
        if (actif && status === 'SUBSCRIBED') {
          chargerTableau()
            .then(() => {
              if (actif) envoyer('request-state')
            })
            .catch(error => {
              console.error('IQ Tableau - chargement :', error)
              if (actif) {
                setSaveStatus('Impossible de charger le tableau. Vérifie Supabase.')
              }
            })
        }
      })

    channelRef.current = channel

    return () => {
      actif = false
      channelRef.current = null
      supabase.removeChannel(channel)
    }
  }, [classId, userId])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ajuster = () => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return

      const ratio = window.devicePixelRatio || 1
      canvas.width = Math.round(rect.width * ratio)
      canvas.height = Math.round(rect.height * ratio)
      redessiner()
    }

    const observer = new ResizeObserver(ajuster)
    observer.observe(canvas)
    ajuster()

    return () => observer.disconnect()
  }, [])

  return (
    <section className="iq-whiteboard">
      <div className="iq-whiteboard-heading">
        <div>
          <h3>Tableau blanc interactif</h3>
          <p>Un espace de travail partagé pour les cours et les exercices.</p>
        </div>
      </div>

      <div className="iq-whiteboard-toolbar">
        <div className="iq-board-tools" aria-label="Outils de dessin">
          <button type="button" className={tool === 'pen' ? 'active' : ''} onClick={() => setTool('pen')}>
            Stylo
          </button>
          <button type="button" className={tool === 'eraser' ? 'active' : ''} onClick={() => setTool('eraser')}>
            Gomme
          </button>
          <button type="button" className={tool === 'text' ? 'active' : ''} onClick={() => setTool('text')}>
            Texte
          </button>
          <button type="button" className={tool === 'shape' ? 'active' : ''} onClick={() => setTool('shape')}>
            Formes
          </button>
        </div>

        {tool === 'shape' && (
          <label>
            Forme
            <select value={shape} onChange={event => setShape(event.target.value)}>
              <option value="line">Ligne</option>
              <option value="rectangle">Rectangle</option>
              <option value="circle">Cercle</option>
              <option value="arrow">Flèche</option>
            </select>
          </label>
        )}

        {tool === 'text' && (
          <label className="iq-board-text-label">
            Texte à placer
            <input
              type="text"
              value={textValue}
              onChange={event => setTextValue(event.target.value)}
              placeholder="Écris puis clique sur le tableau"
              maxLength={180}
            />
          </label>
        )}

        <label>
          Couleur
          <input
            type="color"
            value={color}
            onChange={event => setColor(event.target.value)}
          />
        </label>

        <label>
          Épaisseur
          <input
            type="range"
            min="1"
            max="12"
            value={width}
            onChange={event => setWidth(Number(event.target.value))}
          />
        </label>

        <div className="iq-board-history">
          <button type="button" onClick={annuler} disabled={!canUndo}>
            Annuler
          </button>
          <button type="button" onClick={retablir} disabled={!canRedo}>
            Rétablir
          </button>
          <button type="button" className="iq-board-clear" onClick={effacerTableau}>
            Tout effacer
          </button>
        </div>
      </div>

      <div className="iq-whiteboard-canvas-wrap">
        <canvas
          ref={canvasRef}
          className="iq-whiteboard-canvas"
          aria-label="Tableau blanc interactif"
          onPointerDown={commencerDessin}
          onPointerMove={continuerDessin}
          onPointerUp={terminerDessin}
          onPointerCancel={terminerDessin}
        />
      </div>

      <p className="iq-whiteboard-save-status" role="status">
        {saveStatus}
      </p>

      <p className="iq-whiteboard-note">
        Choisis un outil puis dessine ou place ton texte sur le tableau.
        Les actions sont partagées avec les participants connectés.
        Les modifications sont enregistrées dans le tableau de la classe.
      </p>
    </section>
  )
}