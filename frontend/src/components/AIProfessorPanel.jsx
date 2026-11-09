import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function AIProfessorPanel({ classId }) {
  const [question, setQuestion] = useState('')
  const [passage, setPassage] = useState('')
  const [listening, setListening] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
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
    }
  }, [])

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

  async function envoyerQuestion(event) {
    event.preventDefault()

    if (isLoading) return

    const texte = [
      question.trim(),
      passage.trim() ? `Passage à expliquer : ${passage.trim()}` : ''
    ].filter(Boolean).join('\n\n')

    if (!texte) {
      setError('Écris une question ou indique un passage incompris.')
      return
    }

    setError('')
    setIsLoading(true)

    try {
      const { data, error: invokeError } =
        await supabase.functions.invoke('iq-professeur', {
          body: {
            question: texte
          }
        })

      if (invokeError) {
        throw invokeError
      }

      if (!data?.answer) {
        throw new Error(
          data?.error || "Le professeur IA n'a pas retourné de réponse."
        )
      }

      setMessages(current => [
        ...current,
        { role: 'user', text: texte },
        { role: 'assistant', text: data.answer }
      ])

      setQuestion('')
      setPassage('')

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

  function lireReponse() {
    const lastAnswer = [...messages]
      .reverse()
      .find(message => message.role === 'assistant')

    if (!lastAnswer || !window.speechSynthesis) {
      setError('La lecture vocale n’est pas disponible.')
      return
    }

    window.speechSynthesis.cancel()
    setError('')

    const utterance = new SpeechSynthesisUtterance(lastAnswer.text)
    utterance.lang = 'fr-FR'
    utterance.rate = 0.95

    utterance.onstart = () => setSpeaking(true)

    utterance.onend = () => {
      setSpeaking(false)
      speechRef.current = null
    }

    utterance.onerror = event => {
      setSpeaking(false)
      speechRef.current = null

      if (event.error !== 'canceled' && event.error !== 'interrupted') {
        setError('La lecture vocale a rencontré un problème.')
      }
    }

    speechRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }

  function arreterLecture() {
    window.speechSynthesis?.cancel()
    speechRef.current = null
    setSpeaking(false)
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
          Préparation
        </span>
      </div>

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