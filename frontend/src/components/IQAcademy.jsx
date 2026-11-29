import { useMemo, useState } from 'react'
import './IQAcademy.css'

const COURSES = [
  { id: 'web-basics', title: 'Créer son premier site web', domain: 'Informatique', level: 'Débutant', description: 'Découvrir les bases du Web et construire une première page.', objectives: ['Comprendre HTML et CSS', 'Structurer une page', 'Publier un mini-projet'], lessons: [
    { title: 'Le Web et ses outils', content: 'Découvre le navigateur, les fichiers et le rôle de HTML et CSS.' },
    { title: 'Première page HTML', content: 'Construis une page avec un titre, des paragraphes et des liens.' },
    { title: 'Organiser le contenu', content: 'Utilise les éléments HTML adaptés pour structurer une page.' },
    { title: 'Découvrir CSS', content: 'Applique couleurs, espacements et typographie.' },
    { title: 'Mise en page responsive', content: 'Adapte ton interface aux écrans de téléphone et d’ordinateur.' },
    { title: 'Mini-projet final', content: 'Rassemble tes acquis dans une page personnelle simple.' }
  ]},
  { id: 'math-method', title: 'Méthodes essentielles en mathématiques', domain: 'Mathématiques', level: 'Lycée', description: 'Renforcer le raisonnement, les calculs et la résolution de problèmes.', objectives: ['Organiser une démarche', 'Vérifier les résultats', 'Rédiger une solution claire'], lessons: [
    { title: 'Lire un énoncé', content: 'Repère les données, les inconnues et la question posée.' },
    { title: 'Choisir une méthode', content: 'Relie les informations aux propriétés et formules utiles.' },
    { title: 'Calculer avec rigueur', content: 'Présente les étapes et garde les unités lorsque nécessaire.' },
    { title: 'Vérifier son résultat', content: 'Contrôle la cohérence et teste les conditions de validité.' },
    { title: 'Rédiger une solution', content: 'Explique le raisonnement de façon structurée.' }
  ]},
  { id: 'physics-lab', title: 'Comprendre les bases de la physique', domain: 'Physique', level: 'Lycée', description: 'Relier observations, grandeurs physiques et modèles.', objectives: ['Identifier les grandeurs', 'Utiliser les unités', 'Interpréter une expérience'], lessons: [
    { title: 'Grandeurs et unités', content: 'Distingue grandeur, symbole et unité du système international.' },
    { title: 'Mesure et précision', content: 'Comprends la mesure, l’incertitude et les chiffres significatifs.' },
    { title: 'Modéliser un phénomène', content: 'Utilise une relation physique pour décrire une situation.' },
    { title: 'Analyser une expérience', content: 'Compare les observations au modèle et formule une conclusion.' }
  ]},
  { id: 'study-skills', title: 'Apprendre à apprendre', domain: 'Méthodologie', level: 'Tous niveaux', description: 'Organiser ses révisions et mémoriser durablement.', objectives: ['Planifier son travail', 'Pratiquer le rappel actif', 'Faire le bilan de ses progrès'], lessons: [
    { title: 'Planifier une semaine', content: 'Répartis les matières et prévois des séances réalistes.' },
    { title: 'Rappel actif', content: 'Essaie de restituer une notion avant de relire le cours.' },
    { title: 'Révisions espacées', content: 'Revois les notions à plusieurs intervalles.' },
    { title: 'Bilan et ajustement', content: 'Identifie ce qui fonctionne et adapte ta méthode.' }
  ]}
]

const STORAGE_KEY = 'iq-academy-learning-v1'
function loadProgress() {
  try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); return value && typeof value === 'object' ? value : {} }
  catch { return {} }
}

