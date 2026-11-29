import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import './IQSchoolClassesManager.css'

const emptyForm = {
  name: '',
  level: '',
  academic_year: '',
  description: '',
}

export default function IQSchoolClassesManager({ profile }) {
  const [schools, setSchools] = useState([])
  const [selectedSchool, setSelectedSchool] = useState('')
  const [classes, setClasses] = useState([])
  const [members, setMembers] = useState([])
  const [selectedClass, setSelectedClass] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState('')
  const [subjectName, setSubjectName] = useState('')
  const [teacherId, setTeacherId] = useState('')
  const [studentId, setStudentId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const isAdmin = schools.find((school) => school.id === selectedSchool)?.role === 'admin'
  const activeClass = classes.find((item) => item.id === selectedClass)

  const loadData = useCallback(async () => {
    if (!profile?.id) {
      setSchools([])
      setClasses([])
      setMembers([])
      setLoading(false)
      return
    }

    setLoading(true)
    setMessage('')

    const { data: membershipData, error: membershipError } = await supabase
      .from('school_memberships')
      .select('id,school_id,role,status,schools(name,city,country)')
      .eq('user_id', profile.id)
      .eq('status', 'approved')

    if (membershipError) {
      setMessage('Impossible de charger tes établissements : ' + membershipError.message)
      setLoading(false)
      return
    }

    const availableSchools = (membershipData || []).map((item) => ({
      id: item.school_id,
      membershipId: item.id,
      role: item.role,
      name: item.schools?.name || 'Établissement',
      city: item.schools?.city || '',
      country: item.schools?.country || '',
    }))

    setSchools(availableSchools)

    if (!availableSchools.length) {
      setClasses([])
      setMembers([])
      setSelectedSchool('')
      setSelectedClass('')
      setLoading(false)
      return
    }

    const currentSchool = availableSchools.some((item) => item.id === selectedSchool)
      ? selectedSchool
      : availableSchools[0].id

    setSelectedSchool(currentSchool)

    const currentMembership = availableSchools.find((item) => item.id === currentSchool)

    const { data: classData, error: classError } = await supabase
      .from('school_classes')
      .select('id,school_id,name,level,academic_year,description,is_active,created_at')
      .eq('school_id', currentSchool)
      .order('name')

    if (classError) {
      setMessage('Impossible de charger les classes : ' + classError.message)
      setClasses([])
      setLoading(false)
      return
    }

    let schoolMembers = []

    if (currentMembership?.role === 'admin') {
      const { data: memberData, error: memberError } = await supabase
        .from('school_memberships')
        .select('id,user_id,role,status')
        .eq('school_id', currentSchool)
        .eq('status', 'approved')
        .in('role', ['student', 'teacher'])

      if (memberError) {
        setMessage('Impossible de charger les membres : ' + memberError.message)
      } else {
        const ids = [...new Set((memberData || []).map((item) => item.user_id))]

        let profileMap = new Map()

        if (ids.length) {
          const { data: profilesData, error: profilesError } = await supabase
            .from('profiles')
            .select('id,first_name,last_name,username,level')
            .in('id', ids)

          if (profilesError) {
            setMessage('Impossible de charger les profils : ' + profilesError.message)
          } else {
            profileMap = new Map((profilesData || []).map((item) => [item.id, item]))
          }
        }

        schoolMembers = (memberData || []).map((item) => ({
          ...item,
          profile: profileMap.get(item.user_id) || {},
        }))
      }
    }

    setMembers(schoolMembers)

    const enrichedClasses = await Promise.all((classData || []).map(async (item) => {
      const [teacherResult, studentResult, subjectResult] = await Promise.all([
        supabase
          .from('school_class_teachers')
          .select('id,membership_id')
          .eq('class_id', item.id),
        supabase
          .from('school_class_students')
          .select('id,membership_id')
          .eq('class_id', item.id),
        supabase
          .from('school_class_subjects')
          .select('id,name,description')
          .eq('class_id', item.id)
          .order('name'),
      ])

      const teacherAssignments = teacherResult.data || []
      const studentAssignments = studentResult.data || []

      return {
        ...item,
        teacherAssignments,
        studentAssignments,
        subjects: subjectResult.data || [],
        teacherError: teacherResult.error,
        studentError: studentResult.error,
        subjectError: subjectResult.error,
      }
    }))

    setClasses(enrichedClasses)

    const nextSelected = enrichedClasses.some((item) => item.id === selectedClass)
      ? selectedClass
      : enrichedClasses[0]?.id || ''

    setSelectedClass(nextSelected)
    setLoading(false)
  }, [profile?.id, selectedSchool, selectedClass])

  useEffect(() => {
    loadData()
  }, [loadData])

  function beginEdit(item) {
    setEditingId(item.id)
    setForm({
      name: item.name || '',
      level: item.level || '',
      academic_year: item.academic_year || '',
      description: item.description || '',
    })
    setMessage('')
  }

  function resetForm() {
    setEditingId('')
    setForm(emptyForm)
  }

  async function saveClass(event) {
    event.preventDefault()

    if (!form.name.trim()) {
      setMessage('Indique le nom de la classe.')
      return
    }

    if (!selectedSchool || !isAdmin) return

    setSaving(true)
    setMessage('Enregistrement de la classe...')

    const values = {
      name: form.name.trim(),
      level: form.level.trim(),
      academic_year: form.academic_year.trim(),
      description: form.description.trim(),
      updated_at: new Date().toISOString(),
    }

    const result = editingId
      ? await supabase.from('school_classes').update(values).eq('id', editingId)
      : await supabase.from('school_classes').insert({
          ...values,
          school_id: selectedSchool,
          created_by: profile.id,
        })

    if (result.error) {
      setMessage('Enregistrement impossible : ' + result.error.message)
    } else {
      setMessage(editingId ? 'Classe modifiée avec succès.' : 'Classe créée avec succès.')
      resetForm()
      await loadData()
    }

    setSaving(false)
  }

  async function deleteClass(item) {
    if (!isAdmin) return

    const confirmed = window.confirm(
      `Supprimer la classe "${item.name}" ? Ses affectations et ses matières seront également supprimées.`
    )

    if (!confirmed) return

    setSaving(true)

    const { error } = await supabase
      .from('school_classes')
      .delete()
      .eq('id', item.id)

    if (error) {
      setMessage('Suppression impossible : ' + error.message)
    } else {
      setMessage('Classe supprimée.')
      if (selectedClass === item.id) setSelectedClass('')
      if (editingId === item.id) resetForm()
      await loadData()
    }

    setSaving(false)
  }

  async function addSubject(event) {
    event.preventDefault()

    if (!isAdmin || !activeClass || !subjectName.trim()) return

    setSaving(true)

    const { error } = await supabase
      .from('school_class_subjects')
      .insert({
        class_id: activeClass.id,
        name: subjectName.trim(),
      })

    if (error) {
      setMessage('Impossible d’ajouter la matière : ' + error.message)
    } else {
      setSubjectName('')
      setMessage('Matière ajoutée.')
      await loadData()
    }

    setSaving(false)
  }

  async function removeSubject(subject) {
    if (!isAdmin) return

    setSaving(true)

    const { error } = await supabase
      .from('school_class_subjects')
      .delete()
      .eq('id', subject.id)

    if (error) {
      setMessage('Suppression impossible : ' + error.message)
    } else {
      setMessage('Matière supprimée.')
      await loadData()
    }

    setSaving(false)
  }

  async function addAssignment(role) {
    if (!isAdmin || !activeClass) return

    const membershipId = role === 'teacher' ? teacherId : studentId

    if (!membershipId) {
      setMessage('Sélectionne un membre.')
      return
    }

    setSaving(true)

    const table = role === 'teacher'
      ? 'school_class_teachers'
      : 'school_class_students'

    const values = role === 'teacher'
      ? {
          class_id: activeClass.id,
          membership_id: membershipId,
          assigned_by: profile.id,
        }
      : {
          class_id: activeClass.id,
          membership_id: membershipId,
          enrolled_by: profile.id,
        }

    const { error } = await supabase.from(table).insert(values)

    if (error) {
      setMessage('Affectation impossible : ' + error.message)
    } else {
      setMessage(role === 'teacher' ? 'Enseignant affecté.' : 'Élève inscrit.')
      if (role === 'teacher') setTeacherId('')
      else setStudentId('')
      await loadData()
    }

    setSaving(false)
  }

  async function removeAssignment(role, assignment) {
    if (!isAdmin) return

    const table = role === 'teacher'
      ? 'school_class_teachers'
      : 'school_class_students'

    setSaving(true)

    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', assignment.id)

    if (error) {
      setMessage('Impossible de retirer ce membre : ' + error.message)
    } else {
      setMessage('Affectation retirée.')
      await loadData()
    }

    setSaving(false)
  }

  function memberName(member) {
    const first = member.profile?.first_name || ''
    const last = member.profile?.last_name || ''
    const full = `${first} ${last}`.trim()

    return full || member.profile?.username || member.user_id.slice(0, 8)
  }

  if (loading) {
    return (
      <section className="iq-classes">
        <p className="iq-classes-loading">Chargement de la gestion des classes...</p>
      </section>
    )
  }

  if (!schools.length) {
    return null
  }

  return (
    <section className="iq-classes">
      <header className="iq-classes-header">
        <div>
          <span className="iq-classes-eyebrow">IQ SCHOOL · ORGANISATION</span>
          <h3>Gestion des classes</h3>
          <p>Organise les classes, les enseignants, les élèves et les matières.</p>
        </div>
        <span className="iq-classes-icon" aria-hidden="true">📚</span>
      </header>

      {message && (
        <div className="iq-classes-message" role="status">
          {message}
        </div>
      )}

      {schools.length > 1 && (
        <div className="iq-classes-school-select">
          <label htmlFor="iq-classes-school">Établissement</label>
          <select
            id="iq-classes-school"
            value={selectedSchool}
            onChange={(event) => {
              setSelectedSchool(event.target.value)
              setSelectedClass('')
              resetForm()
            }}
          >
            {schools.map((school) => (
              <option key={school.id} value={school.id}>{school.name}</option>
            ))}
          </select>
        </div>
      )}

      <div className="iq-classes-summary">
        <div>
          <strong>{classes.length}</strong>
          <span>Classes accessibles</span>
        </div>
        <div>
          <strong>{activeClass?.subjects?.length || 0}</strong>
          <span>Matières de la classe sélectionnée</span>
        </div>
      </div>

      {isAdmin && (
        <form className="iq-classes-form" onSubmit={saveClass}>
          <div className="iq-classes-section-title">
            <div>
              <span className="iq-classes-eyebrow">ADMINISTRATION</span>
              <h4>{editingId ? 'Modifier une classe' : 'Créer une classe'}</h4>
            </div>
          </div>

          <label htmlFor="iq-class-name">Nom de la classe *</label>
          <input
            id="iq-class-name"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder="Ex. : 11e année Sciences Mathématiques"
            maxLength={120}
            required
          />

          <div className="iq-classes-form-grid">
            <div>
              <label htmlFor="iq-class-level">Niveau</label>
              <input
                id="iq-class-level"
                value={form.level}
                onChange={(event) => setForm({ ...form, level: event.target.value })}
                placeholder="Ex. : Première"
                maxLength={80}
              />
            </div>
            <div>
              <label htmlFor="iq-class-year">Année scolaire</label>
              <input
                id="iq-class-year"
                value={form.academic_year}
                onChange={(event) => setForm({ ...form, academic_year: event.target.value })}
                placeholder="Ex. : 2026-2027"
                maxLength={30}
              />
            </div>
          </div>

          <label htmlFor="iq-class-description">Description</label>
          <textarea
            id="iq-class-description"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            placeholder="Présentation de cette classe..."
            rows={3}
            maxLength={1000}
          />

          <div className="iq-classes-actions">
            <button className="iq-classes-primary" type="submit" disabled={saving}>
              {saving ? 'Enregistrement...' : editingId ? 'Enregistrer les modifications' : 'Créer la classe'}
            </button>
            {editingId && (
              <button className="iq-classes-secondary" type="button" onClick={resetForm}>
                Annuler
              </button>
            )}
          </div>
        </form>
      )}

      <div className="iq-classes-list-section">
        <div className="iq-classes-section-title">
          <div>
            <span className="iq-classes-eyebrow">ESPACE PÉDAGOGIQUE</span>
            <h4>Les classes</h4>
          </div>
        </div>

        {!classes.length ? (
          <p className="iq-classes-empty">
            Aucune classe accessible pour le moment.
            {isAdmin ? ' Crée ta première classe ci-dessus.' : ''}
          </p>
        ) : (
          <div className="iq-classes-list">
            {classes.map((item) => (
              <article
                className={`iq-class-card ${selectedClass === item.id ? 'selected' : ''}`}
                key={item.id}
              >
                <button
                  type="button"
                  className="iq-class-select"
                  onClick={() => setSelectedClass(item.id)}
                >
                  <span className="iq-class-card-icon">🏫</span>
                  <span className="iq-class-card-info">
                    <strong>{item.name}</strong>
                    <small>
                      {[item.level, item.academic_year].filter(Boolean).join(' · ') || 'Classe'}
                    </small>
                  </span>
                  <span className="iq-class-card-arrow">›</span>
                </button>

                {isAdmin && (
                  <div className="iq-class-card-actions">
                    <button type="button" disabled={saving} onClick={() => beginEdit(item)}>
                      Modifier
                    </button>
                    <button type="button" className="danger" disabled={saving} onClick={() => deleteClass(item)}>
                      Supprimer
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      {activeClass && (
        <div className="iq-class-details">
          <div className="iq-classes-section-title">
            <div>
              <span className="iq-classes-eyebrow">CLASSE SÉLECTIONNÉE</span>
              <h4>{activeClass.name}</h4>
              {activeClass.description && <p>{activeClass.description}</p>}
            </div>
          </div>

          <div className="iq-class-detail-grid">
            <div className="iq-class-detail-card">
              <h5>Enseignants</h5>
              <strong>{activeClass.teacherAssignments.length}</strong>
            </div>
            <div className="iq-class-detail-card">
              <h5>Élèves inscrits</h5>
              <strong>{activeClass.studentAssignments.length}</strong>
            </div>
          </div>

          <section className="iq-class-subjects">
            <h5>Matières enseignées</h5>
            {activeClass.subjects.length ? (
              <div className="iq-class-subject-list">
                {activeClass.subjects.map((subject) => (
                  <div className="iq-class-subject" key={subject.id}>
                    <span>📘 {subject.name}</span>
                    {isAdmin && (
                      <button type="button" disabled={saving} onClick={() => removeSubject(subject)}>
                        Retirer
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="iq-classes-empty">Aucune matière ajoutée.</p>
            )}

            {isAdmin && (
              <form className="iq-class-inline-form" onSubmit={addSubject}>
                <input
                  value={subjectName}
                  onChange={(event) => setSubjectName(event.target.value)}
                  placeholder="Nom de la matière"
                  maxLength={100}
                />
                <button type="submit" disabled={saving || !subjectName.trim()}>
                  Ajouter
                </button>
              </form>
            )}
          </section>

          {isAdmin && (
            <div className="iq-class-assignments">
              <section>
                <h5>Affecter un enseignant</h5>
                <div className="iq-class-inline-form">
                  <select value={teacherId} onChange={(event) => setTeacherId(event.target.value)}>
                    <option value="">Choisir un enseignant</option>
                    {members.filter((item) => item.role === 'teacher').map((item) => (
                      <option key={item.id} value={item.id}>{memberName(item)}</option>
                    ))}
                  </select>
                  <button type="button" disabled={saving || !teacherId} onClick={() => addAssignment('teacher')}>
                    Affecter
                  </button>
                </div>
                <div className="iq-class-assigned-list">
                  {activeClass.teacherAssignments.map((assignment) => {
                    const member = members.find((item) => item.id === assignment.membership_id)
                    return (
                      <div key={assignment.id}>
                        <span>{member ? memberName(member) : 'Enseignant affecté'}</span>
                        <button type="button" disabled={saving} onClick={() => removeAssignment('teacher', assignment)}>
                          Retirer
                        </button>
                      </div>
                    )
                  })}
                </div>
              </section>

              <section>
                <h5>Inscrire un élève</h5>
                <div className="iq-class-inline-form">
                  <select value={studentId} onChange={(event) => setStudentId(event.target.value)}>
                    <option value="">Choisir un élève</option>
                    {members.filter((item) => item.role === 'student').map((item) => (
                      <option key={item.id} value={item.id}>{memberName(item)}</option>
                    ))}
                  </select>
                  <button type="button" disabled={saving || !studentId} onClick={() => addAssignment('student')}>
                    Inscrire
                  </button>
                </div>
                <div className="iq-class-assigned-list">
                  {activeClass.studentAssignments.map((assignment) => {
                    const member = members.find((item) => item.id === assignment.membership_id)
                    return (
                      <div key={assignment.id}>
                        <span>{member ? memberName(member) : 'Élève inscrit'}</span>
                        <button type="button" disabled={saving} onClick={() => removeAssignment('student', assignment)}>
                          Retirer
                        </button>
                      </div>
                    )
                  })}
                </div>
              </section>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
