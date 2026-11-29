import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import './IQSchoolAttendanceStats.css'

function dateISO(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getPeriodRange(period, customStart, customEnd) {
  const today = new Date()
  const end = dateISO(today)

  if (period === 'custom') {
    return {
      start: customStart,
      end: customEnd,
    }
  }

  if (period === 'today') {
    return { start: end, end }
  }

  if (period === 'week') {
    const startDate = new Date(today)
    const day = startDate.getDay()
    const difference = day === 0 ? 6 : day - 1
    startDate.setDate(startDate.getDate() - difference)

    return {
      start: dateISO(startDate),
      end,
    }
  }

  const startDate = new Date(today.getFullYear(), today.getMonth(), 1)

  return {
    start: dateISO(startDate),
    end,
  }
}

function emptyCounts() {
  return {
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
    total: 0,
  }
}

function addStatus(counts, status) {
  if (Object.prototype.hasOwnProperty.call(counts, status)) {
    counts[status] += 1
    counts.total += 1
  }
}

function attendanceRate(counts) {
  if (!counts.total) return 0

  return Math.round(
    ((counts.present + counts.late) / counts.total) * 100
  )
}

const statusLabels = {
  present: 'Présent',
  absent: 'Absent',
  late: 'En retard',
  excused: 'Excusé',
}

export default function IQSchoolAttendanceStats({
  schoolId,
  classes = [],
  selectedClass,
  students = [],
}) {
  const [period, setPeriod] = useState('month')
  const [customStart, setCustomStart] = useState(() => {
    const now = new Date()
    return dateISO(new Date(now.getFullYear(), now.getMonth(), 1))
  })
  const [customEnd, setCustomEnd] = useState(() => dateISO(new Date()))
  const [attendanceRows, setAttendanceRows] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const range = useMemo(
    () => getPeriodRange(period, customStart, customEnd),
    [period, customStart, customEnd]
  )

  useEffect(() => {
    let cancelled = false

    async function loadStatistics() {
      if (!schoolId || classes.length === 0) {
        setAttendanceRows([])
        setEnrollments([])
        setError('')
        return
      }

      if (!range.start || !range.end || range.start > range.end) {
        setError('La période sélectionnée est invalide.')
        return
      }

      setLoading(true)
      setError('')

      const classIds = classes.map((item) => item.id)

      try {
        const [attendanceResult, enrollmentResult] = await Promise.all([
          supabase
            .from('school_class_attendance')
            .select('id,class_id,attendance_date')
            .in('class_id', classIds)
            .gte('attendance_date', range.start)
            .lte('attendance_date', range.end),

          supabase
            .from('school_class_students')
            .select('class_id,membership_id')
            .in('class_id', classIds),
        ])

        if (attendanceResult.error) throw attendanceResult.error
        if (enrollmentResult.error) throw enrollmentResult.error

        const headers = attendanceResult.data || []
        const enrollmentData = enrollmentResult.data || []

        let records = []

        if (headers.length > 0) {
          const attendanceIds = headers.map((item) => item.id)

          const { data, error: recordsError } = await supabase
            .from('school_class_attendance_records')
            .select('attendance_id,student_membership_id,status')
            .in('attendance_id', attendanceIds)

          if (recordsError) throw recordsError
          records = data || []
        }

        if (cancelled) return

        const headerMap = new Map(
          headers.map((item) => [item.id, item])
        )

        const enrichedRecords = records.map((record) => ({
          ...record,
          classId: headerMap.get(record.attendance_id)?.class_id || '',
          attendanceDate:
            headerMap.get(record.attendance_id)?.attendance_date || '',
        }))

        setAttendanceRows(enrichedRecords)
        setEnrollments(enrollmentData)
      } catch (err) {
        if (!cancelled) {
          setError(
            'Impossible de charger les statistiques : ' +
            (err.message || 'Erreur inconnue')
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadStatistics()

    return () => {
      cancelled = true
    }
  }, [schoolId, classes, range])

  const globalStats = useMemo(() => {
    const counts = emptyCounts()

    attendanceRows.forEach((record) => {
      addStatus(counts, record.status)
    })

    return {
      ...counts,
      students: new Set(enrollments.map((item) => item.membership_id)).size,
      calls: new Set(attendanceRows.map((item) => item.attendance_id)).size,
      rate: attendanceRate(counts),
    }
  }, [attendanceRows, enrollments])

  const classStats = useMemo(() => {
    return classes.map((schoolClass) => {
      const classRecords = attendanceRows.filter(
        (item) => item.classId === schoolClass.id
      )

      const counts = emptyCounts()
      classRecords.forEach((record) => addStatus(counts, record.status))

      const classStudents = new Set(
        enrollments
          .filter((item) => item.class_id === schoolClass.id)
          .map((item) => item.membership_id)
      )

      return {
        id: schoolClass.id,
        name: schoolClass.name,
        students: classStudents.size,
        ...counts,
        rate: attendanceRate(counts),
      }
    })
  }, [classes, attendanceRows, enrollments])

  const studentStats = useMemo(() => {
    if (!selectedClass) return []

    return students.map((student) => {
      const studentRecords = attendanceRows.filter(
        (record) =>
          record.classId === selectedClass &&
          record.student_membership_id === student.membershipId
      )

      const counts = emptyCounts()
      studentRecords.forEach((record) => addStatus(counts, record.status))

      return {
        id: student.membershipId,
        name: student.name,
        ...counts,
        rate: attendanceRate(counts),
      }
    }).sort((a, b) => a.name.localeCompare(b.name))
  }, [students, attendanceRows, selectedClass])

  const activeClassName =
    classes.find((item) => item.id === selectedClass)?.name || ''

  return (
    <section className="iq-advanced-stats">
      <div className="iq-stats-heading">
        <div>
          <h3>Statistiques avancées</h3>
          <p>Suivi global et détaillé de l'assiduité scolaire</p>
        </div>

        <div className="iq-stats-period">
          <label htmlFor="iq-stats-period">Période</label>
          <select
            id="iq-stats-period"
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
          >
            <option value="today">Aujourd'hui</option>
            <option value="week">Cette semaine</option>
            <option value="month">Ce mois</option>
            <option value="custom">Personnalisée</option>
          </select>
        </div>
      </div>

      {period === 'custom' && (
        <div className="iq-stats-custom-range">
          <label>
            Du
            <input
              type="date"
              value={customStart}
              max={customEnd}
              onChange={(event) => setCustomStart(event.target.value)}
            />
          </label>

          <label>
            Au
            <input
              type="date"
              value={customEnd}
              min={customStart}
              onChange={(event) => setCustomEnd(event.target.value)}
            />
          </label>
        </div>
      )}

      <p className="iq-stats-date-range">
        Période analysée : {range.start} au {range.end}
      </p>

      {loading && (
        <p className="iq-stats-message">Chargement des statistiques...</p>
      )}

      {error && (
        <p className="iq-stats-error">{error}</p>
      )}

      {!loading && !error && (
        <>
          <div className="iq-stats-cards">
            <article>
              <span>Élèves inscrits</span>
              <strong>{globalStats.students}</strong>
            </article>
            <article>
              <span>Appels enregistrés</span>
              <strong>{globalStats.calls}</strong>
            </article>
            <article>
              <span>Pointages individuels</span>
              <strong>{globalStats.total}</strong>
            </article>
            <article>
              <span>Taux de présence</span>
              <strong>{globalStats.rate}%</strong>
            </article>
          </div>

          <div className="iq-stats-status-grid">
            <div><strong>{globalStats.present}</strong><span>Présents</span></div>
            <div><strong>{globalStats.absent}</strong><span>Absents</span></div>
            <div><strong>{globalStats.late}</strong><span>En retard</span></div>
            <div><strong>{globalStats.excused}</strong><span>Excusés</span></div>
          </div>

          <div className="iq-stats-section">
            <h4>Résultats par classe</h4>

            <div className="iq-stats-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Classe</th>
                    <th>Élèves</th>
                    <th>Présents</th>
                    <th>Absents</th>
                    <th>Retards</th>
                    <th>Excusés</th>
                    <th>Taux</th>
                  </tr>
                </thead>
                <tbody>
                  {classStats.map((item) => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.students}</td>
                      <td>{item.present}</td>
                      <td>{item.absent}</td>
                      <td>{item.late}</td>
                      <td>{item.excused}</td>
                      <td>{item.rate}%</td>
                    </tr>
                  ))}

                  {classStats.length === 0 && (
                    <tr>
                      <td colSpan="7">Aucune classe disponible.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="iq-stats-section">
            <h4>
              Historique individuel
              {activeClassName ? ` — ${activeClassName}` : ''}
            </h4>

            <div className="iq-stats-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Élève</th>
                    <th>Présences</th>
                    <th>Absences</th>
                    <th>Retards</th>
                    <th>Excusés</th>
                    <th>Pointages</th>
                    <th>Taux</th>
                  </tr>
                </thead>
                <tbody>
                  {studentStats.map((item) => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.present}</td>
                      <td>{item.absent}</td>
                      <td>{item.late}</td>
                      <td>{item.excused}</td>
                      <td>{item.total}</td>
                      <td>{item.rate}%</td>
                    </tr>
                  ))}

                  {studentStats.length === 0 && (
                    <tr>
                      <td colSpan="7">
                        Aucun élève ou pointage disponible pour cette classe.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  )
}