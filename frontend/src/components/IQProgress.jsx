import { useMemo, useState } from 'react'
import './IQProgress.css'

const ACADEMY_KEY = 'iq-academy-learning-v1'
const CAREER_KEY = 'iq-career-roadmap-progress'
const CAREER_DATES_KEY = 'iq-career-roadmap-completed-at'
const OBJECTIVES_KEY = 'iq-progress-objectives-v1'

const COURSE_INFO = {
  'web-basics': { title: 'Créer son premier site web', lessons: 6, domain: 'Informatique' },
  'math-method': { title: 'Méthodes essentielles en mathématiques', lessons: 5, domain: 'Mathématiques' },
  'physics-lab': { title: 'Comprendre les bases de la physique', lessons: 4, domain: 'Physique' },
  'study-skills': { title: 'Apprendre à apprendre', lessons: 4, domain: 'Méthodologie' },
}

function readObject(key) {
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || '{}')
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

function readObjectives() {
  try {
    const value = JSON.parse(window.localStorage.getItem(OBJECTIVES_KEY) || '[]')
    return Array.isArray(value) ? value.filter(item => item && typeof item.text === 'string') : []
  } catch {
    return []
  }
}

function formatDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date inconnue'
    : date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
}

export default function IQProgress() {
  const [academy] = useState(() => readObject(ACADEMY_KEY))
  const [career] = useState(() => readObject(CAREER_KEY))
  const [careerDates] = useState(() => readObject(CAREER_DATES_KEY))
  const [objectives, setObjectives] = useState(readObjectives)
  const [newObjective, setNewObjective] = useState('')

  const courseRows = useMemo(() => Object.entries(academy)
    .filter(([id, value]) => COURSE_INFO[id] && value && value.enrolled)
    .map(([id, value]) => {
      const info = COURSE_INFO[id]
      const done = Math.min(info.lessons, Math.max(0, Number(value.lessonIndex) || 0))
      return { id, ...info, done, percent: Math.round(done / info.lessons * 100), completed: Boolean(value.completed) }
    }), [academy])

  const careerRows = useMemo(() => Object.entries(career)
    .filter(([, steps]) => Array.isArray(steps))
    .map(([id, steps]) => ({
      id,
      done: steps.filter(Boolean).length,
      total: 3,
      completed: steps.filter(Boolean).length === 3,
    })), [career])

  const completedCourses = courseRows.filter(course => course.completed).length
  const completedCareer = careerRows.filter(item => item.completed).length
  const totalSteps = courseRows.reduce((sum, item) => sum + item.lessons, 0) +
    careerRows.reduce((sum, item) => sum + item.total, 0)
  const doneSteps = courseRows.reduce((sum, item) => sum + item.done, 0) +
    careerRows.reduce((sum, item) => sum + item.done, 0)
  const overall = totalSteps ? Math.round(doneSteps / totalSteps * 100) : 0
  const activity = Object.entries(careerDates)
    .filter(([, date]) => typeof date === 'string' && !Number.isNaN(new Date(date).getTime()))
    .map(([id, date]) => ({ id, date }))
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  function saveObjectives(next) {
    setObjectives(next)
    try {
      window.localStorage.setItem(OBJECTIVES_KEY, JSON.stringify(next))
    } catch (error) {
      console.warn('IQ Progress : sauvegarde locale indisponible.', error)
    }
  }

  function addObjective(event) {
    event.preventDefault()
    const text = newObjective.trim()
    if (!text) return
    saveObjectives([...objectives, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, text, done: false }])
    setNewObjective('')
  }

  function toggleObjective(id) {
    saveObjectives(objectives.map(item => item.id === id ? { ...item, done: !item.done } : item))
  }

  function deleteObjective(id) {
    saveObjectives(objectives.filter(item => item.id !== id))
  }

  return (
    <section className="iq-progress">
      <header className="iq-progress-hero">
        <div>
          <span className="iq-progress-eyebrow">IQ ÉDUCATION · TABLEAU DE BORD</span>
          <h1>IQ Progress</h1>
          <p>Visualise tes apprentissages, mesure tes avancées et organise tes prochains objectifs.</p>
        </div>
        <div className="iq-progress-hero-icon" aria-hidden="true">📈</div>
      </header>

      <div className="iq-progress-overview">
        <article className="iq-progress-main-stat">
          <div className="iq-progress-stat-heading"><span>Progression globale enregistrée</span><strong>{overall}%</strong></div>
          <div className="iq-progress-track"><span style={{ width: `${overall}%` }} /></div>
          <p>{doneSteps} étape(s) validée(s) sur {totalSteps} étape(s) suivie(s)</p>
        </article>
        <article className="iq-progress-stat"><strong>{courseRows.length}</strong><span>Formations commencées</span></article>
        <article className="iq-progress-stat"><strong>{completedCourses}</strong><span>Formations terminées</span></article>
        <article className="iq-progress-stat"><strong>{completedCareer}</strong><span>Parcours métiers terminés</span></article>
      </div>

      <div className="iq-progress-columns">
        <section className="iq-progress-panel">
          <div className="iq-progress-section-heading">
            <div><span className="iq-progress-kicker">IQ ACADEMY</span><h2>Mes formations</h2></div>
            <span className="iq-progress-count">{courseRows.length}</span>
          </div>
          {courseRows.length ? <div className="iq-progress-list">
            {courseRows.map(course => (
              <article className="iq-progress-item" key={course.id}>
                <div className="iq-progress-item-heading">
                  <div><strong>{course.title}</strong><span>{course.domain}</span></div>
                  <b>{course.percent}%</b>
                </div>
                <div className="iq-progress-track"><span style={{ width: `${course.percent}%` }} /></div>
                <small>{course.done} / {course.lessons} modules validés · {course.completed ? 'Terminée' : 'En cours'}</small>
              </article>
            ))}
          </div> : <p className="iq-progress-empty">Aucune formation commencée. Tes activités apparaîtront ici lorsque tu commenceras un cours dans IQ Academy.</p>}
        </section>

        <section className="iq-progress-panel">
          <div className="iq-progress-section-heading">
            <div><span className="iq-progress-kicker">IQ CAREER</span><h2>Mes parcours métiers</h2></div>
            <span className="iq-progress-count">{careerRows.length}</span>
          </div>
          {careerRows.length ? <div className="iq-progress-list">
            {careerRows.map((item, index) => (
              <article className="iq-progress-item" key={item.id}>
                <div className="iq-progress-item-heading">
                  <div><strong>Parcours métier {index + 1}</strong><span>Identifiant : {item.id}</span></div>
                  <b>{Math.round(item.done / item.total * 100)}%</b>
                </div>
                <div className="iq-progress-track"><span style={{ width: `${item.done / item.total * 100}%` }} /></div>
                <small>{item.done} / {item.total} étapes validées · {item.completed ? 'Terminé' : 'En cours'}</small>
              </article>
            ))}
          </div> : <p className="iq-progress-empty">Aucun parcours métier commencé. Les étapes cochées dans IQ Career seront récapitulées ici.</p>}
        </section>
      </div>

      <section className="iq-progress-panel iq-progress-objectives">
        <div className="iq-progress-section-heading">
          <div><span className="iq-progress-kicker">PLAN PERSONNEL</span><h2>Mes objectifs d’apprentissage</h2></div>
          <span className="iq-progress-count">{objectives.filter(item => item.done).length}/{objectives.length}</span>
        </div>
        <form className="iq-progress-objective-form" onSubmit={addObjective}>
          <label className="iq-progress-sr-only" htmlFor="iq-progress-new-objective">Nouvel objectif</label>
          <input id="iq-progress-new-objective" value={newObjective} onChange={event => setNewObjective(event.target.value)} maxLength={120} placeholder="Ex. : terminer le cours de mathématiques" />
          <button type="submit" disabled={!newObjective.trim()}>Ajouter un objectif</button>
        </form>
        {objectives.length ? <ul className="iq-progress-objective-list">
          {objectives.map(item => (
            <li key={item.id}>
              <label><input type="checkbox" checked={Boolean(item.done)} onChange={() => toggleObjective(item.id)} /><span className={item.done ? 'is-done' : ''}>{item.text}</span></label>
              <button type="button" onClick={() => deleteObjective(item.id)} aria-label={`Supprimer l’objectif ${item.text}`}>Supprimer</button>
            </li>
          ))}
        </ul> : <p className="iq-progress-empty">Ajoute tes objectifs pour organiser tes prochaines étapes d’apprentissage.</p>}
      </section>

      <section className="iq-progress-panel iq-progress-history">
        <div className="iq-progress-section-heading">
          <div><span className="iq-progress-kicker">ACTIVITÉ</span><h2>Historique des parcours terminés</h2></div>
          <span className="iq-progress-count">{activity.length}</span>
        </div>
        {activity.length ? <ul>
          {activity.map(item => <li key={item.id}><span className="iq-progress-history-mark">✓</span><div><strong>Parcours métier terminé</strong><span>{item.id}</span></div><time dateTime={item.date}>{formatDate(item.date)}</time></li>)}
        </ul> : <p className="iq-progress-empty">Les parcours métiers terminés dans IQ Career apparaîtront ici avec leur date de validation. IQ Academy ne conserve pas encore de date de fin par formation.</p>}
      </section>

      <p className="iq-progress-note">Les statistiques sont calculées à partir des données locales d’IQ Academy et d’IQ Career sur cet appareil. Elles ne représentent pas encore un relevé synchronisé avec Supabase.</p>
    </section>
  )
}