export default function IQAcademy() {
  const [progress, setProgress] = useState(loadProgress)
  const [search, setSearch] = useState('')
  const [domain, setDomain] = useState('Tous')
  const [selectedId, setSelectedId] = useState(null)
  const domains = ['Tous', ...new Set(COURSES.map(course => course.domain))]
  const filteredCourses = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return COURSES.filter(course => (domain === 'Tous' || course.domain === domain) &&
      (!query || [course.title, course.description, course.domain, course.level].some(value => value.toLocaleLowerCase().includes(query))))
  }, [search, domain])
  const selectedCourse = COURSES.find(course => course.id === selectedId)
  const enrolledCount = COURSES.filter(course => progress[course.id]?.enrolled).length
  const completedCount = COURSES.filter(course => progress[course.id]?.completed).length

  function updateCourse(courseId, updater) {
    setProgress(previous => {
      const next = { ...previous, [courseId]: updater(previous[courseId] || {}) }
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) }
      catch (error) { console.warn('IQ Academy : sauvegarde locale indisponible.', error) }
      return next
    })
  }
  function enroll(course) {
    updateCourse(course.id, item => ({ ...item, enrolled: true, completed: false, lessonIndex: item.lessonIndex || 0 }))
  }
  function completeLesson(course) {
    updateCourse(course.id, item => {
      const nextIndex = Math.min((item.lessonIndex || 0) + 1, course.lessons.length)
      return { ...item, enrolled: true, lessonIndex: nextIndex, completed: nextIndex >= course.lessons.length }
    })
  }

  return (
    <section className="iq-academy">
      <header className="iq-academy-hero">
        <div><span className="iq-academy-eyebrow">IQ ÉDUCATION · FORMATION</span><h1>IQ Academy</h1><p>Développe tes connaissances, avance à ton rythme et retrouve tes apprentissages.</p></div>
        <div className="iq-academy-hero-mark" aria-hidden="true">🎓</div>
      </header>
      <div className="iq-academy-stats">
        <article><strong>{COURSES.length}</strong><span>Formations disponibles</span></article>
        <article><strong>{enrolledCount}</strong><span>Mes formations</span></article>
        <article><strong>{completedCount}</strong><span>Formations terminées</span></article>
      </div>
      {selectedCourse ? (
        <article className="iq-academy-course-detail">
          <button className="iq-academy-back" type="button" onClick={() => setSelectedId(null)}>← Retour au catalogue</button>
          <div className="iq-academy-course-heading"><div><span className="iq-academy-chip">{selectedCourse.domain}</span><h2>{selectedCourse.title}</h2><p>{selectedCourse.description}</p></div><span className="iq-academy-level">{selectedCourse.level}</span></div>
          <h3>Objectifs pédagogiques</h3>
          <ul className="iq-academy-objectives">{selectedCourse.objectives.map(objective => <li key={objective}>{objective}</li>)}</ul>
          <h3>Programme</h3>
          <div className="iq-academy-lessons">{selectedCourse.lessons.map((lesson, index) => {
            const current = progress[selectedCourse.id]?.lessonIndex || 0
            const done = index < current
            return <div className={`iq-academy-lesson ${done ? 'is-done' : ''}`} key={lesson.title}>
              <span className="iq-academy-lesson-number">{done ? '✓' : index + 1}</span><div><strong>{lesson.title}</strong><p>{lesson.content}</p></div><span className="iq-academy-lesson-status">{done ? 'Validé' : 'À découvrir'}</span>
            </div>
          })}</div>
          <div className="iq-academy-course-actions">
            {!progress[selectedCourse.id]?.enrolled ? <button type="button" className="iq-academy-primary" onClick={() => enroll(selectedCourse)}>Commencer cette formation</button>
              : progress[selectedCourse.id]?.completed ? <button type="button" className="iq-academy-secondary" onClick={() => updateCourse(selectedCourse.id, () => ({ enrolled: true, lessonIndex: 0, completed: false }))}>Recommencer le parcours</button>
              : <button type="button" className="iq-academy-primary" onClick={() => completeLesson(selectedCourse)}>Valider le module suivant ({Math.min((progress[selectedCourse.id]?.lessonIndex || 0) + 1, selectedCourse.lessons.length)}/{selectedCourse.lessons.length})</button>}
            <span>{progress[selectedCourse.id]?.completed ? 'Formation terminée' : `${progress[selectedCourse.id]?.lessonIndex || 0} / ${selectedCourse.lessons.length} modules validés`}</span>
          </div>
        </article>
      ) : <>
        <div className="iq-academy-toolbar">
          <label className="iq-academy-search"><span>Rechercher</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Nom, matière ou niveau…" /></label>
          <label className="iq-academy-filter"><span>Domaine</span><select value={domain} onChange={event => setDomain(event.target.value)}>{domains.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
        </div>
        <div className="iq-academy-course-grid">{filteredCourses.map(course => {
          const item = progress[course.id] || {}
          const percent = Math.round(((item.lessonIndex || 0) / course.lessons.length) * 100)
          return <article className="iq-academy-course-card" key={course.id}>
            <div className="iq-academy-card-top"><span className="iq-academy-chip">{course.domain}</span><span>{course.level}</span></div>
            <h2>{course.title}</h2><p>{course.description}</p>
            <div className="iq-academy-card-meta"><span>📚 {course.lessons.length} modules</span><span>{item.completed ? '✓ Terminé' : item.enrolled ? 'En cours' : 'Disponible'}</span></div>
            {item.enrolled && <div className="iq-academy-progress"><div><span>Progression</span><strong>{percent}%</strong></div><span className="iq-academy-progress-track"><span style={{ width: `${percent}%` }} /></span></div>}
            <button type="button" className="iq-academy-secondary" onClick={() => setSelectedId(course.id)}>{item.enrolled ? 'Reprendre la formation' : 'Voir la formation'}</button>
          </article>
        })}</div>
        {filteredCourses.length === 0 && <div className="iq-academy-empty">Aucune formation ne correspond à cette recherche.</div>}
      </>}
      <p className="iq-academy-storage-note">La progression est enregistrée sur cet appareil. La synchronisation entre appareils sera ajoutée avec le compte apprenant.</p>
    </section>
  )
}
