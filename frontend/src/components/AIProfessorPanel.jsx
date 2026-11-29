import { useEffect, useRef, useState } from 'react'
import { analyserMotEnVisemes } from '../utils/visemesFrancais'
import { supabase } from '../lib/supabase'

export default function AIProfessorPanel({ classId, onSpeakingChange, onAnswer, matiere, lecon, niveau, mode }) {
  const [question, setQuestion] = useState('')
  const [passage, setPassage] = useState('')
  const [listening, setListening] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [serviceMode, setServiceMode] = useState('unknown')
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Bonjour ! Je suis IQ Professeur IA. Tu pourras me demander des explications, poser des questions et réviser tes leçons ici.'
    }
  ])

  const recognitionRef = useRef(null)
  const [speaking, setSpeaking] = useState(false)
  const speechRef = useRef(null)

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop()
      window.speechSynthesis?.cancel()
      setSpeaking(false)
      onSpeakingChange?.(false, 0)
    }
  }, [onSpeakingChange])

  function demarrerEcoute() {
    setError('')

    const Recognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition

    if (!Recognition) {
      setError(
        'La reconnaissance vocale n’est pas disponible dans ce navigateur. Tu peux utiliser la saisie écrite.'
      )
      return
    }

    try {
      const recognition = new Recognition()

      recognition.lang = 'fr-FR'
      recognition.continuous = false
      recognition.interimResults = false

      recognition.onstart = () => setListening(true)

      recognition.onresult = event => {
        const transcript = Array.from(event.results)
          .map(result => result[0].transcript)
          .join(' ')

        setQuestion(current =>
          current ? `${current} ${transcript}` : transcript
        )
      }

      recognition.onerror = event => {
        setError(
          event.error === 'not-allowed'
            ? 'Autorise le microphone dans ton navigateur.'
            : 'La reconnaissance vocale a rencontré un problème.'
        )
      }

      recognition.onend = () => setListening(false)

      recognitionRef.current = recognition
      recognition.start()
    } catch (err) {
      setListening(false)
      setError('Impossible de démarrer le microphone.')
      console.error('IQ Professeur IA :', err)
    }
  }

  function arreterEcoute() {
    recognitionRef.current?.stop()
    setListening(false)
  }


  async function demanderExplication(texte, lireAutomatiquement = false) {
    if (isLoading) return

    setError('')
    setIsLoading(true)

    try {
      const { data, error: invokeError } =
        await supabase.functions.invoke('iq-professeur', {
          body: {
            question: texte,
            niveau: niveau || '',
            mode: mode || 'explication',
            matiere: matiere || '',
            lecon: lecon || ''
          }
        })

      if (invokeError) throw invokeError

      if (!data?.answer) {
        throw new Error(
          data?.error || "Le professeur IA n'a pas retourné de réponse."
        )
      }

      setServiceMode(data.mode === 'demo' ? 'demo' : 'live')
      onAnswer?.(data.answer)

      setMessages(current => [
        ...current,
        { role: 'user', text: texte },
        { role: 'assistant', text: data.answer }
      ])

      setQuestion('')
      setPassage('')

      if (lireAutomatiquement) {
        if (window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined') {
          parlerTexte(data.answer)
        } else {
          setError("La synthèse vocale n'est pas disponible sur ce navigateur.")
        }
      }

    } catch (err) {
      console.error('Erreur IQ Professeur IA :', err)

      let message = "Impossible de contacter le professeur IA."

      if (err?.context && typeof err.context.clone === 'function') {
        const details = await err.context.clone()
          .json()
          .catch(() => null)

        if (details?.error) {
          message = details.error
        }
      } else if (err?.message) {
        message = err.message
      }

      setError(message)

    } finally {
      setIsLoading(false)
    }
  }

  async function envoyerQuestion(event) {
    event.preventDefault()

    const texte = [
      question.trim(),
      passage.trim() ? `Passage à expliquer : ${passage.trim()}` : ''
    ].filter(Boolean).join('\n\n')

    if (!texte) {
      setError('Écris une question ou indique un passage incompris.')
      return
    }

    await demanderExplication(texte)
  }

  async function faireParlerProfesseur() {
    if (!matiere?.trim() || !lecon?.trim()) {
      setError('Choisis une matière et renseigne le titre de la leçon au tableau.')
      return
    }

    // Débloquer la synthèse vocale dès le clic de l'utilisateur.
    // Initialiser la synthèse vocale sans phrase audible.
    if (window.speechSynthesis &&
        typeof SpeechSynthesisUtterance !== 'undefined') {
      window.speechSynthesis.cancel()

      const amorcageVocal = new SpeechSynthesisUtterance('Bonjour.')
      amorcageVocal.lang = 'fr-FR'
      amorcageVocal.volume = 0

      window.speechSynthesis.speak(amorcageVocal)
    }

    const texte = `Tu es IQ Professeur IA, un enseignant pédagogique qui donne un cours en français.

Prépare une véritable explication orale sur cette leçon :
Matière : ${matiere}
Titre de la leçon : ${lecon}

Organise ton explication comme un professeur en classe :
1. Présente simplement le sujet et son importance.
2. Explique les notions essentielles progressivement.
3. Donne des exemples concrets et faciles à comprendre.
4. Si la matière le permet, présente les formules ou règles importantes et explique leurs symboles.
5. Termine par un petit résumé et une question de vérification.

Adapte le vocabulaire à un élève de lycée. Sois clair, précis et pédagogique. Ne prétends pas écrire au tableau si tu ne disposes pas de cette fonction.`

    await demanderExplication(texte, true)
  }

  function parlerTexte(texte) {
    if (!texte || !window.speechSynthesis ||
        typeof SpeechSynthesisUtterance === 'undefined') {
      setError('La lecture vocale n’est pas disponible.')
      return
    }

    window.speechSynthesis.cancel()
    setError('')

    const utterance = new SpeechSynthesisUtterance(texte)
    utterance.lang = 'fr-FR'
    utterance.rate = 0.95
    const nombreMots = texte.trim().split(/\s+/).length
    const dureeEstimee = Math.max(1, (nombreMots / 150) * 60)

    const voixDisponibles = window.speechSynthesis.getVoices()

    const voixHenri = voixDisponibles.find(voix =>
      voix.name.includes('Microsoft Henri')
    )

    const voixFrancaise = voixHenri ||
      voixDisponibles.find(voix => /^fr[-_]FR$/i.test(voix.lang))

    if (voixFrancaise) {
      utterance.voice = voixFrancaise
      console.log('IQ Professeur : voix sélectionnée :', voixFrancaise.name)
    } else {
      console.warn('IQ Professeur : aucune voix française disponible.')
    }
    utterance.onstart = () => {
      setSpeaking(true)
      onSpeakingChange?.(true, dureeEstimee, {
        type: 'start',
        elapsedTime: 0
      })
    }

    // Transmission de chaque mot prononcé à l'avatar.
    utterance.onboundary = event => {
      if (event.name !== 'word') return

      const texteRestant = texte.slice(event.charIndex)
      const mot = texteRestant.match(/^[\p{L}\p{M}'’-]+/u)?.[0] || ''
      const visemes = analyserMotEnVisemes(mot)

      console.log('[IQ VOIX] Mot analyse :', {
        mot,
        visemes,
        elapsedTime: event.elapsedTime,
        charIndex: event.charIndex
      })

      onSpeakingChange?.(true, dureeEstimee, {
        type: 'word',
        mot,
        visemes,
        charIndex: event.charIndex,
        elapsedTime: event.elapsedTime
      })
    }
    utterance.onend = () => {
      setSpeaking(false)
      speechRef.current = null
      onSpeakingChange?.(false, 0, {
        type: 'end'
      })
    }

    utterance.onerror = event => {
      setSpeaking(false)
      speechRef.current = null
      onSpeakingChange?.(false, 0, {
        type: 'end'
      })

      if (event.error !== 'canceled' && event.error !== 'interrupted') {
        setError('La lecture vocale a rencontré un problème.')
      }
    }

    speechRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }

  function lireReponse() {
    const lastAnswer = [...messages]
      .reverse()
      .find(message => message.role === 'assistant')

    if (!lastAnswer) {
      setError('Aucune réponse à lire pour le moment.')
      return
    }

    parlerTexte(lastAnswer.text)
  }

  function arreterLecture() {
    window.speechSynthesis?.cancel()
    speechRef.current = null
    setSpeaking(false)
    onSpeakingChange?.(false, 0, { type: 'end' })
  }

  return (
    <section className="iq-ai-panel" data-class-id={classId}>
      <div className="iq-ai-header">
        <div className="iq-ai-avatar">IA</div>

        <div>
          <h3>IQ Professeur IA</h3>
          <p>Ton assistant pédagogique intelligent</p>
        </div>

        <span className="iq-ai-status">
          {serviceMode === 'demo' ? 'Démonstration' : isLoading ? 'Réponse en cours…' : serviceMode === 'live' ? 'IA active' : 'Prêt'}
        </span>
      </div>

      {serviceMode === 'demo' && (
        <div className="iq-ai-demo-notice" role="status">
          Mode démonstration : les réponses affichées sont simulées et ne sont pas générées par un moteur IA.
        </div>
      )}

      <div className="iq-ai-intro">
        <strong>Tu n'as pas compris une partie du cours ?</strong>
        <p>
          Pose ta question, parle au professeur ou indique
          le passage que tu souhaites comprendre.
        </p>
      </div>

      <form className="iq-ai-form" onSubmit={envoyerQuestion}>
        <label htmlFor="iq-ai-passage">
          Passage du cours incompris
        </label>

        <textarea
          id="iq-ai-passage"
          value={passage}
          onChange={event => setPassage(event.target.value)}
          placeholder="Colle ici une formule, une définition ou un passage du cours..."
          rows={3}
          maxLength={3000}
        />

        <label htmlFor="iq-ai-question">
          Ta question
        </label>

        <textarea
          id="iq-ai-question"
          value={question}
          onChange={event => setQuestion(event.target.value)}
          placeholder="Exemple : Explique-moi cette formule avec un exemple simple..."
          rows={3}
          maxLength={3000}
        />

        <div className="iq-ai-actions">
          <button
            type="button"
            className={listening ? 'iq-ai-mic listening' : 'iq-ai-mic'}
            onClick={listening ? arreterEcoute : demarrerEcoute}
          >
            {listening ? '■ Arrêter le micro' : '🎙 Parler'}
          </button>

          <button type="submit" className="iq-ai-send">
            Envoyer la question
          </button>
        </div>
      </form>

      {error && (
        <p className="iq-ai-error" role="alert">
          {error}
        </p>
      )}

      <div className="iq-ai-conversation">
        <div className="iq-ai-conversation-heading">
          <h4>Conversation pédagogique</h4>

          <button
            type="button"
            className="iq-ai-lesson-speak"
            onClick={faireParlerProfesseur}
            disabled={isLoading || !matiere?.trim() || !lecon?.trim()}
          >
            {isLoading ? 'Préparation du cours…' : '🎓 Faire parler le professeur'}
          </button>

          <button type="button" onClick={lireReponse}>
            🔊 Lire la réponse
          </button>
          <button
            type="button"
            className="iq-ai-stop"
            onClick={arreterLecture}
            disabled={!speaking}
          >
            ⏹ Arrêter
          </button>
          <span className="iq-ai-speaking" aria-live="polite">
            {speaking ? 'Lecture en cours…' : 'Lecture arrêtée'}
          </span>
        </div>

        <div className="iq-ai-messages" aria-live="polite">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`iq-ai-message ${message.role}`}
            >
              <strong>
                {message.role === 'assistant'
                  ? 'IQ Professeur IA'
                  : 'Élève'}
              </strong>

              <p>{message.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="iq-ai-future">
        <h4>Apprentissage intelligent</h4>

        <div className="iq-ai-feature-grid">
          <div>🧠 Explications adaptées</div>
          <div>✍️ Démonstrations au tableau</div>
          <div>📝 Quiz après le cours</div>
          <div>✅ Correction des réponses</div>
          <div>👥 Questions collectives</div>
          <div>📊 Suivi de compréhension</div>
        </div>

        <p>
          Ces fonctions seront activées progressivement
          avec le moteur IA sécurisé.
        </p>
      </div>
    </section>
  )
}

