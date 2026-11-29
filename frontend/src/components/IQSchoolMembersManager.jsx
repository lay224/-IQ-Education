import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import './IQSchoolMembersManager.css'

export default function IQSchoolMembersManager({ profile }) {
  const [schools, setSchools] = useState([])
  const [selectedSchool, setSelectedSchool] = useState('')
  const [members, setMembers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState('')
  const [message, setMessage] = useState('')

  const loadMembers = useCallback(async () => {
    if (!profile?.id) {
      setSchools([])
      setMembers([])
      setLoading(false)
      return
    }

    setLoading(true)
    setMessage('')

    const { data: adminData, error: adminError } = await supabase
      .from('school_memberships')
      .select('school_id,schools(name,city,country)')
      .eq('user_id', profile.id)
      .eq('role', 'admin')
      .eq('status', 'approved')

    if (adminError) {
      setMessage('Impossible de charger les établissements administrés : ' + adminError.message)
      setLoading(false)
      return
    }

    const adminSchools = (adminData || []).map((item) => ({
      id: item.school_id,
      name: item.schools?.name || 'Établissement',
      city: item.schools?.city || '',
      country: item.schools?.country || '',
    }))

    setSchools(adminSchools)

    if (!adminSchools.length) {
      setMembers([])
      setSelectedSchool('')
      setLoading(false)
      return
    }

    const currentSchool = adminSchools.some((school) => school.id === selectedSchool)
      ? selectedSchool
      : adminSchools[0].id

    setSelectedSchool(currentSchool)

    const { data: membershipData, error: membershipError } = await supabase
      .from('school_memberships')
      .select('id,school_id,user_id,role,status,created_at')
      .eq('school_id', currentSchool)
      .eq('status', 'approved')
      .in('role', ['student', 'teacher'])
      .order('created_at', { ascending: false })

    if (membershipError) {
      setMessage('Impossible de charger les membres : ' + membershipError.message)
      setMembers([])
      setLoading(false)
      return
    }

    const userIds = [...new Set((membershipData || []).map((item) => item.user_id))]

    if (!userIds.length) {
      setMembers([])
      setLoading(false)
      return
    }

    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('id,first_name,last_name,username,avatar_url,level')
      .in('id', userIds)

    if (profileError) {
      setMessage('Impossible de charger les profils : ' + profileError.message)
      setMembers(membershipData || [])
      setLoading(false)
      return
    }

    const profileMap = new Map(
      (profileData || []).map((item) => [item.id, item])
    )

    setMembers((membershipData || []).map((item) => ({
      ...item,
      memberProfile: profileMap.get(item.user_id) || null,
    })))

    setLoading(false)
  }, [profile?.id, selectedSchool])

  useEffect(() => {
    loadMembers()
  }, [loadMembers])

  async function changeSchool(event) {
    setSelectedSchool(event.target.value)
  }

  async function promoteMember(member) {
    const person = member.memberProfile
    const name = person
      ? `${person.first_name || ''} ${person.last_name || ''}`.trim()
      : 'cet élève'

    if (!window.confirm(`Promouvoir ${name || 'cet élève'} au rang d'enseignant ?`)) {
      return
    }

    setSavingId(member.id)
    setMessage('Promotion en cours...')

    const { error } = await supabase.rpc('iq_school_promote_student', {
      p_membership_id: member.id,
    })

    if (error) {
      setMessage('Promotion impossible : ' + error.message)
    } else {
      setMessage('Cet élève est maintenant enseignant.')
      await loadMembers()
    }

    setSavingId('')
  }

  async function removeMember(member) {
    const person = member.memberProfile
    const name = person
      ? `${person.first_name || ''} ${person.last_name || ''}`.trim()
      : 'ce membre'

    if (!window.confirm(`Retirer ${name || 'ce membre'} de cet établissement ? Son compte IQ Éducation ne sera pas supprimé.`)) {
      return
    }

    setSavingId(member.id)
    setMessage('Retrait en cours...')

    const { error } = await supabase.rpc('iq_school_remove_member', {
      p_membership_id: member.id,
    })

    if (error) {
      setMessage('Retrait impossible : ' + error.message)
    } else {
      setMessage('Le membre a été retiré de cet établissement.')
      await loadMembers()
    }

    setSavingId('')
  }

  const normalizedSearch = search.trim().toLocaleLowerCase()
  const filteredMembers = members.filter((member) => {
    const person = member.memberProfile
    const name = `${person?.first_name || ''} ${person?.last_name || ''} ${person?.username || ''}`

    return (
      name.toLocaleLowerCase().includes(normalizedSearch) ||
      member.user_id.toLowerCase().includes(normalizedSearch)
    )
  })

  if (!loading && schools.length === 0) {
    return null
  }

  return (
    <section className="iq-school-members">
      <div className="iq-school-members-heading">
        <div>
          <span className="iq-school-eyebrow">ESPACE ADMINISTRATEUR</span>
          <h3>Gestion des élèves et enseignants</h3>
          <p>Consulte les membres approuvés et gère leurs rôles.</p>
        </div>
        <div className="iq-school-members-count">
          <strong>{members.length}</strong>
          <span>Membres</span>
        </div>
      </div>

      {message && (
        <div className="iq-school-members-message" role="status">
          {message}
        </div>
      )}

      {schools.length > 1 && (
        <label className="iq-school-members-field">
          Établissement
          <select value={selectedSchool} onChange={changeSchool}>
            {schools.map((school) => (
              <option key={school.id} value={school.id}>
                {school.name} — {school.city}
              </option>
            ))}
          </select>
        </label>
      )}

      <input
        className="iq-school-members-search"
        type="search"
        placeholder="Rechercher un membre par nom ou identifiant..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {loading ? (
        <p className="iq-school-members-empty">Chargement des membres...</p>
      ) : filteredMembers.length === 0 ? (
        <div className="iq-school-members-empty">
          <span>👥</span>
          <strong>Aucun membre trouvé</strong>
          <p>Les élèves et enseignants approuvés apparaîtront ici.</p>
        </div>
      ) : (
        <div className="iq-school-members-list">
          {filteredMembers.map((member) => {
            const person = member.memberProfile
            const fullName = `${person?.first_name || ''} ${person?.last_name || ''}`.trim()
            const displayName = fullName || person?.username || 'Membre IQ Éducation'
            const initials = displayName
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((part) => part[0])
              .join('')
              .toUpperCase()

            return (
              <article className="iq-school-member-card" key={member.id}>
                <div className="iq-school-member-avatar">
                  {person?.avatar_url ? (
                    <img src={person.avatar_url} alt="" />
                  ) : (
                    <span>{initials || 'IQ'}</span>
                  )}
                </div>

                <div className="iq-school-member-info">
                  <strong>{displayName}</strong>
                  <span>
                    {person?.username ? `@${person.username}` : `Compte ${member.user_id.slice(0, 8)}…`}
                  </span>
                  {person?.level && <small>{person.level}</small>}
                </div>

                <span className={`iq-school-member-role ${member.role}`}>
                  {member.role === 'teacher' ? 'Enseignant' : 'Élève'}
                </span>

                <div className="iq-school-member-actions">
                  {member.role === 'student' && (
                    <button
                      type="button"
                      className="promote"
                      disabled={Boolean(savingId)}
                      onClick={() => promoteMember(member)}
                    >
                      {savingId === member.id ? 'Traitement...' : 'Promouvoir'}
                    </button>
                  )}
                  <button
                    type="button"
                    className="remove"
                    disabled={Boolean(savingId)}
                    onClick={() => removeMember(member)}
                  >
                    {savingId === member.id ? 'Traitement...' : 'Retirer'}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <p className="iq-school-members-note">
        Les administrateurs ne sont pas modifiables depuis cette liste.
        Le retrait d'un membre ne supprime pas son compte IQ Éducation.
      </p>
    </section>
  )
}