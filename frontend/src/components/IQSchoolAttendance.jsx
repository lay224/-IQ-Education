import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import './IQSchoolAttendance.css'
import IQSchoolAttendanceStats from './IQSchoolAttendanceStats'

function localDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const statuses = [
  { value: 'present', label: 'Présent', short: 'P' },
  { value: 'absent', label: 'Absent', short: 'A' },
  { value: 'late', label: 'En retard', short: 'R' },
  { value: 'excused', label: 'Excusé', short: 'E' },
]

function displayName(person, userId) {
  const full = `${person?.first_name || ''} ${person?.last_name || ''}`.trim()
  return full || person?.username || `Compte ${userId?.slice(0, 8) || ''}`
}

export default function IQSchoolAttendance({ profile }) {
  const [schools, setSchools] = useState([])
  const [selectedSchool, setSelectedSchool] = useState('')
  const [classes, setClasses] = useState([])
  const [selectedClass, setSelectedClass] = useState('')
  const [membershipId, setMembershipId] = useState('')
  const [sessions, setSessions] = useState([])
  const [selectedSession, setSelectedSession] = useState('')
  const [attendanceDate, setAttendanceDate] = useState(localDate())
  const [students, setStudents] = useState([])
  const [records, setRecords] = useState({})
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const activeSchool = schools.find((item) => item.id === selectedSchool)
  const activeClass = classes.find((item) => item.id === selectedClass)
  const canManage = activeSchool?.role === 'admin' || activeSchool?.role === 'teacher'

  const loadSchoolsAndClasses = useCallback(async () => {
    if (!profile?.id) {
      setSchools([])
      setClasses([])
      setLoading(false)
      return
    }

    setLoading(true)
    setMessage('')

    const { data: membershipData, error: membershipError } = await supabase
      .from('school_memberships')
      .select('id,school_id,role,status,schools(name)')
      .eq('user_id', profile.id)
      .eq('status', 'approved')

    if (membershipError) {
      setMessage('Impossible de charger les établissements : ' + membershipError.message)
      setLoading(false)
      return
    }

    const availableSchools = (membershipData || []).map((item) => ({
      id: item.school_id,
      membershipId: item.id,
      role: item.role,
      name: item.schools?.name || 'Établissement',
    }))

    setSchools(availableSchools)

    if (!availableSchools.length) {
      setClasses([])
      setSelectedSchool('')
      setSelectedClass('')
      setMembershipId('')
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
      .select('id,school_id,name,level,academic_year')
      .eq('school_id', currentSchool)
      .order('name')

    if (classError) {
      setMessage('Impossible de charger les classes : ' + classError.message)
      setClasses([])
      setLoading(false)
      return
    }

    setClasses(classData || [])
    setMembershipId(currentMembership?.membershipId || '')

    const nextClass = (classData || []).some((item) => item.id === selectedClass)
      ? selectedClass
      : classData?.[0]?.id || ''

    setSelectedClass(nextClass)
    setLoading(false)
  }, [profile?.id, selectedSchool, selectedClass])

  useEffect(() => {
    loadSchoolsAndClasses()
  }, [loadSchoolsAndClasses])

  const loadClassData = useCallback(async () => {
    if (!selectedClass || !activeSchool) {
      setSessions([])
      setStudents([])
      setRecords({})
      setHistory([])
      return
    }

    setMessage('')

    const { data: sessionData, error: sessionError } = await supabase
      .from('school_class_sessions')
      .select('id,day_of_week,start_time,end_time,room,school_class_subjects(name)')
      .eq('class_id', selectedClass)
      .order('day_of_week')
      .order('start_time')

    if (sessionError) {
      setMessage('Erreur de chargement des séances : ' + sessionError.message)
      setSessions([])
    } else {
      setSessions(sessionData || [])
    }

    if (canManage) {
      const { data: assignmentData, error: assignmentError } = await supabase
        .from('school_class_students')
        .select('id,membership_id')
        .eq('class_id', selectedClass)

      if (assignmentError) {
        setMessage('Impossible de charger les élèves : ' + assignmentError.message)
        setStudents([])
        return
      }

      const ids = [...new Set((assignmentData || []).map((item) => item.membership_id))]

      if (!ids.length) {
        setStudents([])
        setRecords({})
        return
      }

      const { data: memberData, error: memberError } = await supabase
        .from('school_memberships')
        .select('id,user_id,role,status')
        .in('id', ids)
        .eq('status', 'approved')
        .eq('role', 'student')

      if (memberError) {
        setMessage('Impossible de charger les comptes élèves : ' + memberError.message)
        setStudents([])
        return
      }

      const userIds = [...new Set((memberData || []).map((item) => item.user_id))]

      let profileMap = new Map()

      if (userIds.length) {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('id,first_name,last_name,username,avatar_url,level')
          .in('id', userIds)

        if (profileError) {
          setMessage('Impossible de charger les profils : ' + profileError.message)
        } else {
          profileMap = new Map((profileData || []).map((item) => [item.id, item]))
        }
      }

      const memberMap = new Map((memberData || []).map((item) => [item.id, item]))

      const roster = (assignmentData || [])
        .map((assignment) => {
          const member = memberMap.get(assignment.membership_id)
          if (!member) return null

          return {
            membershipId: member.id,
            userId: member.user_id,
            name: displayName(profileMap.get(member.user_id), member.user_id),
            username: profileMap.get(member.user_id)?.username || '',
            level: profileMap.get(member.user_id)?.level || '',
            avatar: profileMap.get(member.user_id)?.avatar_url || '',
          }
        })
        .filter(Boolean)
        .sort((a, b) => a.name.localeCompare(b.name, 'fr'))

      setStudents(roster)

      if (!roster.length) {
        setRecords({})
        return
      }

      let headerQuery = supabase
        .from('school_class_attendance')
        .select('id,notes')
        .eq('class_id', selectedClass)
        .eq('attendance_date', attendanceDate)

      headerQuery = selectedSession
        ? headerQuery.eq('session_id', selectedSession)
        : headerQuery.is('session_id', null)

      const { data: headerData, error: headerError } = await headerQuery.maybeSingle()

      if (headerError) {
        setMessage('Impossible de charger la feuille de présence : ' + headerError.message)
        setRecords({})
        return
      }

      if (!headerData) {
        setRecords(Object.fromEntries(roster.map((student) => [
          student.membershipId,
          { status: 'present', notes: '' },
        ])))
        return
      }

      const { data: recordData, error: recordError } = await supabase
        .from('school_class_attendance_records')
        .select('student_membership_id,status,notes')
        .eq('attendance_id', headerData.id)

      if (recordError) {
        setMessage('Impossible de charger les statuts : ' + recordError.message)
        return
      }

      const recordMap = new Map((recordData || []).map((item) => [
        item.student_membership_id,
        { status: item.status, notes: item.notes || '' },
      ]))

      setRecords(Object.fromEntries(roster.map((student) => [
        student.membershipId,
        recordMap.get(student.membershipId) || { status: 'present', notes: '' },
      ])))
      return
    }

    if (activeSchool.role === 'student' && membershipId) {
      const { data: headerData, error: headerError } = await supabase
        .from('school_class_attendance')
        .select('id,attendance_date,session_id,notes')
        .eq('class_id', selectedClass)
        .order('attendance_date', { ascending: false })
        .limit(100)

      if (headerError) {
        setMessage('Impossible de charger ton historique : ' + headerError.message)
        setHistory([])
        return
      }

      const headers = headerData || []

      if (!headers.length) {
        setHistory([])
        return
      }

      const { data: recordData, error: recordError } = await supabase
        .from('school_class_attendance_records')
        .select('attendance_id,status,notes')
        .in('attendance_id', headers.map((item) => item.id))
        .eq('student_membership_id', membershipId)

      if (recordError) {
        setMessage('Impossible de charger tes résultats : ' + recordError.message)
        setHistory([])
        return
      }

      const recordMap = new Map((recordData || []).map((item) => [item.attendance_id, item]))

      setHistory(headers
        .filter((item) => recordMap.has(item.id))
        .map((item) => ({
          ...item,
          record: recordMap.get(item.id),
          session: sessions.find((session) => session.id === item.session_id),
        })))
    }
  }, [
    selectedClass,
    activeSchool,
    canManage,
    attendanceDate,
    selectedSession,
    membershipId,
    sessions,
  ])

  useEffect(() => {
    loadClassData()
  }, [loadClassData])

  const stats = useMemo(() => {
    const values = Object.values(records)
    return {
      total: students.length,
      present: values.filter((item) => item.status === 'present').length,
      absent: values.filter((item) => item.status === 'absent').length,
      late: values.filter((item) => item.status === 'late').length,
      excused: values.filter((item) => item.status === 'excused').length,
    }
  }, [records, students])

  const historyStats = useMemo(() => {
    const values = history.map((item) => item.record)
    const total = values.length
    const present = values.filter((item) => item.status === 'present').length
    const late = values.filter((item) => item.status === 'late').length

    return {
      total,
      present,
      absent: values.filter((item) => item.status === 'absent').length,
      late,
      excused: values.filter((item) => item.status === 'excused').length,
      rate: total ? Math.round(((present + late) / total) * 100) : 0,
    }
  }, [history])

  function updateRecord(id, field, value) {
    setRecords((current) => ({
      ...current,
      [id]: {
        ...(current[id] || { status: 'present', notes: '' }),
        [field]: value,
      },
    }))
  }

  function setAllPresent() {
    setRecords(Object.fromEntries(students.map((student) => [
      student.membershipId,
      {
        ...(records[student.membershipId] || {}),
        status: 'present',
      },
    ])))
  }

  async function saveAttendance(event) {
    event.preventDefault()

    if (!canManage || !selectedClass || !attendanceDate || !students.length) {
      setMessage('Vérifie la classe, la date et la liste des élèves.')
      return
    }

    setSaving(true)
    setMessage('Enregistrement de la feuille de présence...')

    try {
      const payload = students.map((student) => ({
        membership_id: student.membershipId,
        status: records[student.membershipId]?.status || 'present',
        notes: records[student.membershipId]?.notes || '',
      }))

      const { data, error } = await supabase.rpc('iq_school_save_attendance', {
        p_class_id: selectedClass,
        p_attendance_date: attendanceDate,
        p_session_id: selectedSession || null,
        p_records: payload,
        p_notes: '',
      })

      if (error) {
        setMessage('Enregistrement impossible : ' + error.message)
        return
      }

      if (!data) {
        setMessage("Échec : le serveur n'a pas confirmé l'enregistrement.")
        return
      }

      setMessage('Présences enregistrées. Identifiant : ' + data)
      await loadClassData()
    } catch (error) {
      setMessage("Erreur inattendue : " + (error.message || error))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <section className="iq-attendance">
        <p className="iq-attendance-loading">Chargement du module de présence...</p>
      </section>
    )
  }

  if (!schools.length) {
    return (
      <section className="iq-attendance">
        <header className="iq-attendance-header">
          <div>
            <span className="iq-attendance-eyebrow">IQ ÉDUCATION</span>
            <h3>Gestion des présences</h3>
            <p>Diagnostic du chargement des établissements.</p>
          </div>
          <div className="iq-attendance-header-icon">P</div>
        </header>
        <div className="iq-attendance-message">
          {message || "Aucun établissement approuvé n'a été trouvé pour ce compte."}
        </div>
        <button
          type="button"
          className="iq-attendance-secondary"
          onClick={loadSchoolsAndClasses}
        >
          Réessayer le chargement
        </button>
      </section>
    )
  }

  return (
    <section className="iq-attendance">
      <header className="iq-attendance-header">
        <div>
          <span className="iq-attendance-eyebrow">IQ SCHOOL · SUIVI SCOLAIRE</span>
          <h3>Présences et absences</h3>
          <p>Suivi des appels, retards et absences des élèves.</p>
        </div>
        <span className="iq-attendance-header-icon" aria-hidden="true">✓</span>
      </header>

      {message && (
        <div className="iq-attendance-message" role="status">
          {message}
        </div>
      )}

      {schools.length > 1 && (
        <div className="iq-attendance-field">
          <label htmlFor="iq-attendance-school">Établissement</label>
          <select
            id="iq-attendance-school"
            value={selectedSchool}
            onChange={(event) => {
              setSelectedSchool(event.target.value)
              setSelectedClass('')
              setSelectedSession('')
              setHistory([])
            }}
          >
            {schools.map((school) => (
              <option key={school.id} value={school.id}>{school.name}</option>
            ))}
          </select>
        </div>
      )}

      {!classes.length ? (
        <div className="iq-attendance-empty">
          <strong>Aucune classe accessible</strong>
          <p>Les classes apparaîtront ici lorsqu'elles seront disponibles dans ton établissement.</p>
        </div>
      ) : (
        <>
          <div className="iq-attendance-controls">
            <div className="iq-attendance-field">
              <label htmlFor="iq-attendance-class">Classe</label>
              <select
                id="iq-attendance-class"
                value={selectedClass}
                onChange={(event) => {
                  setSelectedClass(event.target.value)
                  setSelectedSession('')
                  setHistory([])
                }}
              >
                {classes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}{item.level ? ` · ${item.level}` : ''}
                  </option>
                ))}
              </select>
            </div>

            {canManage && (
              <>
                <div className="iq-attendance-field">
                  <label htmlFor="iq-attendance-date">Date de l'appel</label>
                  <input
                    id="iq-attendance-date"
                    type="date"
                    value={attendanceDate}
                    onChange={(event) => setAttendanceDate(event.target.value)}
                  />
                </div>

                <div className="iq-attendance-field">
                  <label htmlFor="iq-attendance-session">Séance (facultatif)</label>
                  <select
                    id="iq-attendance-session"
                    value={selectedSession}
                    onChange={(event) => setSelectedSession(event.target.value)}
                  >
                    <option value="">Journée complète / sans séance</option>
                    {sessions.map((session) => (
                      <option key={session.id} value={session.id}>
                        {session.school_class_subjects?.name || 'Cours'} · {session.start_time?.slice(0, 5)}–{session.end_time?.slice(0, 5)}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>

          <div className="iq-attendance-class-caption">
            <div>
              <span className="iq-attendance-eyebrow">CLASSE SÉLECTIONNÉE</span>
              <strong>{activeClass?.name || 'Classe'}</strong>
              <small>{activeClass?.academic_year || 'Année scolaire non précisée'}</small>
            </div>
            <span className="iq-attendance-role">
              {activeSchool?.role === 'admin'
                ? 'Administration'
                : activeSchool?.role === 'teacher'
                  ? 'Enseignant'
                  : 'Espace élève'}
            </span>
          </div>

          {canManage ? (
            <>
              <div className="iq-attendance-summary">
                <article><strong>{stats.total}</strong><span>Élèves</span></article>
                <article><strong>{stats.present}</strong><span>Présents</span></article>
                <article><strong>{stats.absent}</strong><span>Absents</span></article>
                <article><strong>{stats.late}</strong><span>En retard</span></article>
                <article><strong>{stats.excused}</strong><span>Excusés</span></article>
              </div>
              <IQSchoolAttendanceStats
                schoolId={selectedSchool}
                classes={classes}
                selectedClass={selectedClass}
                students={students}
              />

              <form className="iq-attendance-form" onSubmit={saveAttendance}>
                <div className="iq-attendance-section-heading">
                  <div>
                    <span className="iq-attendance-eyebrow">FEUILLE D'APPEL</span>
                    <h4>Liste des élèves</h4>
                  </div>
                  <button
                    type="button"
                    className="iq-attendance-secondary"
                    onClick={setAllPresent}
                    disabled={!students.length || saving}
                  >
                    Tous présents
                  </button>
                </div>

                {!students.length ? (
                  <div className="iq-attendance-empty">
                    <strong>Aucun élève inscrit</strong>
                    <p>Inscris d'abord les élèves dans cette classe depuis Gestion des classes.</p>
                  </div>
                ) : (
                  <div className="iq-attendance-list">
                    {students.map((student, index) => (
                      <article className="iq-attendance-student" key={student.membershipId}>
                        <div className="iq-attendance-student-identity">
                          <span className="iq-attendance-number">{index + 1}</span>
                          {student.avatar ? (
                            <img src={student.avatar} alt="" className="iq-attendance-avatar" />
                          ) : (
                            <span className="iq-attendance-avatar iq-attendance-avatar-fallback">
                              {student.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
                            </span>
                          )}
                          <div>
                            <strong>{student.name}</strong>
                            <small>{student.username ? `@${student.username}` : student.level || 'Élève'}</small>
                          </div>
                        </div>

                        <div className="iq-attendance-statuses" role="group" aria-label={`Statut de ${student.name}`}>
                          {statuses.map((status) => (
                            <button
                              key={status.value}
                              type="button"
                              className={`iq-attendance-status ${records[student.membershipId]?.status === status.value ? `active ${status.value}` : ''}`}
                              onClick={() => updateRecord(student.membershipId, 'status', status.value)}
                              disabled={saving}
                              title={status.label}
                              aria-pressed={records[student.membershipId]?.status === status.value}
                            >
                              <span>{status.short}</span>
                              <small>{status.label}</small>
                            </button>
                          ))}
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {students.length > 0 && (
                  <div className="iq-attendance-submit">
                    <span>{students.length} élève(s) dans cette feuille</span>
                    <button type="submit" disabled={saving}>
                      {saving ? 'Enregistrement...' : 'Enregistrer les présences'}
                    </button>
                  </div>
                )}
              </form>
            </>
          ) : (
            <>
              <div className="iq-attendance-summary iq-attendance-summary-student">
                <article><strong>{historyStats.total}</strong><span>Appels enregistrés</span></article>
                <article><strong>{historyStats.present}</strong><span>Présences</span></article>
                <article><strong>{historyStats.absent}</strong><span>Absences</span></article>
                <article><strong>{historyStats.late}</strong><span>Retards</span></article>
                <article><strong>{historyStats.rate}%</strong><span>Présence*</span></article>
              </div>

              <div className="iq-attendance-history">
                <div className="iq-attendance-section-heading">
                  <div>
                    <span className="iq-attendance-eyebrow">MON SUIVI</span>
                    <h4>Historique des présences</h4>
                  </div>
                </div>

                {!history.length ? (
                  <div className="iq-attendance-empty">
                    <strong>Aucun historique disponible</strong>
                    <p>Les appels enregistrés pour cette classe apparaîtront ici.</p>
                  </div>
                ) : (
                  history.map((item) => {
                    const status = statuses.find((entry) => entry.value === item.record.status)
                    return (
                      <article className="iq-attendance-history-row" key={item.id}>
                        <div>
                          <strong>{new Date(`${item.attendance_date}T12:00:00`).toLocaleDateString('fr-FR', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric',
                          })}</strong>
                          <small>
                            {item.session?.school_class_subjects?.name || 'Appel général'}
                          </small>
                        </div>
                        <span className={`iq-attendance-history-status ${item.record.status}`}>
                          {status?.label || item.record.status}
                        </span>
                      </article>
                    )
                  })
                )}
                <p className="iq-attendance-disclaimer">
                  * Taux calculé sur les appels disponibles : présence et retard comptabilisés comme présence.
                </p>
              </div>
            </>
          )}
        </>
      )}
    </section>
  )
}

