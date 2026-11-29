import { useState } from 'react'
import AIProfessorPanel from './AIProfessorPanel'

const NIVEAUX = [
  { value: 'college', label: 'Collège' },
  { value: 'lycee', label: 'Lycée' },
  { value: 'universite', label: 'Université' },
  { value: 'autre', label: 'Autre niveau' },
]

const MODES = [
  { value: 'explication', label: 'Expliquer un cours' },
  { value: 'exercice', label: 'Résoudre un exercice' },
  { value: 'revision', label: 'Réviser une leçon' },
  { value: 'preparation', label: 'Préparer une leçon' },
]

export default function IQAI() {
  const [niveau, setNiveau] = useState('lycee')
  const [mode, setMode] = useState('explication')
  const [matiere, setMatiere] = useState('')
  const [lecon, setLecon] = useState('')

  return (
    <main className="iq-ai-page">
      <header className="iq-ai-page-header">
        <div className="iq-ai-page-icon" aria-hidden="true">🧠</div>
        <div>
          <span className="iq-ai-page-label">IQ EDUCATION · INTELLIGENCE ARTIFICIELLE</span>
          <h1>IQ AI</h1>
          <p>Comprends tes cours, pose tes questions et révise avec un assistant pédagogique.</p>
        </div>
      </header>

      <section className="iq-ai-page-lesson">
        <div>
          <h2>Personnaliser ton apprentissage</h2>
          <p>Ces informations aident le professeur à adapter ses explications à ton programme.</p>
        </div>

        <div className="iq-ai-page-fields iq-ai-context-fields">
          <label>
            Niveau scolaire
            <select value={niveau} onChange={event => setNiveau(event.target.value)}>
              {NIVEAUX.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          <label>
            Type d’aide
            <select value={mode} onChange={event => setMode(event.target.value)}>
              {MODES.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          <label>
            Matière
            <input type="text" value={matiere} onChange={event => setMatiere(event.target.value)} placeholder="Ex. : Mathématiques" maxLength={100} />
          </label>
          <label>
            Leçon ou chapitre
            <input type="text" value={lecon} onChange={event => setLecon(event.target.value)} placeholder="Ex. : Les fonctions" maxLength={200} />
          </label>
        </div>
      </section>

      <AIProfessorPanel niveau={niveau} mode={mode} matiere={matiere} lecon={lecon} />

      <p className="iq-ai-page-note">
        Les réponses dépendent du moteur IA configuré sur IQ Education. La lecture vocale utilise les fonctions disponibles dans ton navigateur.
      </p>
    </main>
  )
}
