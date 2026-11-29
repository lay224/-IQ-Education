import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import './IQSchoolTimetable.css'

const days = [
  { id: 1, label: 'Lundi' },
  { id: 2, label: 'Mardi' },
  { id: 3, label: 'Mercredi' },
  { id: 4, label: 'Jeudi' },
  { id: 5, label: 'Vendredi' },
  { id: 6, label: 'Samedi' },
]

const emptyForm = {
  subject_id: '',
  teacher_assignment_id: '',
  day_of_week: '1',
  start_time: '08:00',
  end_time: '10:00',
  room: '',
  notes: '',
}

const formatTime = (value) => String(value || '').slice(0, 5)

export default function IQSchoolTimetable({ profile }) {
  const [schools, setSchools] = useState([])
  const [selectedSchool, setSelectedSchool] = useState('')
  const [classes, setClasses] = useState([])
  const [selectedClass, setSelectedClass] = useState('')
  const [sessions, setSessions] = useState([])
  const [subjects, setSubjects] = useState([])
  const [teachers, setTeachers] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const currentSchool = schools.find((item) => item.id === selectedSchool)
  const isAdmin = currentSchool?.role === 'admin'
  const activeClass = classes.find((item) => item.id === selectedClass)

  const loadData = useCallback(async () => {
    if (!profile?.id) {
      setLoading(false)
      return
    }

    setLoading(true)
    setMessage('')

    const { data: memberships, error: membershipError } = await supabase
      .from('school_memberships')
      .select('id,school_id,role,status,schools(name)')
      .eq('user_id', profile.id)
      .eq('status', 'approved')

    if (membershipError) {
      setMessage('Erreur de chargement des établissements : ' + membershipError.message)
      setLoading(false)
      return
    }

    const availableSchools = (memberships || []).map((item) => ({
      id: item.school_id,
      role: item.role,
      name: item.schools?.name || 'Établissement',
    }))

    setSchools(availableSchools)

    if (!availableSchools.length) {
      setClasses([])
      setSessions([])
      setSelectedSchool('')
      setSelectedClass('')
      setSubjects([])
      setTeachers([])
      setLoading(false)
      return
    }

    const schoolId = availableSchools.some((item) => item.id === selectedSchool)
      ? selectedSchool
      : availableSchools[0].id

    setSelectedSchool(schoolId)

    let classQuery = supabase
      .from('school_classes')
      .select('id,school_id,name,level,academic_year')
      .order('name')

    if (availableSchools.find((item) => item.id === schoolId)?.role === 'admin') {
      classQuery = classQuery.eq('school_id', schoolId)
    }

    const { data: classData, error: classError } = await classQuery

    if (classError) {
      setMessage('Erreur de chargement des classes : ' + classError.message)
      setLoading(false)
      return
    }

    const availableClasses = classData || []
    setClasses(availableClasses)

    const classId = availableClasses.some((item) => item.id === selectedClass)
      ? selectedClass
      : availableClasses[0]?.id || ''

    setSelectedClass(classId)

    if (!classId) {
      setSessions([])
      setSubjects([])
      setTeachers([])
      setLoading(false)
      return
    }

    const [sessionResult, subjectResult, teacherResult] = await Promise.all([
      supabase
        .from('school_class_sessions')
        .select('id,class_id,subject_id,teacher_assignment_id,day_of_week,start_time,end_time,room,notes,school_class_subjects(name)')
        .eq('class_id', classId)
        .order('day_of_week')
        .order('start_time'),
      supabase
        .from('school_class_subjects')
        .select('id,name')
        .eq('class_id', classId)
        .order('name'),
      supabase.rpc('iq_school_get_class_teachers', {
        p_class_id: classId,
      }),
    ])

    if (sessionResult.error) {
      setMessage('Erreur de chargement de l’emploi du temps : ' + sessionResult.error.message)
    } else {
      setSessions(sessionResult.data || [])
    }

    if (subjectResult.error) {
      setMessage('Erreur de chargement des matières : ' + subjectResult.error.message)
    } else {
      setSubjects(subjectResult.data || [])
    }

    if (teacherResult.error) {
      setMessage('Erreur de chargement des enseignants : ' + teacherResult.error.message)
      setTeachers([])
    } else {
      const authorizedTeachers = (teacherResult.data || []).map((teacher) => ({
        id: teacher.assignment_id,
        displayName: teacher.display_name || 'Enseignant',
      }))

      setTeachers(authorizedTeachers)
    }

    setLoading(false)
  }, [profile?.id, selectedSchool, selectedClass])

  useEffect(() => {
    loadData()
  }, [loadData])

  const groupedSessions = useMemo(() => {
    const result = {}
    days.forEach((day) => {
      result[day.id] = sessions
        .filter((session) => Number(session.day_of_week) === day.id)
        .sort((a, b) => formatTime(a.start_time).localeCompare(formatTime(b.start_time)))
    })
    return result
  }, [sessions])

  function beginEdit(session) {
    setEditingId(session.id)
    setForm({
      subject_id: session.subject_id,
      teacher_assignment_id: session.teacher_assignment_id || '',
      day_of_week: String(session.day_of_week),
      start_time: formatTime(session.start_time),
      end_time: formatTime(session.end_time),
      room: session.room || '',
      notes: session.notes || '',
    })
    setMessage('Modification de la séance sélectionnée.')
  }

  function cancelEdit() {
    setEditingId('')
    setForm(emptyForm)
    setMessage('')
  }

  async function saveSession(event) {
    event.preventDefault()

    if (!isAdmin || !activeClass) return

    if (!form.subject_id) {
      setMessage('Sélectionne une matière.')
      return
    }

    if (form.start_time >= form.end_time) {
      setMessage('L’heure de fin doit être après l’heure de début.')
      return
    }

    setSaving(true)
    setMessage(editingId ? 'Modification de la séance...' : 'Création de la séance...')

    const values = {
      class_id: activeClass.id,
      subject_id: form.subject_id,
      teacher_assignment_id: form.teacher_assignment_id || null,
      day_of_week: Number(form.day_of_week),
      start_time: form.start_time,
      end_time: form.end_time,
      room: form.room.trim(),
      notes: form.notes.trim(),
    }

    const result = editingId
      ? await supabase
          .from('school_class_sessions')
          .update(values)
          .eq('id', editingId)
      : await supabase
          .from('school_class_sessions')
          .insert({ ...values, created_by: profile.id })

    if (result.error) {
      setMessage('Enregistrement impossible : ' + result.error.message)
    } else {
      setMessage('Séance enregistrée avec succès.')
      setEditingId('')
      setForm(emptyForm)
      await loadData()
    }

    setSaving(false)
  }

  async function deleteSession(session) {
    if (!isAdmin) return
    if (!window.confirm('Supprimer cette séance de l’emploi du temps ?')) return

    setSaving(true)

    const { error } = await supabase
      .from('school_class_sessions')
      .delete()
      .eq('id', session.id)

    if (error) {
      setMessage('Suppression impossible : ' + error.message)
    } else {
      setMessage('Séance supprimée.')
      if (editingId === session.id) cancelEdit()
      await loadData()
    }

    setSaving(false)
  }

  if (loading) {
    return (
      <section className="iq-timetable">
        <p className="iq-timetable-loading">Chargement de l’emploi du temps...</p>
      </section>
    )
  }

  if (!schools.length) return null

  return (
    <section className="iq-timetable">
      <header className="iq-timetable-header">
        <div>
          <span className="iq-timetable-eyebrow">IQ SCHOOL · ORGANISATION</span>
          <h2>Emploi du temps</h2>
          <p>Consulte les cours organisés pour chaque classe.</p>
        </div>
        <span className="iq-timetable-week">Lundi – Samedi</span>
      </header>

      <div className="iq-timetable-filters">
        {schools.length > 1 && (
          <label>
            Établissement
            <select value={selectedSchool} onChange={(event) => {
              setSelectedSchool(event.target.value)
              setSelectedClass('')
            }}>
              {schools.map((school) => (
                <option key={school.id} value={school.id}>{school.name}</option>
              ))}
            </select>
          </label>
        )}

        <label>
          Classe
          <select value={selectedClass} onChange={(event) => {
            setSelectedClass(event.target.value)
            setEditingId('')
            setForm(emptyForm)
          }}>
            {classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} {item.level ? `· ${item.level}` : ''}
              </option>
            ))}
          </select>
        </label>
      </div>

      {message && (
        <p className="iq-timetable-message" role="status">{message}</p>
      )}

      {!activeClass ? (
        <div className="iq-timetable-empty">
          <strong>Aucune classe disponible</strong>
          <p>Une classe doit être créée et les membres doivent y être affectés.</p>
        </div>
      ) : (
        <>
          <div className="iq-timetable-class-heading">
            <div>
              <strong>{activeClass.name}</strong>
              <span>{activeClass.level || 'Classe'} · {activeClass.academic_year || 'Année scolaire'}</span>
            </div>
            <span>{sessions.length} séance(s)</span>
          </div>

          {isAdmin && (
            <form className="iq-timetable-form" onSubmit={saveSession}>
              <div className="iq-timetable-form-heading">
                <h3>{editingId ? 'Modifier une séance' : 'Ajouter une séance'}</h3>
                {editingId && (
                  <button type="button" className="iq-timetable-cancel" onClick={cancelEdit}>
                    Annuler
                  </button>
                )}
              </div>

              <div className="iq-timetable-form-grid">
                <label>
                  Matière
                  <select
                    value={form.subject_id}
                    onChange={(event) => setForm({ ...form, subject_id: event.target.value })}
                    required
                  >
                    <option value="">Choisir une matière</option>
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>{subject.name}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Enseignant
                  <select
                    value={form.teacher_assignment_id}
                    onChange={(event) => setForm({ ...form, teacher_assignment_id: event.target.value })}
                  >
                    <option value="">Non attribué</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.displayName}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Jour
                  <select
                    value={form.day_of_week}
                    onChange={(event) => setForm({ ...form, day_of_week: event.target.value })}
                  >
                    {days.map((day) => (
                      <option key={day.id} value={day.id}>{day.label}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Heure de début
                  <input
                    type="time"
                    value={form.start_time}
                    onChange={(event) => setForm({ ...form, start_time: event.target.value })}
                    required
                  />
                </label>

                <label>
                  Heure de fin
                  <input
                    type="time"
                    value={form.end_time}
                    onChange={(event) => setForm({ ...form, end_time: event.target.value })}
                    required
                  />
                </label>

                <label>
                  Salle
                  <input
                    value={form.room}
                    onChange={(event) => setForm({ ...form, room: event.target.value })}
                    placeholder="Ex. Salle 2"
                    maxLength={100}
                  />
                </label>
              </div>

              <label className="iq-timetable-notes">
                Notes (facultatif)
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(event) => setForm({ ...form, notes: event.target.value })}
                  placeholder="Informations complémentaires..."
                  maxLength={500}
                />
              </label>

              <button className="iq-timetable-save" type="submit" disabled={saving || !subjects.length}>
                {saving ? 'Enregistrement...' : editingId ? 'Enregistrer les modifications' : 'Ajouter à l’emploi du temps'}
              </button>

              {!subjects.length && (
                <p className="iq-timetable-hint">Ajoute d’abord des matières dans la gestion des classes.</p>
              )}
            </form>
          )}

          <div className="iq-timetable-days">
            {days.map((day) => (
              <article className="iq-timetable-day" key={day.id}>
                <header>
                  <h3>{day.label}</h3>
                  <span>{groupedSessions[day.id].length} cours</span>
                </header>

                {groupedSessions[day.id].length === 0 ? (
                  <p className="iq-timetable-no-session">Aucun cours prévu</p>
                ) : (
                  <div className="iq-timetable-session-list">
                    {groupedSessions[day.id].map((session) => (
                      <div className="iq-timetable-session" key={session.id}>
                        <div className="iq-timetable-session-time">
                          {formatTime(session.start_time)} – {formatTime(session.end_time)}
                        </div>
                        <strong>{session.school_class_subjects?.name || 'Matière'}</strong>
                        {session.teacher_assignment_id && (
                          <span className="iq-timetable-room">
                            Enseignant : {teachers.find((teacher) => teacher.id === session.teacher_assignment_id)?.displayName || 'Enseignant'}
                          </span>
                        )}
                        {session.room && <span className="iq-timetable-room">Salle : {session.room}</span>}
                        {session.notes && <p>{session.notes}</p>}

                        {isAdmin && (
                          <div className="iq-timetable-session-actions">
                            <button type="button" disabled={saving} onClick={() => beginEdit(session)}>
                              Modifier
                            </button>
                            <button type="button" disabled={saving} onClick={() => deleteSession(session)}>
                              Supprimer
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  )
}


