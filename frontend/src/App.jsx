import DirectVideoCall from './components/DirectVideoCall'
import { DirectVoiceRecorder, DirectVoicePlayer } from './components/DirectVoiceMessage'
import { DirectImageSender, DirectImagePlayer } from './components/DirectImageMessage'
import { DirectVideoSender, DirectVideoPlayer } from './components/DirectVideoMessage'
import StickerPicker, { STICKERS, StickerArtwork } from './components/StickerPicker'
import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import VideoRoom from './components/VideoRoom'
import VirtualClassroom from './components/VirtualClassroom'
import IQSchool from './components/IQSchool'
import IQAI from './components/IQAI'
import IQCareer from './components/IQCareer'
import IQAcademy from './components/IQAcademy'
import IQProgress from './components/IQProgress'
import IQScience from './components/IQScience'
import TeacherDiplomaVerification from './components/TeacherDiplomaVerification'
import './App.css'

import IQCommunity from './components/IQCommunity'
import IQLibrary from './components/IQLibrary'
import IQMarketplace from './components/IQMarketplace';
import MyClasses from './components/MyClasses';
import IQPay from './components/IQPay';
function ModuleIcon({ name }) {
  const commonProps = {
    width: 25,
    height: 25,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true
  }

  switch (name) {
    case "overview":
      return <svg {...commonProps}>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5.5 9.5V21h13V9.5" />
        <path d="M9.5 21v-6h5v6" />
      </svg>

    case "school":
      return <svg {...commonProps}>
        <path d="M4 21V5h16v16" />
        <path d="M2 21h20" />
        <path d="M8 9h2M14 9h2M8 13h2M14 13h2" />
        <path d="M10 21v-4h4v4M9 5V3h6v2" />
      </svg>

    case "teachers":
      return <svg {...commonProps}>
        <circle cx="9" cy="7" r="3" />
        <path d="M3 20v-2a6 6 0 0 1 12 0v2" />
        <path d="M16 4.5a3 3 0 0 1 0 5.8" />
        <path d="M18 14a5 5 0 0 1 3 4.5V20" />
      </svg>

    case "academy":
      return <svg {...commonProps}>
        <path d="m2 9 10-5 10 5-10 5L2 9Z" />
        <path d="M6 11v5c3.5 3 8.5 3 12 0v-5" />
        <path d="M22 9v7" />
      </svg>

    case "live":
      return <svg {...commonProps}>
        <rect x="3" y="6" width="13" height="12" rx="2" />
        <path d="m16 10 5-3v10l-5-3" />
        <path d="M7 3h5M9.5 3v3" />
      </svg>

    case "library":
      return <svg {...commonProps}>
        <path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H11v17H5.5A2.5 2.5 0 0 0 3 22V5.5Z" />
        <path d="M21 5.5A2.5 2.5 0 0 0 18.5 3H13v17h5.5a2.5 2.5 0 0 1 2.5 2V5.5Z" />
        <path d="M6 7h2M15 7h3" />
      </svg>

    case "ai":
      return <svg {...commonProps}>
        <rect x="4" y="5" width="16" height="14" rx="3" />
        <path d="M9 10h.01M15 10h.01M9 14c1.5 1.5 4.5 1.5 6 0" />
        <path d="M8 2v3M16 2v3M8 19v3M16 19v3M2 9h2M2 15h2M20 9h2M20 15h2" />
      </svg>

    case "science":
      return <svg {...commonProps}>
        <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3" />
        <path d="M7 15h10M9 12h6" />
        <circle cx="10" cy="17" r=".7" />
        <circle cx="14" cy="16" r=".7" />
      </svg>

    case "community":
      return <svg {...commonProps}>
        <circle cx="9" cy="8" r="3" />
        <circle cx="17" cy="9" r="2.5" />
        <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
        <path d="M15 15a5 5 0 0 1 6.5 5" />
      </svg>

    case "career":
      return <svg {...commonProps}>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        <path d="M3 12h18M10 12v2h4v-2" />
      </svg>

    case "progress":
      return <svg {...commonProps}>
        <path d="M3 3v18h18" />
        <path d="m6 15 4-4 3 2 6-7" />
        <path d="M14 6h5v5" />
      </svg>

    case "marketplace":
      return <svg {...commonProps}>
        <path d="M4 8h16l-1 12H5L4 8Z" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3" />
        <path d="M9 13v.01M15 13v.01" />
      </svg>

    case "pay":
      return <svg {...commonProps}>
        <rect x="2" y="5" width="20" height="14" rx="2.5" />
        <path d="M2 10h20M6 15h4" />
      </svg>

    case "classes":
      return <svg {...commonProps}>
        <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
      </svg>

    case "professor3d":
      return <svg {...commonProps}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </svg>

    default:
      return <svg {...commonProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12h8M12 8v8" />
      </svg>
  }
}

function App() {
  const [page, setPage] = useState('home')
  const [message, setMessage] = useState('')
  const [profile, setProfile] = useState(null)
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({ first_name: '', last_name: '', username: '' })
  const [profileSaving, setProfileSaving] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [classes, setClasses] = useState([])
  const [classForm, setClassForm] = useState({
    name: '',
    subject: '',
    level: '',
  })
  const [classImageFile, setClassImageFile] = useState(null)
  const [inviteCode, setInviteCode] = useState('')
  const [classLoading, setClassLoading] = useState(false)
  const [classImageUpdating, setClassImageUpdating] = useState(null)
  const [selectedClass, setSelectedClass] = useState(null)
  const [messages, setMessages] = useState([])
  const [messageDraft, setMessageDraft] = useState('')
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [connectedMembers, setConnectedMembers] = useState([])
  const [presenceStatus, setPresenceStatus] = useState('En attente')
  const [activeModule, setActiveModule] = useState('overview')
  const [moduleSearch, setModuleSearch] = useState('')
  const moduleQuery = moduleSearch.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase()
  const [teacherProfiles, setTeacherProfiles] = useState([])
  const [teacherLoading, setTeacherLoading] = useState(false)
  const [teacherSaving, setTeacherSaving] = useState(false)
  const [teacherAvatarUploading, setTeacherAvatarUploading] = useState(false)
  const [teacherSearch, setTeacherSearch] = useState("")
  const [teacherSubjectFilter, setTeacherSubjectFilter] = useState("")
  const [teacherLevelFilter, setTeacherLevelFilter] = useState("")
  const [tutoringRequests, setTutoringRequests] = useState([])
  const [tutoringRequestPeople, setTutoringRequestPeople] = useState({})
  const [tutoringRequestsLoading, setTutoringRequestsLoading] = useState(false)
  const [selectedTeacherForRequest, setSelectedTeacherForRequest] = useState(null)
  const [tutoringRequestForm, setTutoringRequestForm] = useState({
    subject: "",
    level: "",
    message: "",
    preferred_schedule: ""
  })
  const [tutoringRequestSending, setTutoringRequestSending] = useState(false)
  const normalizeTeacherText = (value) => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr")
  const publishedTeacherProfiles = teacherProfiles.filter(item => item.is_published === true)
  const teacherSearchTerm = normalizeTeacherText(teacherSearch.trim())
  const teacherSubjectOptions = Array.from(new Set(publishedTeacherProfiles.flatMap(item => Array.isArray(item.subjects) ? item.subjects : []))).filter(Boolean).sort((a, b) => String(a).localeCompare(String(b), "fr"))
  const teacherLevelOptions = Array.from(new Set(publishedTeacherProfiles.flatMap(item => Array.isArray(item.levels) ? item.levels : []))).filter(Boolean).sort((a, b) => String(a).localeCompare(String(b), "fr"))

  const filteredTeacherProfiles = publishedTeacherProfiles.filter(item => {
    const subjects = Array.isArray(item.subjects) ? item.subjects : []
    const levels = Array.isArray(item.levels) ? item.levels : []
    const text = normalizeTeacherText([item.first_name, item.last_name, item.bio, item.qualifications, ...subjects, ...levels].filter(Boolean).join(" "))
    const matchesSearch = !teacherSearchTerm || text.includes(teacherSearchTerm)
    const matchesSubject = !teacherSubjectFilter || subjects.some(value => normalizeTeacherText(value) === normalizeTeacherText(teacherSubjectFilter))
    const matchesLevel = !teacherLevelFilter || levels.some(value => normalizeTeacherText(value) === normalizeTeacherText(teacherLevelFilter))
    return matchesSearch && matchesSubject && matchesLevel
  })

  // IQ Messages : états de la messagerie privée
  const [studentSearch, setStudentSearch] = useState('')
  const [studentResults, setStudentResults] = useState([])
  const [studentSearchLoading, setStudentSearchLoading] = useState(false)
  const [directConversations, setDirectConversations] = useState([])
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0)
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [directMessages, setDirectMessages] = useState([])
  const [directMessageDraft, setDirectMessageDraft] = useState('')
  const [replyToMessage, setReplyToMessage] = useState(null)
  const [directMessagesLoading, setDirectMessagesLoading] = useState(false)
  const [directMessageSending, setDirectMessageSending] = useState(false)
  const [forwardMessage, setForwardMessage] = useState(null)
  const [forwardTargetId, setForwardTargetId] = useState('')
  const [forwarding, setForwarding] = useState(false)
  const [deletingMessageId, setDeletingMessageId] = useState(null)
  const [editingMessageId, setEditingMessageId] = useState(null)
  const [directMessageReactions, setDirectMessageReactions] = useState([])
  const [stickerPickerOpen, setStickerPickerOpen] = useState(false)

  const [teacherForm, setTeacherForm] = useState({
    bio: '',
    subjects: '',
    levels: '',
    qualifications: '',
    hourly_rate: '',
    teaching_mode: 'online',
    is_published: false,
    avatar_url: '',
  })

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    level: '',
  })

  async function rechercherEtudiants() {
    const recherche = studentSearch.trim()

    if (recherche.length < 2) {
      setStudentResults([])
      setMessage('Saisis au moins 2 caractères pour rechercher.')
      return
    }

    setStudentSearchLoading(true)
    setMessage('')

    const { data, error } = await supabase.rpc('search_students', {
      search_text: recherche
    })

    if (error) {
      setMessage('Erreur de recherche : ' + error.message)
      setStudentResults([])
    } else {
      setStudentResults(data || [])
    }

    setStudentSearchLoading(false)
  }

  async function ouvrirConversationPrivee(etudiant) {
    if (!etudiant?.id) {
      setMessage('Étudiant invalide.')
      return
    }

    setMessage('')

    const { data, error } = await supabase.rpc(
      'create_or_get_direct_conversation',
      { other_user_id: etudiant.id }
    )

    if (error) {
      setMessage('Impossible d’ouvrir la conversation : ' + error.message)
      return
    }

    setSelectedConversation({
      id: data,
      otherUser: etudiant
    })

    setDirectMessages([])
    setDirectMessagesLoading(true)

    const { data: messagesData, error: messagesError } = await supabase
      .from('direct_messages')
      .select('id, conversation_id, sender_id, body, message_type, audio_path, image_path, video_path, created_at, read_at, reply_to_message_id, edited_at')
      .eq('conversation_id', data)
      .order('created_at', { ascending: true })

    if (messagesError) {
      setMessage('Conversation ouverte, mais chargement impossible : ' + messagesError.message)
    } else {
      const messages = messagesData || []
      setDirectMessages(messages)
      await chargerReactionsMessages(messages)

      const unreadIds = messages
        .filter(msg => msg.sender_id !== profile?.id && !msg.read_at)
        .map(msg => msg.id)

      if (unreadIds.length > 0) {
        const readAt = new Date().toISOString()

        const { error: readError } = await supabase.rpc(
          'mark_direct_messages_read',
          { target_conversation_id: data }
        )

        if (readError) {
          setMessage('Messages chargés, mais lecture non enregistrée : ' + readError.message)
        } else {
          setDirectMessages(previous =>
            previous.map(msg =>
              unreadIds.includes(msg.id)
                ? { ...msg, read_at: readAt }
                : msg
            )
          )
        }
      }
    }

    await chargerNombreMessagesNonLus()
    await chargerConversations()

    setDirectMessagesLoading(false)
  }

  async function chargerReactionsMessages(messages) {
    const messageIds = messages
      .filter(msg => msg.message_type !== 'deleted')
      .map(msg => msg.id)

    if (messageIds.length === 0) {
      setDirectMessageReactions([])
      return
    }

    const { data, error } = await supabase
      .from('direct_message_reactions')
      .select('id, message_id, user_id, emoji')
      .in('message_id', messageIds)

    if (error) {
      setMessage('Impossible de charger les réactions : ' + error.message)
      return
    }

    setDirectMessageReactions(data || [])
  }

  async function reagirMessagePrive(msg, emoji) {
    if (!profile?.id || !msg?.id || msg.message_type === 'deleted') return

    const maReaction = directMessageReactions.find(
      reaction =>
        reaction.message_id === msg.id &&
        reaction.user_id === profile.id
    )

    if (maReaction?.emoji === emoji) {
      const { error } = await supabase
        .from('direct_message_reactions')
        .delete()
        .eq('message_id', msg.id)
        .eq('user_id', profile.id)

      if (error) {
        setMessage('Impossible de retirer la réaction : ' + error.message)
        return
      }

      setDirectMessageReactions(previous =>
        previous.filter(reaction =>
          !(reaction.message_id === msg.id &&
            reaction.user_id === profile.id)
        )
      )
      return
    }

    const { data, error } = await supabase
      .from('direct_message_reactions')
      .upsert(
        {
          message_id: msg.id,
          user_id: profile.id,
          emoji
        },
        { onConflict: 'message_id,user_id' }
      )
      .select('id, message_id, user_id, emoji')
      .single()

    if (error) {
      setMessage('Impossible d’enregistrer la réaction : ' + error.message)
      return
    }

    setDirectMessageReactions(previous => [
      ...previous.filter(reaction =>
        !(reaction.message_id === msg.id &&
          reaction.user_id === profile.id)
      ),
      data
    ])
  }

  async function envoyerMessagePrive() {
    const contenu = directMessageDraft.trim()

    if (!selectedConversation?.id || !profile?.id || !contenu) {
      return
    }

    setDirectMessageSending(true)
    setMessage('')

    const { data, error } = await supabase
      .from('direct_messages')
      .insert({
        conversation_id: selectedConversation.id,
        sender_id: profile.id,
        body: contenu,
        reply_to_message_id: replyToMessage?.id || null
      })
      .select('id, conversation_id, sender_id, body, message_type, audio_path, image_path, video_path, created_at, read_at, reply_to_message_id, edited_at')
      .single()

    if (error) {
      setMessage('Impossible d’envoyer le message : ' + error.message)
    } else {
      setDirectMessages(previous => [...previous, data])
      setDirectMessageDraft('')
      setReplyToMessage(null)
    }

    setDirectMessageSending(false)
  }

  async function envoyerStickerPrive(stickerId) {
    const sticker = STICKERS.find(item => item.id === stickerId)

    if (!sticker || !selectedConversation?.id || !profile?.id || directMessageSending) {
      return
    }

    setDirectMessageSending(true)
    setMessage('')

    const { data, error } = await supabase
      .from('direct_messages')
      .insert({
        conversation_id: selectedConversation.id,
        sender_id: profile.id,
        body: sticker.id,
        message_type: 'sticker',
        reply_to_message_id: replyToMessage?.id || null
      })
      .select('id, conversation_id, sender_id, body, message_type, audio_path, image_path, video_path, created_at, read_at, reply_to_message_id, edited_at')
      .single()

    if (error) {
      setMessage('Impossible d’envoyer le sticker : ' + error.message)
    } else {
      setDirectMessages(previous => [...previous, data])
      setReplyToMessage(null)
      setStickerPickerOpen(false)
    }

    setDirectMessageSending(false)
  }

  async function modifierMessagePrive() {
    const contenu = directMessageDraft.trim()

    if (!editingMessageId || !contenu || !profile?.id) return

    setDirectMessageSending(true)
    setMessage('')

    const { error } = await supabase.rpc('edit_direct_message', {
      target_message_id: editingMessageId,
      new_body: contenu
    })

    if (error) {
      setMessage('Impossible de modifier le message : ' + error.message)
    } else {
      setDirectMessages(previous =>
        previous.map(msg =>
          msg.id === editingMessageId
            ? { ...msg, body: contenu, edited_at: new Date().toISOString() }
            : msg
        )
      )
      setDirectMessageDraft('')
      setEditingMessageId(null)
      setMessage('Message modifié avec succès.')
    }

    setDirectMessageSending(false)
  }

  async function transfererMessagePrive() {
    if (!forwardMessage || !forwardTargetId || !profile?.id) return

    setForwarding(true)
    setMessage('')
    let nouvelleImagePath = null
    let nouveauVideoPath = null

    try {
      const typeMessage = forwardMessage.message_type

      if (!['text', 'sticker', 'image', 'video'].includes(typeMessage)) {
        setMessage('Ce type de message ne peut pas être transféré.')
        return
      }

      if (typeMessage === 'image') {
        if (!forwardMessage.image_path) {
          setMessage('La photo à transférer est introuvable.')
          return
        }

        const { data: fichierImage, error: downloadError } = await supabase.storage
          .from('direct-message-images')
          .download(forwardMessage.image_path)

        if (downloadError) {
          setMessage('Impossible de récupérer la photo : ' + downloadError.message)
          return
        }

        const extension = forwardMessage.image_path.split('.').pop()?.toLowerCase() || 'jpg'
        nouvelleImagePath = `${forwardTargetId}/${profile.id}/${crypto.randomUUID()}.${extension}`

        const { error: uploadError } = await supabase.storage
          .from('direct-message-images')
          .upload(nouvelleImagePath, fichierImage, {
            contentType: fichierImage.type || 'image/jpeg',
            upsert: false
          })

        if (uploadError) {
          nouvelleImagePath = null
          setMessage('Impossible de copier la photo : ' + uploadError.message)
          return
        }
      }

      if (typeMessage === 'video') {
        if (!forwardMessage.video_path) {
          setMessage('La vidéo à transférer est introuvable.')
          return
        }

        const { data: fichierVideo, error: downloadError } = await supabase.storage
          .from('direct-message-videos')
          .download(forwardMessage.video_path)

        if (downloadError) {
          setMessage('Impossible de récupérer la vidéo : ' + downloadError.message)
          return
        }

        const extension = forwardMessage.video_path.split('.').pop()?.toLowerCase() || 'mp4'
        nouveauVideoPath = `${forwardTargetId}/${profile.id}/${crypto.randomUUID()}.${extension}`

        const { error: uploadError } = await supabase.storage
          .from('direct-message-videos')
          .upload(nouveauVideoPath, fichierVideo, {
            contentType: fichierVideo.type || (extension === 'webm' ? 'video/webm' : 'video/mp4'),
            upsert: false
          })

        if (uploadError) {
          nouveauVideoPath = null
          setMessage('Impossible de copier la vidéo : ' + uploadError.message)
          return
        }
      }

      const nouveauMessage = {
        conversation_id: forwardTargetId,
        sender_id: profile.id,
        body: ['image', 'video'].includes(typeMessage) ? '' : forwardMessage.body,
        message_type: typeMessage
      }

      if (nouvelleImagePath) nouveauMessage.image_path = nouvelleImagePath
      if (nouveauVideoPath) nouveauMessage.video_path = nouveauVideoPath

      const { error } = await supabase
        .from('direct_messages')
        .insert(nouveauMessage)

      if (error) {
        if (nouvelleImagePath) {
          await supabase.storage.from('direct-message-images').remove([nouvelleImagePath])
        }
        if (nouveauVideoPath) {
          await supabase.storage.from('direct-message-videos').remove([nouveauVideoPath])
        }
        setMessage('Impossible de transférer le message : ' + error.message)
      } else {
        setMessage('Message transféré avec succès.')
        setForwardMessage(null)
        setForwardTargetId('')
        await chargerConversations()
      }
    } catch (err) {
      if (nouvelleImagePath) {
        await supabase.storage.from('direct-message-images').remove([nouvelleImagePath])
      }
      if (nouveauVideoPath) {
        await supabase.storage.from('direct-message-videos').remove([nouveauVideoPath])
      }
      setMessage('Erreur pendant le transfert : ' + err.message)
    } finally {
      setForwarding(false)
    }
  }

  async function supprimerMessagePrive(msg, pourTous = false) {
    if (!msg?.id || deletingMessageId) return

    const confirmation = window.confirm(
      pourTous
        ? "Supprimer définitivement ce message pour tous les participants ?"
        : "Supprimer ce message uniquement pour toi ?"
    )

    if (!confirmation) return

    setDeletingMessageId(msg.id)
    setMessage('')

    try {
      const { error } = await supabase.rpc('delete_direct_message', {
        target_message_id: msg.id,
        delete_for_everyone: pourTous
      })

      if (error) {
        setMessage('Impossible de supprimer le message : ' + error.message)
      } else if (pourTous) {
        const erreursNettoyage = []

        if (msg.image_path) {
          const { error: storageError } = await supabase.storage
            .from('direct-message-images')
            .remove([msg.image_path])
          if (storageError) erreursNettoyage.push('photo : ' + storageError.message)
        }

        if (msg.video_path) {
          const { error: storageError } = await supabase.storage
            .from('direct-message-videos')
            .remove([msg.video_path])
          if (storageError) erreursNettoyage.push('vidéo : ' + storageError.message)
        }

        setDirectMessages(previous =>
          previous.map(item =>
            item.id === msg.id
              ? { ...item, body: '', message_type: 'deleted', audio_path: null, image_path: null, video_path: null }
              : item
          )
        )

        setMessage(
          erreursNettoyage.length
            ? 'Message supprimé pour tous, mais nettoyage incomplet (' + erreursNettoyage.join('; ') + ').'
            : 'Message supprimé pour tous.'
        )
      } else {
        setDirectMessages(previous =>
          previous.filter(item => item.id !== msg.id)
        )
        setMessage('Message supprimé pour toi.')
      }
    } catch (err) {
      setMessage('Erreur pendant la suppression : ' + err.message)
    } finally {
      setDeletingMessageId(null)
    }
  }

  async function chargerConversations() {
    const { data, error } = await supabase.rpc(
      'get_my_direct_conversations'
    )

    if (error) {
      setMessage('Impossible de charger les conversations : ' + error.message)
      return
    }

    setDirectConversations(data || [])
  }

  async function chargerNombreMessagesNonLus() {
    const { data, error } = await supabase.rpc(
      'get_unread_direct_messages_count'
    )

    if (error) {
      console.error('Erreur compteur messages non lus :', error.message)
      return
    }

    setUnreadMessagesCount(Number(data || 0))
  }

  async function chargerProfil(user) {
    const { data, error } = await supabase
      .from('profiles')
      .select('id,first_name,last_name,level,avatar_url,username')
      .eq('id', user.id)
      .single()

    if (error) {
      setMessage('Impossible de charger ton profil : ' + error.message)
      setPage('login')
      return
    }

    setProfile(data)
    setProfileForm({
      first_name: data.first_name || '',
      last_name: data.last_name || '',
      username: data.username || '',
    })
    setMessage('')
    setPage('dashboard')
  }

  async function enregistrerProfil(event) {
    event.preventDefault()

    const first_name = profileForm.first_name.trim()
    const last_name = profileForm.last_name.trim()
    const username = profileForm.username.trim().toLowerCase()

    if (!first_name || !last_name || !username) {
      setMessage('Remplis le prénom, le nom et le nom d’utilisateur.')
      return
    }

    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
      setMessage('Le nom d’utilisateur doit contenir 3 à 20 caractères : lettres, chiffres ou _.')
      return
    }

    setProfileSaving(true)
    setMessage('Enregistrement du profil...')

    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          first_name,
          last_name,
          username,
          updated_at: new Date().toISOString(),
        })
        .eq('id', profile.id)
        .select('id,first_name,last_name,level,avatar_url,username')
        .single()

      if (error) throw error

      setProfile(data)
      setProfileForm({
        first_name: data.first_name || '',
        last_name: data.last_name || '',
        username: data.username || '',
      })
      setEditingProfile(false)
      setMessage('Profil mis à jour avec succès !')
    } catch (error) {
      if (error.code === '23505') {
        setMessage('Ce nom d’utilisateur est déjà utilisé. Choisis-en un autre.')
      } else {
        setMessage('Impossible de modifier le profil : ' + error.message)
      }
    } finally {
      setProfileSaving(false)
    }
  }

  async function televerserAvatar(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setMessage('Choisis un fichier image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage('La photo doit peser 5 Mo maximum.')
      return
    }

    setAvatarUploading(true)
    setMessage('Envoi de la photo...')

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser()
      if (userError) throw userError
      if (!userData.user) throw new Error('Connexion obligatoire.')

      const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      const filePath = userData.user.id + '/profiles/avatar-' + Date.now() + '.' + extension

      const { error: uploadError } = await supabase.storage
        .from('iq-education-images')
        .upload(filePath, file, { contentType: file.type, upsert: false })

      if (uploadError) throw uploadError

      const { data: urlData } = supabase.storage
        .from('iq-education-images')
        .getPublicUrl(filePath)

      const avatarUrl = urlData.publicUrl

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl })
        .eq('id', userData.user.id)

      if (updateError) throw updateError

      setProfile(current => ({ ...current, avatar_url: avatarUrl }))
      setMessage('Photo de profil mise à jour !')
    } catch (error) {
      setMessage('Impossible d’enregistrer la photo : ' + error.message)
    } finally {
      setAvatarUploading(false)
    }
  }

  useEffect(() => {
    let actif = true

    async function verifierSession() {
      const { data, error } = await supabase.auth.getSession()

      if (!actif) return

      if (error) {
        setMessage('Erreur de session : ' + error.message)
        return
      }

      if (data.session) {
        await chargerProfil(data.session.user)
      }
    }

    verifierSession()

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event) => {
        if (event === 'SIGNED_OUT') {
          setProfile(null)
          setPage('home')
        }
      }
    )

    return () => {
      actif = false
      listener.subscription.unsubscribe()
    }
  }, [])

  async function chargerClasses() {
    const { data, error } = await supabase
      .from('classes')
      .select('id, name, subject, level, invite_code, created_by, image_url')
      .order('created_at', { ascending: false })

    if (error) {
      setMessage('Erreur de chargement des classes : ' + error.message)
      return
    }

    const classesData = data || []
    const creatorIds = [
      ...new Set(classesData.map(classe => classe.created_by).filter(Boolean))
    ]

    let creatorProfiles = []

    if (creatorIds.length > 0) {
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, first_name, last_name')
        .in('id', creatorIds)

      if (!profilesError) {
        creatorProfiles = profilesData || []
      }
    }

    const enrichedClasses = classesData.map(classe => ({
      ...classe,
      creator: creatorProfiles.find(person => person.id === classe.created_by) || null
    }))

    setClasses(enrichedClasses)
  }

  useEffect(() => {
    if (profile) {
      chargerClasses()
    } else {
      setClasses([])
    }
  }, [profile])

  useEffect(() => {
    if (profile && activeModule === 'messages') {
      chargerConversations()
      chargerNombreMessagesNonLus()
    }
  }, [profile, activeModule])

  async function creerClasse(event) {
    event.preventDefault()
    setClassLoading(true)
    setMessage('Création de la classe...')

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError
      if (!userData.user) throw new Error('Connexion obligatoire.')

      let imageUrl = null

      if (classImageFile) {
        if (!classImageFile.type.startsWith('image/')) {
          throw new Error('Choisis un fichier image valide.')
        }

        if (classImageFile.size > 5 * 1024 * 1024) {
          throw new Error('L’image ne doit pas dépasser 5 Mo.')
        }

        const extension = (
          classImageFile.name.split('.').pop() || 'jpg'
        ).toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'

        const filePath =
          userData.user.id + '/classes/groupe-' +
          Date.now() + '.' + extension

        const { error: uploadError } = await supabase.storage
          .from('iq-education-images')
          .upload(filePath, classImageFile, {
            contentType: classImageFile.type,
            upsert: false,
          })

        if (uploadError) throw uploadError

        const { data: publicData } = supabase.storage
          .from('iq-education-images')
          .getPublicUrl(filePath)

        imageUrl = publicData.publicUrl
      }

      const { error } = await supabase
        .from('classes')
        .insert({
          name: classForm.name.trim(),
          subject: classForm.subject.trim(),
          level: classForm.level.trim(),
          created_by: userData.user.id,
          image_url: imageUrl,
        })

      if (error) throw error

      setClassForm({ name: '', subject: '', level: '' })
      setClassImageFile(null)
      setMessage('Classe créée avec succès !')
      await chargerClasses()
    } catch (error) {
      setMessage('Erreur : ' + error.message)
    } finally {
      setClassLoading(false)
    }
  }


  async function modifierImageClasse(classe, event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    try {
      if (!file.type.startsWith('image/')) {
        throw new Error('Choisis un fichier image valide.');
      }

      if (file.size > 5 * 1024 * 1024) {
        throw new Error('L’image ne doit pas dépasser 5 Mo.');
      }

      setClassImageUpdating(classe.id);
      setMessage('Modification de l’image en cours...');

      const { data, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!data?.user) throw new Error('Tu dois être connecté.');

      const extension = (
        file.name.split('.').pop() || 'jpg'
      ).toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';

      const filePath =
        data.user.id + '/classes/groupe-' + Date.now() + '.' + extension;

      const { error: uploadError } = await supabase.storage
        .from('iq-education-images')
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from('iq-education-images')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('classes')
        .update({ image_url: publicData.publicUrl })
        .eq('id', classe.id)
        .eq('created_by', data.user.id);

      if (updateError) throw updateError;

      await chargerClasses();
      setMessage('Image du groupe modifiée avec succès !');
    } catch (error) {
      setMessage('Erreur : ' + error.message);
    } finally {
      setClassImageUpdating(null);
      input.value = '';
    }
  }

  async function supprimerImageClasse(classe) {
    try {
      setClassImageUpdating(classe.id);

      const { data, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!data?.user) throw new Error('Tu dois être connecté.');

      const { error } = await supabase
        .from('classes')
        .update({ image_url: null })
        .eq('id', classe.id)
        .eq('created_by', data.user.id);

      if (error) throw error;

      await chargerClasses();
      setMessage('Image supprimée. L’icône par défaut est rétablie.');
    } catch (error) {
      setMessage('Erreur : ' + error.message);
    } finally {
      setClassImageUpdating(null);
    }
  }

  async function rejoindreClasse(event) {
    event.preventDefault()
    setClassLoading(true)
    setMessage('Recherche de la classe...')

    try {
      const { error } = await supabase.rpc('join_class_by_code', {
        p_code: inviteCode.trim(),
      })

      if (error) throw error

      setInviteCode('')
      setMessage('Tu as rejoint la classe avec succès !')
      await chargerClasses()
    } catch (error) {
      setMessage('Impossible de rejoindre la classe : ' + error.message)
    } finally {
      setClassLoading(false)
    }
  }

  async function chargerMessages(classId) {
    const { data, error } = await supabase
      .from('class_messages')
      .select('id, user_id, content, created_at')
      .eq('class_id', classId)
      .order('created_at', { ascending: true })

    if (error) {
      setMessage('Erreur de chargement : ' + error.message)
      return
    }

    const userIds = [...new Set((data || []).map(msg => msg.user_id))]

    let profiles = []

    if (userIds.length > 0) {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id, first_name, last_name')
        .in('id', userIds)

      if (!profileError) profiles = profileData || []
    }

    const enrichedMessages = (data || []).map(msg => ({
      ...msg,
      author: profiles.find(person => person.id === msg.user_id)
    }))

    setMessages(enrichedMessages)
    setMessage('')
  }

  async function ouvrirSalle(classe) {
    setSelectedClass(classe)
    setMessages([])
    setMessagesLoading(true)

    await chargerMessages(classe.id)

    setMessagesLoading(false)
  }

  async function envoyerMessage(event) {
    event.preventDefault()

    if (!selectedClass || !messageDraft.trim()) return

    const { data: userData, error: userError } =
      await supabase.auth.getUser()

    if (userError || !userData.user) {
      setMessage('Tu dois être connecté pour envoyer un message.')
      return
    }

    const content = messageDraft.trim()
    setMessageDraft('')

    const { error } = await supabase
      .from('class_messages')
      .insert({
        class_id: selectedClass.id,
        user_id: userData.user.id,
        content,
      })

    if (error) {
      setMessage('Erreur d’envoi : ' + error.message)
      setMessageDraft(content)
      return
    }

    await ouvrirSalle(selectedClass)
  }

  async function actualiserMessages() {
    if (selectedClass) {
      await ouvrirSalle(selectedClass)
    }
  }

  useEffect(() => {
    if (!selectedConversation?.id) return

    const conversationId = selectedConversation.id

    const channel = supabase
      .channel('prive-' + conversationId)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'direct_messages',
          filter: 'conversation_id=eq.' + conversationId,
        },
        (payload) => {
          const nouveauMessage = payload.new

          setDirectMessages(previous => {
            if (previous.some(msg => msg.id === nouveauMessage.id)) {
              return previous
            }

            return [...previous, nouveauMessage]
          })

          chargerConversations()
          chargerNombreMessagesNonLus()
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'direct_messages',
          filter: 'conversation_id=eq.' + conversationId,
        },
        (payload) => {
          const messageModifie = payload.new

          setDirectMessages(previous =>
            previous.map(msg =>
              msg.id === messageModifie.id
                ? { ...msg, ...messageModifie }
                : msg
            )
          )

          chargerNombreMessagesNonLus()
        }
      )
      .subscribe((status) => {
        console.log('IQ Messages — Realtime :', status)
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [selectedConversation?.id])

  useEffect(() => {
    if (!selectedClass) return

    const channel = supabase
      .channel('classe-' + selectedClass.id)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'class_messages',
          filter: 'class_id=eq.' + selectedClass.id,
        },
        async () => {
          await chargerMessages(selectedClass.id)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [selectedClass?.id])

  useEffect(() => {
    if (!selectedClass || !profile?.id) {
      setPresenceStatus(
        !selectedClass ? 'Salle non détectée' : 'Profil non détecté'
      )
      setConnectedMembers([])
      return
    }

    setPresenceStatus('Connexion en cours...')
    let actif = true

    const channel = supabase
      .channel('classe-presence-' + selectedClass.id, {
        config: {
          presence: {
            key: profile.id,
          },
        },
      })
      .on('presence', { event: 'sync' }, () => {
        if (!actif) return

        setPresenceStatus('SUBSCRIBED')
        const presenceState = channel.presenceState()
        const allMembers = Object.values(presenceState).flat()

        const uniqueMembers = [
          ...new Map(
            allMembers.map(member => [member.user_id, member])
          ).values(),
        ]

        setConnectedMembers(uniqueMembers)
      })
      .subscribe(async (status, err) => {
        console.log('IQ LIVE — Statut Realtime :', status)
        console.log('IQ LIVE — Détail erreur :', err || 'Aucune')

        if (err) {
          console.error('IQ LIVE — Erreur Realtime :', err)
        }

        setPresenceStatus(status)
        if (status === 'SUBSCRIBED' && actif) {
          console.log('IQ LIVE — Abonnement confirmé, envoi de la présence...')

          const { error } = await channel.track({
            user_id: profile.id,
            first_name: profile.first_name || '',
            last_name: profile.last_name || '',
            username: profile.username || '',
            avatar_url: profile.avatar_url || '',
            joined_at: new Date().toISOString(),
          })

          if (error) {
            console.error('Erreur de présence IQ Live :', error)
          } else {
            console.log('IQ LIVE — Présence envoyée avec succès.')
          }
        }
      })

    return () => {
      actif = false
      setConnectedMembers([])
      supabase.removeChannel(channel)
    }
  }, [selectedClass?.id, profile?.id])

  async function chargerDemandesCours() {
    if (!profile?.id) return

    setTutoringRequestsLoading(true)

    try {
      const { data, error } = await supabase
        .from("tutoring_requests")
        .select("id, teacher_id, student_id, subject, level, message, preferred_schedule, status, created_at")
        .or(`student_id.eq.${profile.id},teacher_id.eq.${profile.id}`)
        .order("created_at", { ascending: false })

      if (error) throw error

      const requests = data || []
      setTutoringRequests(requests)

      const otherUserIds = [...new Set(requests.map(request =>
        request.student_id === profile.id ? request.teacher_id : request.student_id
      ))]

      if (otherUserIds.length > 0) {
        const { data: people, error: peopleError } = await supabase
          .from("profiles")
          .select("id, first_name, last_name, username, avatar_url")
          .in("id", otherUserIds)

        if (peopleError) throw peopleError

        const peopleMap = Object.fromEntries(
          (people || []).map(person => [person.id, person])
        )

        setTutoringRequestPeople(peopleMap)
      } else {
        setTutoringRequestPeople({})
      }
    } catch (error) {
      setMessage("Erreur de chargement des demandes : " + error.message)
    } finally {
      setTutoringRequestsLoading(false)
    }
  }

  async function envoyerDemandeCours(event) {
    event.preventDefault()

    const teacher = selectedTeacherForRequest
    const requestMessage = tutoringRequestForm.message.trim()

    if (!profile?.id || !teacher?.id || teacher.id === profile.id) {
      setMessage("Enseignant ou compte invalide.")
      return
    }

    if (teacher.is_published !== true || teacher.is_verified !== true) {
      setMessage("Cet enseignant ne peut pas recevoir de demande pour le moment.")
      return
    }

    if (
      !tutoringRequestForm.subject ||
      !tutoringRequestForm.level ||
      requestMessage.length < 10 ||
      requestMessage.length > 2000
    ) {
      setMessage("Choisis une matière, un niveau et écris un message de 10 à 2000 caractères.")
      return
    }

    setTutoringRequestSending(true)
    setMessage("")

    try {
      const { error } = await supabase
        .from("tutoring_requests")
        .insert({
          student_id: profile.id,
          teacher_id: teacher.id,
          subject: tutoringRequestForm.subject,
          level: tutoringRequestForm.level,
          message: requestMessage,
          preferred_schedule: tutoringRequestForm.preferred_schedule.trim(),
          status: "pending"
        })

      if (error) throw error

      setSelectedTeacherForRequest(null)
      setTutoringRequestForm({
        subject: "",
        level: "",
        message: "",
        preferred_schedule: ""
      })

      setMessage("Ta demande de cours a bien été envoyée à l’enseignant.")
      await chargerDemandesCours()
    } catch (error) {
      setMessage("Impossible d’envoyer la demande : " + error.message)
    } finally {
      setTutoringRequestSending(false)
    }
  }

  async function ouvrirDiscussionDemande(otherUserId) {
    if (!otherUserId) return

    const { data: otherUser, error } = await supabase
      .from("profiles")
      .select("id, first_name, last_name, username, avatar_url")
      .eq("id", otherUserId)
      .maybeSingle()

    if (error || !otherUser) {
      setMessage("Impossible de retrouver le profil du participant à cette demande.")
      return
    }

    setActiveModule("messages")
    await ouvrirConversationPrivee(otherUser)
    await chargerConversations()
  }

  async function repondreDemandeCours(request, decision) {
    if (
      !request?.id ||
      request.teacher_id !== profile?.id ||
      request.status !== "pending"
    ) {
      setMessage("Cette demande ne peut pas être traitée depuis ce compte.")
      return
    }

    if (!["accepted", "rejected"].includes(decision)) return

    const { error } = await supabase.rpc("respond_to_tutoring_request", {
      p_request_id: request.id,
      p_decision: decision
    })

    if (error) {
      setMessage("Impossible de répondre à la demande : " + error.message)
      return
    }

    await chargerDemandesCours()

    if (decision === "accepted") {
      setMessage("Demande acceptée. Ouverture de la conversation privée...")
      await ouvrirDiscussionDemande(request.student_id)
    } else {
      setMessage("La demande a été refusée.")
    }
  }
  async function chargerEnseignants() {
    setTeacherLoading(true)

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser()

      if (userError) throw userError
      if (!userData.user) throw new Error('Connexion obligatoire.')

      const [ownResult, directoryResult] = await Promise.all([
        supabase
          .from('teacher_profiles')
          .select('*')
          .eq('id', userData.user.id)
          .maybeSingle(),

        supabase
          .from('public_teacher_directory')
          .select('*')
          .order('created_at', { ascending: false })
      ])

      if (ownResult.error) throw ownResult.error
      if (directoryResult.error) throw directoryResult.error

      const own = ownResult.data
      const rows = directoryResult.data || []

      setTeacherProfiles(rows)

      if (own) {
        setTeacherForm({
          bio: own.bio || '',
          avatar_url: own.avatar_url || '',
          subjects: (own.subjects || []).join(', '),
          levels: (own.levels || []).join(', '),
          qualifications: own.qualifications || '',
          hourly_rate: own.hourly_rate ?? '',
          teaching_mode: own.teaching_mode || 'online',
          is_published: own.is_published || false,
        })
      } else {
        setTeacherForm({
          bio: '',
          subjects: '',
          levels: '',
          qualifications: '',
          hourly_rate: '',
          teaching_mode: 'online',
          is_published: false,
          avatar_url: '',
        })
      }
    } catch (error) {
      setMessage('Erreur de chargement des enseignants : ' + error.message)
    } finally {
      setTeacherLoading(false)
    }
  }
  async function televerserPhotoEnseignant(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const typesAutorises = ['image/jpeg', 'image/png', 'image/webp']

    if (!typesAutorises.includes(file.type)) {
      setMessage('Choisis une image JPG, PNG ou WEBP.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('La photo doit peser 5 Mo maximum.')
      return
    }

    setTeacherAvatarUploading(true)
    setMessage('Envoi de la photo professionnelle...')

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser()
      if (userError) throw userError
      if (!userData.user) throw new Error('Connexion obligatoire.')

      const extension = file.type === 'image/jpeg'
        ? 'jpg'
        : file.type === 'image/png'
          ? 'png'
          : 'webp'

      const filePath = userData.user.id
        + '/teachers/teacher-avatar-' + Date.now() + '.' + extension

      const { error: uploadError } = await supabase.storage
        .from('iq-education-images')
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false,
        })

      if (uploadError) throw uploadError

      const { data: urlData } = supabase.storage
        .from('iq-education-images')
        .getPublicUrl(filePath)

      setTeacherForm(current => ({
        ...current,
        avatar_url: urlData.publicUrl,
      }))

      setMessage('Photo téléversée. Clique sur « Enregistrer mon profil » pour la sauvegarder.')
    } catch (error) {
      setMessage('Impossible d’envoyer la photo : ' + error.message)
    } finally {
      setTeacherAvatarUploading(false)
    }
  }
  async function enregistrerProfilEnseignant(event) {
    event.preventDefault()
    setTeacherSaving(true)
    setMessage('Enregistrement du profil enseignant...')

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser()
      if (userError) throw userError
      if (!userData.user) throw new Error('Connexion obligatoire.')

      const subjects = teacherForm.subjects
        .split(',').map(v => v.trim()).filter(Boolean)
      const levels = teacherForm.levels
        .split(',').map(v => v.trim()).filter(Boolean)

      if (!subjects.length) throw new Error('Ajoute au moins une matière.')
      if (!levels.length) throw new Error('Ajoute au moins un niveau.')

      const rate = teacherForm.hourly_rate === ''
        ? null : Number(teacherForm.hourly_rate)

      if (rate !== null && (!Number.isFinite(rate) || rate < 0)) {
        throw new Error('Le tarif doit être un nombre positif.')
      }

      const { data: savedTeacher, error } = await supabase
        .from('teacher_profiles')
        .upsert({
          id: userData.user.id,
          avatar_url: teacherForm.avatar_url || null,
          bio: teacherForm.bio.trim(),
          subjects,
          levels,
          qualifications: teacherForm.qualifications.trim(),
          hourly_rate: rate,
          teaching_mode: teacherForm.teaching_mode,
          is_published: teacherForm.is_published,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'id' })
        .select('id, avatar_url, is_published')
        .single()

      if (error) throw error

      setMessage(
        'Diagnostic photo — compte : ' +
        userData.user.id.slice(0, 8) + '...' +
        ' ; URL transmise : ' +
        (teacherForm.avatar_url ? 'OUI' : 'NON') +
        ' ; URL enregistrée : ' +
        (savedTeacher?.avatar_url ? 'OUI' : 'NON')
      )

      await chargerEnseignants()
    } catch (error) {
      setMessage('Erreur : ' + error.message)
    } finally {
      setTeacherSaving(false)
    }
  }

  useEffect(() => {
    if (profile && activeModule === 'teachers') {
      chargerEnseignants()
      chargerDemandesCours()
    }
  }, [profile, activeModule])

  async function logout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      setMessage('Erreur de déconnexion : ' + error.message)
      return
    }

    setProfile(null)
    setMessage('')
    setPage('home')
  }

  function updateForm(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
    setMessage('')
  }

  async function register(event) {
    event.preventDefault()
    setMessage('Création du compte en cours...')

    if (form.password.length < 8) {
      setMessage('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setMessage('Les deux mots de passe ne correspondent pas.')
      return
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: {
            first_name: form.firstName.trim(),
            last_name: form.lastName.trim(),
            level: form.level,
          },
        },
      })

      if (error) throw error

      if (data.session) {
        setMessage('Compte créé avec succès ! Tu peux maintenant utiliser IQ Éducation.')
      } else {
        setMessage('Compte créé ! Vérifie ta boîte e-mail pour confirmer ton inscription.')
      }
    } catch (error) {
      setMessage('Erreur lors de l’inscription : ' + error.message)
    }
  }

  async function login(event) {
    event.preventDefault()
    setMessage('Connexion en cours...')

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: form.email.trim(),
        password: form.password,
      })

      if (error) throw error

      await chargerProfil(data.user)
    } catch (error) {
      setMessage('Erreur de connexion : ' + error.message)
    }
  }

  function openPage(name) {
    setMessage('')
    setPage(name)
  }

  return (
    <div className="app">
      <header className="navbar">
        <button className="brand" onClick={() => openPage('home')}>
          <span className="brand-icon">IQ</span>
          <span>ÉDUCATION</span>
        </button>

        <nav>
          <button onClick={() => openPage('home')}>Accueil</button>
          <button onClick={() => openPage('login')}>Connexion</button>
          <button className="nav-register" onClick={() => openPage('register')}>
            Inscription
          </button>
        </nav>
      </header>

      <main>
        {page === 'home' && (
          <section className="hero">
            <div className="hero-text">
              <span className="tag">LA PLATEFORME POUR APPRENDRE ENSEMBLE</span>
              <h1>Apprendre ensemble.<br /><span>Réussir ensemble.</span></h1>
              <p>
                Rejoins une communauté d'étudiants qui partagent leurs
                connaissances, expliquent leurs cours et progressent ensemble.
              </p>
              <div className="hero-buttons">
                <button className="primary" onClick={() => openPage('register')}>
                  Créer un compte
                </button>
                <button className="secondary" onClick={() => openPage('login')}>
                  Se connecter
                </button>
              </div>
            </div>

            <div className="class-preview">
              <div className="preview-top">
                <span>IQ ÉDUCATION</span>
                <span className="live">● CLASSE</span>
              </div>
              <div className="board">
                <span>COURS DE MATHÉMATIQUES</span>
                <h2>Équations</h2>
                <p>ax + b = 0</p>
                <p>x = −b / a</p>
              </div>
              <div className="preview-bottom">
                <span>Apprendre</span>
                <span>Partager</span>
                <span>Progresser</span>
              </div>
            </div>
          </section>
        )}

        {page === 'register' && (
          <section className="auth-section">
            <div className="auth-card">
              <span className="tag">REJOINS LA COMMUNAUTÉ</span>
              <h1>Créer un compte</h1>
              <p className="auth-description">Inscris-toi pour commencer à apprendre avec les autres.</p>

              <form onSubmit={register}>
                <div className="two-fields">
                  <label>
                    Prénom
                    <input name="firstName" value={form.firstName} onChange={updateForm} placeholder="Ton prénom" required />
                  </label>
                  <label>
                    Nom
                    <input name="lastName" value={form.lastName} onChange={updateForm} placeholder="Ton nom" required />
                  </label>
                </div>

                <label>
                  Adresse e-mail
                  <input type="email" name="email" value={form.email} onChange={updateForm} placeholder="exemple@email.com" required />
                </label>

                <label>
                  Niveau d'études
                  <select name="level" value={form.level} onChange={updateForm} required>
                    <option value="">Choisir ton niveau</option>
                    <option>Collège</option>
                    <option>Lycée</option>
                    <option>Université</option>
                    <option>Autre</option>
                  </select>
                </label>

                <label>
                  Mot de passe
                  <input type="password" name="password" value={form.password} onChange={updateForm} placeholder="8 caractères minimum" minLength="8" required />
                </label>

                <label>
                  Confirmer le mot de passe
                  <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={updateForm} placeholder="Répète ton mot de passe" required />
                </label>

                {message && <p className="form-message">{message}</p>}

                <button className="primary full" type="submit">Valider mon inscription</button>
              </form>

              <p className="switch-text">
                Tu as déjà un compte ? <button onClick={() => openPage('login')}>Se connecter</button>
              </p>
            </div>
          </section>
        )}

        {page === 'login' && (
          <section className="auth-section">
            <div className="auth-card login-card">
              <span className="tag">BON RETOUR PARMI NOUS</span>
              <h1>Connexion</h1>
              <p className="auth-description">Accède à ton espace étudiant IQ Éducation.</p>

              <form onSubmit={login}>
                <label>
                  Adresse e-mail
                  <input type="email" name="email" value={form.email} onChange={updateForm} placeholder="Ton adresse e-mail" required />
                </label>

                <label>
                  Mot de passe
                  <input type="password" name="password" value={form.password} onChange={updateForm} placeholder="Ton mot de passe" required />
                </label>

                {message && <p className="form-message">{message}</p>}

                <button className="primary full" type="submit">Se connecter</button>
              </form>

              <p className="switch-text">
                Pas encore de compte ? <button onClick={() => openPage('register')}>S'inscrire</button>
              </p>
            </div>
          </section>
        )}
        {page === 'dashboard' && (
          <section className="dashboard">
            <div className="dashboard-header">
              <div>
                <span className="tag">ESPACE ÉTUDIANT</span>
                <h1>Bienvenue, {profile?.first_name || 'étudiant'} !</h1>
                <p>Heureux de te retrouver sur IQ Éducation.</p>
              </div>
              <button className="secondary" onClick={logout}>
                Déconnexion
              </button>
            </div>


            <section className="module-section">
              <div className="module-heading">
                <span className="tag">TON UNIVERS ÉDUCATIF</span>
                <h2>Explorer IQ Éducation</h2>
                <p>Un espace pour apprendre, enseigner, partager et progresser.</p>
              </div>

              <div className="module-search">
  <label htmlFor="module-search-input">Rechercher dans IQ Éducation</label>
  <div className="module-search-field">
    <span aria-hidden="true">⌕</span>
    <input
      id="module-search-input"
      type="search"
      placeholder="Ex. : sciences, classes, bibliothèque..."
      value={moduleSearch}
      onChange={(event) => setModuleSearch(event.target.value)}
      autoComplete="off"
    />
    {moduleSearch && (
      <button
        type="button"
        className="module-search-clear"
        onClick={() => setModuleSearch('')}
        aria-label="Effacer la recherche"
      >
        Effacer
      </button>
    )}
  </div>
  <p className="module-search-hint">
    {moduleSearch ? 'Les résultats correspondants sont affichés ci-dessous.' : 'Retrouve rapidement un espace ou un service éducatif.'}
  </p>
</div>

<div className="module-grid">
                {[
                  { id: 'overview', icon: 'overview', name: 'Vue générale', desc: 'Retrouve ton espace éducatif.' },
                  { id: 'school', icon: 'school', name: 'IQ School', desc: 'Écoles, collèges et universités.' },
                  { id: 'teachers', icon: 'teachers', name: 'IQ Teachers', desc: 'Enseignants et accompagnement.' },
                  { id: 'academy', icon: 'academy', name: 'IQ Academy', desc: 'Formations et compétences.' },
                  { id: 'live', icon: 'live', name: 'IQ Live', desc: 'Apprentissage en direct.' },
                  { id: 'library', icon: 'library', name: 'IQ Library', desc: 'Livres et ressources éducatives.' },
                  { id: 'ai', icon: 'ai', name: 'IQ AI', desc: 'Assistant pédagogique intelligent.' },
                  { id: 'science', icon: 'science', name: 'IQ Science', desc: 'Sciences et laboratoires virtuels.' },
                  { id: 'community', icon: 'community', name: 'IQ Community', desc: 'Échanger avec les apprenants.' },
                  { id: 'career', icon: 'career', name: 'IQ Career', desc: 'Orientation et métiers.' },
                  { id: 'progress', icon: 'progress', name: 'IQ Progress', desc: 'Suivre tes apprentissages.' },
                  { id: 'marketplace', icon: 'marketplace', name: 'IQ Marketplace', desc: 'Découvrir des cours.' },
    { id: 'myclasses', icon: '🏫', name: 'Mes classes', desc: 'Retrouvez vos espaces de cours et activités' },
    { id: 'iqpay', icon: '💳', name: 'IQ Pay', desc: 'Préparez vos opérations éducatives' },
                  { id: 'pay', icon: 'pay', name: 'IQ Pay', desc: 'Services et paiements sécurisés.' },
                  { id: 'classes', icon: 'classes', name: 'Mes classes', desc: 'Créer, rejoindre et discuter.' },

    { id: 'professor3d', icon: 'professor3d', name: 'IQ Professeur 3D', desc: 'Apprendre avec un professeur virtuel.' },
    { id: 'messages', icon: 'messages', name: 'IQ Messages', desc: 'Discuter en privé avec les étudiants.' },
                ].filter((item) => !moduleQuery || [item.name, item.desc, item.id].some((value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().includes(moduleQuery))).map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={`${activeModule === item.id ? 'module-card active' : 'module-card'} ${['overview', 'school'].includes(item.id) ? 'featured' : ''} ${item.id === 'school' ? 'featured-school' : ''}`}
                    onClick={() => setActiveModule(item.id)}
                  >
                    <span className={`module-icon module-icon-${item.id}`}><ModuleIcon name={item.icon} /></span>
                    <strong>{item.name}</strong>
                    <span>{item.desc}</span>
                  </button>
                ))}
              </div>

              {activeModule === 'live' ? (
                <div className="iq-live-panel">
                  <div className="iq-live-heading">
                    <span className="tag">IQ LIVE</span>
                    <h2>Apprentissage en direct</h2>
                    <p>Retrouve tes camarades dans une salle virtuelle pour apprendre, expliquer et partager tes connaissances.</p>
                  </div>

                  <div className="iq-live-summary">
                    <div>
                      <strong>{classes.length}</strong>
                      <span>Classe(s) disponible(s)</span>
                    </div>
                    <div>
                      <strong>{selectedClass ? 'Active' : 'En attente'}</strong>
                      <span>Etat de ta salle</span>
                    </div>
                  </div>

                  {selectedClass ? (
                    <div className="iq-live-current">
                      <h3>Ta salle est deja selectionnee</h3>
                      <p>{selectedClass.name} - {selectedClass.subject}</p>
                      <p>La salle virtuelle et ses outils sont accessibles plus bas sur cette page.</p>
                    </div>
                  ) : classes.length > 0 ? (
                    <div className="iq-live-current">
                      <h3>Commencer une session</h3>
                      <p>Tu peux ouvrir une salle existante et retrouver ses participants.</p>
                      <button
                        className="primary"
                        type="button"
                        onClick={() => ouvrirSalle(classes[0])}
                      >
                        Ouvrir une salle
                      </button>
                    </div>
                  ) : (
                    <div className="iq-live-current">
                      <h3>Aucune classe pour le moment</h3>
                      <p>Commence par creer une classe ou rejoindre un groupe avec son code d'invitation.</p>
                    </div>
                  )}

                  <p className="iq-live-note">
                    Information : la video actuelle permet un apercu local de ta camera et de ton microphone. La visioconference entre plusieurs participants sera developpee dans une prochaine etape.
                  </p>
                </div>
              ) : activeModule !== 'overview' && activeModule !== 'professor3d' && activeModule !== 'school' && activeModule !== 'ai' && activeModule !== 'career' && activeModule !== 'academy' && activeModule !== 'progress' && activeModule !== 'science' && activeModule !== 'community' && activeModule !== 'library' && activeModule !== 'myclasses' && activeModule !== 'iqpay' ? (
                <div className="module-notice">
                  <strong>
                    {activeModule === 'classes' ? 'Mes classes virtuelles' : 'Module selectionne'}
                  </strong>
                  <p>
                    {activeModule === 'classes'
                      ? 'Tes outils de creation, de participation et de discussion sont disponibles plus bas sur cette page.'
                      : 'Cette section est prevue dans la prochaine phase de developpement. Son interface et ses fonctionnalites seront construites progressivement.'}
                  </p>
                </div>
              ) : null}
            </section>

            {activeModule === 'professor3d' && <VirtualClassroom />}

            {activeModule === 'school' && <IQSchool profile={profile} />}

            {activeModule === 'ai' && <IQAI />}

            {activeModule === 'career' && <IQCareer />}

            {activeModule === 'academy' && <IQAcademy />}
            {activeModule === 'progress' && <IQProgress />}
            {activeModule === 'science' && <IQScience />}
      {activeModule === 'community' && <IQCommunity />}
      {activeModule === 'library' && <IQLibrary />}
      {activeModule === 'marketplace' && <IQMarketplace />}
      {activeModule === 'myclasses' && <MyClasses />}
      {activeModule === 'iqpay' && <IQPay />}

            {activeModule === 'teachers' && (
              <section className="teacher-area">
                <div className="teacher-intro">
                  <span className="tag">IQ TEACHERS</span>
                  <h2>Enseigner et apprendre ensemble</h2>
                  <p>Présente tes compétences et découvre les enseignants de la communauté.</p>
                </div>

                <article className="dashboard-card teacher-form-card">
                  <h2>Mon profil enseignant</h2>
                  <p>Tu peux créer ton profil avec ton compte actuel, sans créer un autre compte.</p>

                  <form onSubmit={enregistrerProfilEnseignant}>
                    <div className="teacher-photo-upload">
                      <label htmlFor="teacher-avatar-file">Photo professionnelle (facultative)</label>

                      {teacherForm.avatar_url ? (
                        <img
                          className="teacher-profile-preview"
                          src={teacherForm.avatar_url}
                          alt="Aperçu de la photo professionnelle"
                        />
                      ) : (
                        <div className="teacher-profile-preview teacher-profile-preview-empty">
                          Photo non définie
                        </div>
                      )}

                      <input
                        id="teacher-avatar-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={televerserPhotoEnseignant}
                        disabled={teacherAvatarUploading}
                      />

                      <small>JPG, PNG ou WEBP — 5 Mo maximum. Cette photo est indépendante de ta photo de compte.</small>

                      {teacherAvatarUploading && <p>Envoi de la photo en cours...</p>}
                    </div>
                    <label>Présentation</label>
                    <textarea
                      value={teacherForm.bio}
                      onChange={e => setTeacherForm({...teacherForm, bio: e.target.value})}
                      placeholder="Présente ton expérience et ta manière d'enseigner..."
                      maxLength={2000}
                      rows={4}
                    />

                    <label>Matières enseignées (séparées par des virgules)</label>
                    <input
                      value={teacherForm.subjects}
                      onChange={e => setTeacherForm({...teacherForm, subjects: e.target.value})}
                      placeholder="Mathématiques, Physique, Chimie"
                      required
                    />

                    <label>Niveaux enseignés (séparés par des virgules)</label>
                    <input
                      value={teacherForm.levels}
                      onChange={e => setTeacherForm({...teacherForm, levels: e.target.value})}
                      placeholder="Collège, Première, Terminale"
                      required
                    />

                    <label>Diplômes et qualifications</label>
                    <textarea
                      value={teacherForm.qualifications}
                      onChange={e => setTeacherForm({...teacherForm, qualifications: e.target.value})}
                      placeholder="Indique tes diplômes ou formations, sans déclarer de qualification non obtenue."
                      maxLength={2000}
                      rows={3}
                    />

                    <label>Tarif horaire en GNF (facultatif)</label>
                    <input
                      type="number"
                      min="0"
                      value={teacherForm.hourly_rate}
                      onChange={e => setTeacherForm({...teacherForm, hourly_rate: e.target.value})}
                      placeholder="Ex : 50000"
                    />

                    <label>Mode d'enseignement</label>
                    <select
                      value={teacherForm.teaching_mode}
                      onChange={e => setTeacherForm({...teacherForm, teaching_mode: e.target.value})}
                    >
                      <option value="online">En ligne</option>
                      <option value="in_person">En présentiel</option>
                      <option value="both">En ligne et en présentiel</option>
                    </select>

                    <label className="teacher-publish-option">
                      <input
                        type="checkbox"
                        checked={teacherForm.is_published}
                        onChange={e => setTeacherForm({...teacherForm, is_published: e.target.checked})}
                      />
                      Publier mon profil dans l'annuaire
                    </label>

                    <button className="primary full" type="submit" disabled={teacherSaving}>
                      {teacherSaving ? 'Enregistrement...' : 'Enregistrer mon profil'}
                    </button>
                  </form>
                </article>

                <TeacherDiplomaVerification />

                <article className="dashboard-card teacher-directory">
                  <h2>Annuaire des enseignants</h2>
                  <div className="teacher-directory-filters">
                    <input
                      type="search"
                      className="teacher-search-input"
                      placeholder="Rechercher par nom, matiere ou niveau..."
                      aria-label="Rechercher un enseignant"
                      value={teacherSearch}
                      onChange={(event) => setTeacherSearch(event.target.value)}
                    />
                    <select
                      className="teacher-filter-select"
                      aria-label="Filtrer par matiere"
                      value={teacherSubjectFilter}
                      onChange={(event) => setTeacherSubjectFilter(event.target.value)}
                    >
                      <option value="">Toutes les matieres</option>
                      {teacherSubjectOptions.map(subject => (
                        <option key={String(subject)} value={String(subject)}>{subject}</option>
                      ))}
                    </select>
                    <select
                      className="teacher-filter-select"
                      aria-label="Filtrer par niveau"
                      value={teacherLevelFilter}
                      onChange={(event) => setTeacherLevelFilter(event.target.value)}
                    >
                      <option value="">Tous les niveaux</option>
                      {teacherLevelOptions.map(level => (
                        <option key={String(level)} value={String(level)}>{level}</option>
                      ))}
                    </select>
                  </div>
                  {!teacherLoading && teacherProfiles.some(item => item.is_published === true) && (
                    <div className="teacher-directory-summary">
                      <p className="teacher-results-count" aria-live="polite">
                        Résultats affichés : {filteredTeacherProfiles.length}
                      </p>
                      <button
                        type="button"
                        className="teacher-reset-filters"
                        onClick={() => {
                          setTeacherSearch("")
                          setTeacherSubjectFilter("")
                          setTeacherLevelFilter("")
                        }}
                        disabled={!teacherSearch && !teacherSubjectFilter && !teacherLevelFilter}
                      >
                        Réinitialiser les filtres
                      </button>
                    </div>
                  )}
                  {teacherLoading ? (
                    <p>Chargement des profils...</p>
                  ) : teacherProfiles.filter(item => item.is_published).length === 0 ? (
                    <p>Aucun profil publié pour le moment. Tu peux être parmi les premiers enseignants de IQ Éducation.</p>
                  ) : (
                    <div className="teacher-list">
                      {filteredTeacherProfiles.map(item => (
                        <article className="teacher-card" key={item.id}>
                          <div className="teacher-card-heading">
                            {item.avatar_url ? (
                              <img
                                className="teacher-card-avatar"
                                src={item.avatar_url}
                                alt={`Photo de ${item.first_name || 'enseignant'}`}
                              />
                            ) : (
                              <div className="teacher-card-avatar teacher-card-avatar-fallback">
                                {((item.first_name || 'E')[0] + (item.last_name || '')[0]).toUpperCase()}
                              </div>
                            )}
                            <div className="teacher-card-name">
                              <h3>
                                {[item.first_name, item.last_name].filter(Boolean).join(' ') || 'Enseignant IQ'}
                              </h3>
                              {item.is_verified === true && (
                                <span className="teacher-verified-badge">
                                  ✓ Enseignant vérifié
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="teacher-card-content">
                          <p>{item.bio || 'Présentation non renseignée.'}</p>
                          <p><strong>Matières :</strong> {(item.subjects || []).join(', ')}</p>
                          <p><strong>Niveaux :</strong> {(item.levels || []).join(', ')}</p>
                          {item.qualifications && <p><strong>Qualifications déclarées :</strong> {item.qualifications}</p>}
                          <div className="teacher-card-meta">
                          <p><strong>Mode :</strong> {item.teaching_mode === 'online' ? 'En ligne' : item.teaching_mode === 'in_person' ? 'Présentiel' : 'En ligne et présentiel'}</p>
                          </div>
                          {item.hourly_rate !== null && <p><strong>Tarif indicatif :</strong> {Number(item.hourly_rate).toLocaleString('fr-FR')} {item.currency || 'GNF'} / heure</p>}
                          </div>
{item.is_verified === true && item.id !== profile?.id && (
                            <button
                              type="button"
                              className="teacher-request-button"
                              onClick={() => {
                                setTutoringRequestForm({
                                  subject: Array.isArray(item.subjects) ? (item.subjects[0] || "") : "",
                                  level: Array.isArray(item.levels) ? (item.levels[0] || "") : "",
                                  message: "",
                                  preferred_schedule: ""
                                })
                                setSelectedTeacherForRequest(item)
                              }}
                            >
                              Demander un cours
                            </button>
                          )}
                        </article>
                      ))}
                      {filteredTeacherProfiles.length === 0 && (
                        <p className="teacher-no-results">
                          Aucun enseignant ne correspond a votre recherche ou aux filtres selectionnes.
                        </p>
                      )}
                    </div>
                  )}
                </article>
{selectedTeacherForRequest && (
                  <article className="dashboard-card tutoring-request-form-card">
                    <div className="section-heading">
                      <div>
                        <span className="tag">NOUVELLE DEMANDE</span>
                        <h2>Demander un cours à {[selectedTeacherForRequest.first_name, selectedTeacherForRequest.last_name].filter(Boolean).join(" ")}</h2>
                      </div>
                      <button
                        type="button"
                        className="teacher-reset-filters"
                        onClick={() => setSelectedTeacherForRequest(null)}
                      >
                        Fermer
                      </button>
                    </div>

                    <p>Présente ton besoin. L'enseignant pourra accepter ou refuser ta demande.</p>

                    <form onSubmit={envoyerDemandeCours}>
                      <label>Matière souhaitée</label>
                      <select
                        value={tutoringRequestForm.subject}
                        onChange={event => setTutoringRequestForm(previous => ({...previous, subject: event.target.value}))}
                        required
                      >
                        <option value="">Choisir une matière</option>
                        {(Array.isArray(selectedTeacherForRequest.subjects) ? selectedTeacherForRequest.subjects : []).map(subject => (
                          <option key={String(subject)} value={String(subject)}>{subject}</option>
                        ))}
                      </select>

                      <label>Ton niveau scolaire</label>
                      <select
                        value={tutoringRequestForm.level}
                        onChange={event => setTutoringRequestForm(previous => ({...previous, level: event.target.value}))}
                        required
                      >
                        <option value="">Choisir un niveau</option>
                        {(Array.isArray(selectedTeacherForRequest.levels) ? selectedTeacherForRequest.levels : []).map(level => (
                          <option key={String(level)} value={String(level)}>{level}</option>
                        ))}
                      </select>

                      <label>Disponibilités souhaitées (facultatif)</label>
                      <input
                        type="text"
                        value={tutoringRequestForm.preferred_schedule}
                        onChange={event => setTutoringRequestForm(previous => ({...previous, preferred_schedule: event.target.value}))}
                        placeholder="Exemple : après les cours ou le samedi"
                        maxLength={300}
                      />

                      <label>Explique ce dont tu as besoin</label>
                      <textarea
                        value={tutoringRequestForm.message}
                        onChange={event => setTutoringRequestForm(previous => ({...previous, message: event.target.value}))}
                        placeholder="Présente le chapitre ou les difficultés sur lesquels tu souhaites être accompagné..."
                        minLength={10}
                        maxLength={2000}
                        rows={5}
                        required
                      />

                      <button
                        type="submit"
                        className="primary full"
                        disabled={tutoringRequestSending}
                      >
                        {tutoringRequestSending ? "Envoi en cours..." : "Envoyer ma demande"}
                      </button>
                    </form>
                  </article>
                )}

                <article className="dashboard-card tutoring-request-panel">
                  <div className="section-heading">
                    <h2>Mes demandes envoyées</h2>
                    <button type="button" className="teacher-reset-filters" onClick={chargerDemandesCours}>
                      Actualiser
                    </button>
                  </div>

                  {tutoringRequestsLoading ? (
                    <p>Chargement des demandes...</p>
                  ) : tutoringRequests.filter(request => request.student_id === profile?.id).length === 0 ? (
                    <p>Tu n'as pas encore envoyé de demande de cours.</p>
                  ) : (
                    <div className="tutoring-request-list">
                      {tutoringRequests.filter(request => request.student_id === profile?.id).map(request => {
                        const teacher = tutoringRequestPeople[request.teacher_id]

                        return (
                          <article className="tutoring-request-item" key={request.id}>
                            <div className="tutoring-request-item-heading">
                              <h3>{teacher ? [teacher.first_name, teacher.last_name].filter(Boolean).join(" ") : "Enseignant"}</h3>
                              <span className={"tutoring-status status-" + request.status}>
                                {request.status === "pending" ? "En attente" : request.status === "accepted" ? "Acceptée" : request.status === "rejected" ? "Refusée" : "Terminée"}
                              </span>
                            </div>
                            <p><strong>Matière :</strong> {request.subject}</p>
                            <p><strong>Niveau :</strong> {request.level}</p>
                            <p>{request.message}</p>
                            {request.preferred_schedule && <p><strong>Disponibilités :</strong> {request.preferred_schedule}</p>}
                            <small>Envoyée le {new Date(request.created_at).toLocaleString("fr-FR")}</small>

                            {request.status === "accepted" && (
                              <button
                                type="button"
                                className="primary"
                                onClick={() => ouvrirDiscussionDemande(request.teacher_id)}
                              >
                                Ouvrir la conversation
                              </button>
                            )}
                          </article>
                        )
                      })}
                    </div>
                  )}
                </article>

                <article className="dashboard-card tutoring-request-panel">
                  <div className="section-heading">
                    <h2>Demandes reçues</h2>
                    <button type="button" className="teacher-reset-filters" onClick={chargerDemandesCours}>
                      Actualiser
                    </button>
                  </div>

                  {tutoringRequestsLoading ? (
                    <p>Chargement des demandes...</p>
                  ) : tutoringRequests.filter(request => request.teacher_id === profile?.id).length === 0 ? (
                    <p>Tu n'as pas encore reçu de demande de cours.</p>
                  ) : (
                    <div className="tutoring-request-list">
                      {tutoringRequests.filter(request => request.teacher_id === profile?.id).map(request => {
                        const student = tutoringRequestPeople[request.student_id]

                        return (
                          <article className="tutoring-request-item" key={request.id}>
                            <div className="tutoring-request-item-heading">
                              <h3>{student ? [student.first_name, student.last_name].filter(Boolean).join(" ") : "Élève"}</h3>
                              <span className={"tutoring-status status-" + request.status}>
                                {request.status === "pending" ? "En attente" : request.status === "accepted" ? "Acceptée" : request.status === "rejected" ? "Refusée" : "Terminée"}
                              </span>
                            </div>
                            <p><strong>Matière :</strong> {request.subject}</p>
                            <p><strong>Niveau :</strong> {request.level}</p>
                            <p>{request.message}</p>
                            {request.preferred_schedule && <p><strong>Disponibilités :</strong> {request.preferred_schedule}</p>}
                            <small>Reçue le {new Date(request.created_at).toLocaleString("fr-FR")}</small>

                            {request.status === "pending" && (
                              <div className="tutoring-request-actions">
                                <button
                                  type="button"
                                  className="primary"
                                  onClick={() => repondreDemandeCours(request, "accepted")}
                                >
                                  Accepter
                                </button>
                                <button
                                  type="button"
                                  className="teacher-decline-button"
                                  onClick={() => repondreDemandeCours(request, "rejected")}
                                >
                                  Refuser
                                </button>
                              </div>
                            )}

                            {request.status === "accepted" && (
                              <button
                                type="button"
                                className="primary"
                                onClick={() => ouvrirDiscussionDemande(request.student_id)}
                              >
                                Ouvrir la conversation
                              </button>
                            )}
                          </article>
                        )
                      })}
                    </div>
                  )}
                </article>
              </section>
            )}


            {activeModule === 'messages' && (
              <section className="teacher-area">
                <div className="teacher-intro">
                  <span className="tag">IQ MESSAGES</span>
                  <h2>Messagerie privée</h2>
                  <p>Recherche un étudiant et échange avec lui directement.</p>
                </div>

                <article className="dashboard-card">
                  <div className="section-heading">
                    <h2>Mes conversations privées</h2>
                    <button
                      type="button"
                      className="primary"
                      onClick={chargerConversations}
                    >
                      Actualiser
                    </button>
                  </div>

                  {directConversations.length === 0 ? (
                    <p>Aucune conversation pour le moment. Recherche un étudiant pour commencer.</p>
                  ) : (
                    <div className="teacher-list">
                      {directConversations.map(conv => (
                        <article className="teacher-card" key={conv.conversation_id}>
                          <h3>{conv.first_name} {conv.last_name}</h3>
                          <p>@{conv.username || 'utilisateur'}</p>
                          <p>{conv.last_message || 'Aucun message pour le moment.'}</p>
                          {conv.last_message_at && (
                            <small>{new Date(conv.last_message_at).toLocaleString('fr-FR')}</small>
                          )}
                          <button
                            type="button"
                            className="primary"
                            onClick={() => ouvrirConversationPrivee({
                              id: conv.other_user_id,
                              first_name: conv.first_name,
                              last_name: conv.last_name,
                              username: conv.username,
                              avatar_url: conv.avatar_url
                            })}
                          >
                            Ouvrir la discussion
                          </button>
                        </article>
                      ))}
                    </div>
                  )}
                </article>

                <article className="dashboard-card">
                  <h2>Rechercher un étudiant</h2>
                  <form onSubmit={e => {
                    e.preventDefault()
                    rechercherEtudiants()
                  }}>
                    <input
                      type="search"
                      value={studentSearch}
                      onChange={e => setStudentSearch(e.target.value)}
                      placeholder="Prénom, nom ou nom d'utilisateur"
                      minLength={2}
                    />
                    <button className="primary full" type="submit" disabled={studentSearchLoading}>
                      {studentSearchLoading ? 'Recherche...' : 'Rechercher'}
                    </button>
                  </form>

                  {studentResults.length > 0 && (
                    <div className="teacher-list">
                      {studentResults.map(etudiant => (
                        <article className="teacher-card" key={etudiant.id}>
                          <h3>{etudiant.first_name} {etudiant.last_name}</h3>
                          <p>@{etudiant.username || 'utilisateur'}</p>
                          <p>{etudiant.level || 'Niveau non renseigné'}</p>
                          <button
                            className="primary"
                            type="button"
                            onClick={() => ouvrirConversationPrivee(etudiant)}
                          >
                            Envoyer un message
                          </button>
                        </article>
                      ))}
                    </div>
                  )}

                  {studentResults.length === 0 && studentSearch.trim().length >= 2 && !studentSearchLoading && (
                    <p>Aucun résultat à afficher. Lance une recherche.</p>
                  )}
                </article>

                {selectedConversation && (
                  <article className="dashboard-card">
                    <h2>
                      Discussion avec {selectedConversation.otherUser.first_name} {selectedConversation.otherUser.last_name}
                    </h2>

                    <DirectVideoCall
                      supabase={supabase}
                      conversationId={selectedConversation.id}
                      currentUserId={profile?.id}
                      otherUserName={`${selectedConversation.otherUser.first_name} ${selectedConversation.otherUser.last_name}`}
                    />

                    {directMessagesLoading ? (
                      <p>Chargement des messages...</p>
                    ) : (
                      <div className="teacher-list">
                        {directMessages.length === 0 ? (
                          <p>Aucun message. Commence la conversation !</p>
                        ) : directMessages.map(msg => (
                          <article className="teacher-card" key={msg.id}>
                            <p><strong>
                              {msg.sender_id === profile?.id ? 'Moi' : selectedConversation.otherUser.first_name}
                            </strong></p>
                            {msg.reply_to_message_id && (
                              <div className="direct-message-reply-preview">
                                <small>En réponse à :</small>
                                <p>{(() => {
                                  const original = directMessages.find(original => original.id === msg.reply_to_message_id)
                                  if (!original) return 'Message indisponible'
                                  if (original.message_type === 'image') return '📷 Photo'
                                  if (original.message_type === 'video') return '🎬 Vidéo'
                                  if (original.message_type === 'audio') return '🎙️ Message vocal'
                                  if (original.message_type === 'sticker') return '🎨 Sticker'
                                  if (original.message_type === 'deleted') return 'Message supprimé'
                                  return original.body
                                })()}</p>
                              </div>
                            )}
                            {msg.message_type === 'deleted' ? (
                              <p><em>Ce message a été supprimé.</em></p>
                            ) : msg.message_type === 'audio' && msg.audio_path ? (
                              <DirectVoicePlayer audioPath={msg.audio_path} />
                            ) : msg.message_type === 'image' && msg.image_path ? (
                              <DirectImagePlayer imagePath={msg.image_path} />
                            ) : msg.message_type === 'video' && msg.video_path ? (
                              <DirectVideoPlayer videoPath={msg.video_path} />
                            ) : msg.message_type === 'sticker' ? (
                              <div className="iq-direct-sticker">
                                {STICKERS.find(item => item.id === msg.body) ? (
                                  <StickerArtwork
                                    sticker={STICKERS.find(item => item.id === msg.body)}
                                    size={160}
                                  />
                                ) : (
                                  <p>Sticker indisponible</p>
                                )}
                              </div>
                            ) : (
                              <p>{msg.body}</p>
                            )}
                            <small>{new Date(msg.created_at).toLocaleString('fr-FR')}</small>
                            {msg.edited_at && msg.message_type === 'text' && (
                              <small> · Modifié</small>
                            )}
                            {msg.message_type !== 'deleted' && (
                              <div className="direct-message-reactions">
                                {['👍', '❤️', '😂', '😮'].map(emoji => {
                                  const reactions = directMessageReactions.filter(
                                    reaction =>
                                      reaction.message_id === msg.id &&
                                      reaction.emoji === emoji
                                  )
                                  const maReaction = reactions.some(
                                    reaction => reaction.user_id === profile?.id
                                  )

                                  return (
                                    <button
                                      key={emoji}
                                      type="button"
                                      className={maReaction ? 'primary' : ''}
                                      onClick={() => reagirMessagePrive(msg, emoji)}
                                      aria-label={`Réagir avec ${emoji}`}
                                      title={maReaction ? 'Retirer ma réaction' : 'Réagir'}
                                    >
                                      {emoji}{reactions.length > 0 ? ` ${reactions.length}` : ''}
                                    </button>
                                  )
                                })}
                              </div>
                            )}
                            {msg.message_type !== 'audio' && msg.body && (
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(msg.body)
                                    .then(() => setMessage('Message copié.'))
                                    .catch(() => setMessage('Impossible de copier ce message.'))
                                }}
                              >
                                Copier
                              </button>
                            )}
                            <button type="button" onClick={() => setReplyToMessage(msg)}>
                              Répondre
                            </button>
                            {msg.sender_id === profile?.id &&
                              msg.message_type === 'text' &&
                              !msg.deleted_for_all && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingMessageId(msg.id)
                                    setDirectMessageDraft(msg.body)
                                    setReplyToMessage(null)
                                  }}
                                >
                                  Modifier
                                </button>
                              )}
                            {['text', 'sticker', 'image', 'video'].includes(msg.message_type) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setForwardMessage(msg)
                                  setForwardTargetId('')
                                }}
                              >
                                Transférer
                              </button>
                            )}
                            {msg.message_type !== 'deleted' && (
                              <>
                                <button
                                  type="button"
                                  disabled={deletingMessageId !== null}
                                  onClick={() => supprimerMessagePrive(msg, false)}
                                >
                                  {deletingMessageId === msg.id ? 'Suppression...' : 'Supprimer pour moi'}
                                </button>
                                {msg.sender_id === profile?.id && ['text', 'sticker', 'image', 'video'].includes(msg.message_type) && (
                                  <button
                                    type="button"
                                    disabled={deletingMessageId !== null}
                                    onClick={() => supprimerMessagePrive(msg, true)}
                                  >
                                    Supprimer pour tous
                                  </button>
                                )}
                              </>
                            )}
                            {msg.sender_id === profile?.id && msg.message_type !== 'deleted' && (
                              <small>
                                {msg.read_at ? '✓✓ Vu' : '✓ Envoyé'}
                              </small>
                            )}
                          </article>
                        ))}
                      </div>
                    )}

                    {forwardMessage && (
                      <div className="direct-message-reply-preview">
                        <strong>Transférer ce message</strong>
                        <p>
                          {forwardMessage.message_type === 'image'
                            ? '📷 Photo'
                            : forwardMessage.message_type === 'video'
                              ? '🎬 Vidéo'
                              : forwardMessage.message_type === 'sticker'
                                ? '🎨 Sticker'
                                : forwardMessage.body}
                        </p>
                        <select
                          value={forwardTargetId}
                          onChange={e => setForwardTargetId(e.target.value)}
                        >
                          <option value="">Choisir une conversation</option>
                          {directConversations
                            .filter(conv => conv.conversation_id !== selectedConversation.id)
                            .map(conv => (
                              <option key={conv.conversation_id} value={conv.conversation_id}>
                                {conv.first_name} {conv.last_name}
                              </option>
                            ))}
                        </select>
                        <button
                          type="button"
                          disabled={!forwardTargetId || forwarding}
                          onClick={transfererMessagePrive}
                        >
                          {forwarding ? 'Transfert...' : 'Confirmer le transfert'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setForwardMessage(null)
                            setForwardTargetId('')
                          }}
                        >
                          Annuler
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      className="iq-sticker-toggle"
                      onClick={() => setStickerPickerOpen(open => !open)}
                      disabled={directMessageSending || !!editingMessageId}
                      aria-expanded={stickerPickerOpen}
                    >
                      {stickerPickerOpen ? 'Fermer les stickers' : '🎨 Stickers'}
                    </button>

                    {stickerPickerOpen && (
                      <StickerPicker
                        onSelect={envoyerStickerPrive}
                        disabled={directMessageSending}
                      />
                    )}

                    <form onSubmit={e => {
                      e.preventDefault()
                      if (editingMessageId) {
                        modifierMessagePrive()
                      } else {
                        envoyerMessagePrive()
                      }
                    }}>
                      {editingMessageId && (
                        <div className="direct-message-reply-preview">
                          <strong>Modification du message</strong>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMessageId(null)
                              setDirectMessageDraft('')
                            }}
                          >
                            Annuler la modification
                          </button>
                        </div>
                      )}
                      {replyToMessage && (
                        <div className="direct-message-reply-preview">
                          <small>Réponse à :</small>
                          <p>{replyToMessage.message_type === 'image'
                            ? '📷 Photo'
                            : replyToMessage.message_type === 'video'
                              ? '🎬 Vidéo'
                              : replyToMessage.message_type === 'audio'
                              ? '🎙️ Message vocal'
                              : replyToMessage.message_type === 'sticker'
                                ? '🎨 Sticker'
                                : replyToMessage.message_type === 'deleted'
                                  ? 'Message supprimé'
                                  : replyToMessage.body}</p>
                          <button type="button" onClick={() => setReplyToMessage(null)}>
                            Annuler la réponse
                          </button>
                        </div>
                      )}
                      <textarea
                        value={directMessageDraft}
                        onChange={e => setDirectMessageDraft(e.target.value)}
                        placeholder="Écris ton message..."
                        maxLength={5000}
                        rows={3}
                        required
                      />
                      <button
                        className="primary full"
                        type="submit"
                        disabled={directMessageSending || !directMessageDraft.trim()}
                      >
                        {directMessageSending
                          ? (editingMessageId ? 'Modification...' : 'Envoi...')
                          : (editingMessageId ? 'Enregistrer les modifications' : 'Envoyer le message')}
                      </button>
                    </form>

                    <DirectImageSender
                      conversationId={selectedConversation.id}
                      profileId={profile?.id}
                      replyToMessageId={replyToMessage?.id}
                      onSent={nouveauMessage => {
                        setDirectMessages(previous =>
                          previous.some(msg => msg.id === nouveauMessage.id)
                            ? previous
                            : [...previous, nouveauMessage]
                        )
                        setReplyToMessage(null)
                      }}
                      onError={erreur => setMessage(erreur)}
                    />

                    <DirectVideoSender
                      conversationId={selectedConversation.id}
                      profileId={profile?.id}
                      replyToMessageId={replyToMessage?.id}
                      onSent={nouveauMessage => {
                        setDirectMessages(previous =>
                          previous.some(msg => msg.id === nouveauMessage.id)
                            ? previous
                            : [...previous, nouveauMessage]
                        )
                        setReplyToMessage(null)
                      }}
                      onError={erreur => setMessage(erreur)}
                    />

                    <DirectVoiceRecorder
                      conversationId={selectedConversation.id}
                      profileId={profile?.id}
                      onSent={nouveauMessage => {
                        setDirectMessages(previous =>
                          previous.some(msg => msg.id === nouveauMessage.id)
                            ? previous
                            : [...previous, nouveauMessage]
                        )
                      }}
                      onError={erreur => setMessage(erreur)}
                    />
                  </article>
                )}
              </section>
            )}

            <div className="dashboard-profile">
              <h2>Mon profil</h2>
              <div className="profile-avatar-area">
                {profile?.avatar_url ? (
                  <img className="profile-avatar" src={profile.avatar_url} alt="Photo de profil" />
                ) : (
                  <div className="profile-avatar profile-avatar-placeholder">
                    {(profile?.first_name?.[0] || 'U').toUpperCase()}
                  </div>
                )}
                <label className="avatar-upload-label">
                  {avatarUploading ? 'Envoi en cours...' : 'Ajouter ou modifier ma photo'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={televerserAvatar}
                    disabled={avatarUploading}
                  />
                </label>
                <p className="avatar-help">Photo facultative · Image de 5 Mo maximum</p>
              </div>
              {editingProfile ? (
                <form onSubmit={enregistrerProfil} className="profile-edit-form">
                  <label>Prénom</label>
                  <input
                    required
                    value={profileForm.first_name}
                    onChange={(e) => setProfileForm({ ...profileForm, first_name: e.target.value })}
                  />

                  <label>Nom</label>
                  <input
                    required
                    value={profileForm.last_name}
                    onChange={(e) => setProfileForm({ ...profileForm, last_name: e.target.value })}
                  />

                  <label>Nom d’utilisateur (@)</label>
                  <input
                    required
                    minLength={3}
                    maxLength={20}
                    value={profileForm.username}
                    onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value.toLowerCase() })}
                    placeholder="exemple_2026"
                  />
                  <p className="avatar-help">3 à 20 caractères : lettres minuscules, chiffres et _.</p>

                  <button type="submit" disabled={profileSaving}>
                    {profileSaving ? 'Enregistrement...' : 'Enregistrer'}
                  </button>
                  <button type="button" onClick={() => {
                    setProfileForm({
                      first_name: profile.first_name || '',
                      last_name: profile.last_name || '',
                      username: profile.username || '',
                    })
                    setEditingProfile(false)
                  }}>
                    Annuler
                  </button>
                </form>
              ) : (
                <>
                  <p><strong>Prénom :</strong> {profile?.first_name || 'Non renseigné'}</p>
                  <p><strong>Nom :</strong> {profile?.last_name || 'Non renseigné'}</p>
                  <p><strong>Nom d’utilisateur :</strong> {profile?.username ? '@' + profile.username : 'Non défini'}</p>
                  <p><strong>Niveau :</strong> {profile?.level || 'Non renseigné'}</p>
                  <button type="button" onClick={() => setEditingProfile(true)}>
                    Modifier mon profil
                  </button>
                </>
              )}
            </div>

            <div className="dashboard-grid">
              <article className="dashboard-card">
                <h2>Créer une classe</h2>
                <form onSubmit={creerClasse}>
                  <label>Nom de la classe</label>
                  <input
                    required
                    value={classForm.name}
                    onChange={(e) => setClassForm({
                      ...classForm, name: e.target.value
                    })}
                    placeholder="Ex : Groupe de mathématiques"
                  />

                  <label>Matière</label>
                  <input
                    required
                    value={classForm.subject}
                    onChange={(e) => setClassForm({
                      ...classForm, subject: e.target.value
                    })}
                    placeholder="Ex : Mathématiques"
                  />

                  <label>Niveau scolaire</label>
                  <input
                    required
                    value={classForm.level}
                    onChange={(e) => setClassForm({
                      ...classForm, level: e.target.value
                    })}
                    placeholder="Ex : Première scientifique"
                  />

                  <label>Image du groupe (facultative)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setClassImageFile(e.target.files?.[0] || null)
                    }
                  />
                  <small>Logo ou image du groupe · 5 Mo maximum</small>

                  <button className="primary full" disabled={classLoading}>
                    {classLoading ? 'Patiente...' : 'Créer ma classe'}
                  </button>
                </form>
              </article>

              <article className="dashboard-card">
                <h2>Rejoindre une classe</h2>
                <form onSubmit={rejoindreClasse}>
                  <label>Code d'invitation</label>
                  <input
                    required
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="Entre le code reçu"
                  />
                  <button className="primary full" disabled={classLoading}>
                    Rejoindre
                  </button>
                </form>
              </article>
            </div>

            {message && <p className="form-message">{message}</p>}

            <section className="dashboard-card">
              <h2>Mes classes virtuelles</h2>
              {classes.length === 0 ? (
                <p>Tu ne participes encore à aucune classe.</p>
              ) : (
                <div className="dashboard-grid">
                  {classes.map((classe) => (
                    <article className="dashboard-card" key={classe.id}>
                      {classe.image_url ? (
                        <img
                          className="class-image"
                          src={classe.image_url}
                          alt={'Image du groupe ' + classe.name}
                        />
                      ) : (
                        <div className="class-image-placeholder" aria-label="Groupe">
                          📚
                        </div>
                      )}
                      <h3>{classe.name}</h3>
                      <p><strong>Matière :</strong> {classe.subject}</p>
                      <p><strong>Niveau :</strong> {classe.level}</p>
                      <p><strong>Code :</strong> {classe.invite_code}</p>
                      <p>
                        <strong>Salle créée par :</strong>{' '}
                        {classe.creator
                          ? `${classe.creator.first_name || ''} ${classe.creator.last_name || ''}`.trim() || 'Membre IQ Éducation'
                          : 'Membre IQ Éducation'}
                      </p>
                      {classe.created_by === profile?.id && (
                        <div className="class-image-controls">
                          <p>Tu es responsable de cette classe.</p>
                          <label className="class-image-action">
                            {classImageUpdating === classe.id
                              ? 'Modification en cours...'
                              : 'Modifier l’image'}
                            <input
                              className="class-image-file-input"
                              type="file"
                              accept="image/*"
                              disabled={classImageUpdating === classe.id}
                              onChange={(event) =>
                                modifierImageClasse(classe, event)
                              }
                            />
                          </label>
                          {classe.image_url && (
                            <button
                              className="class-image-delete"
                              type="button"
                              disabled={classImageUpdating === classe.id}
                              onClick={() => supprimerImageClasse(classe)}
                            >
                              Supprimer l’image
                            </button>
                          )}
                        </div>
                      )}
                      <button
                        className="primary full"
                        type="button"
                        onClick={() => ouvrirSalle(classe)}
                      >
                        Ouvrir la salle
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {selectedClass && (
              <section className="dashboard-card virtual-room">
    <VideoRoom classId={selectedClass.id} userId={profile?.id} displayName={`${profile?.first_name || ""} ${profile?.last_name || ""}`.trim()} />
                <h2>Salle virtuelle : {selectedClass.name}</h2>
                <p>Matière : {selectedClass.subject}</p>

<div className="connected-members">                  <h3>
                    Membres connectés ({connectedMembers.length})
                    <p>État Supabase : {presenceStatus}</p>
                  </h3>

                  {connectedMembers.length === 0 ? (
                    <p>Aucun membre connecté pour le moment.</p>
                  ) : (
                    <ul>
                      {connectedMembers.map((member) => (
                        <li key={member.user_id} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                          {member.avatar_url ? (
                            <img
                              src={member.avatar_url}
                              alt="Photo de profil"
                              style={{ width: '46px', height: '46px', borderRadius: '50%', objectFit: 'cover' }}
                            />
                          ) : (
                            <div
                              style={{ width: '46px', height: '46px', borderRadius: '50%', background: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}
                            >
                              {(member.first_name?.[0] || 'U').toUpperCase()}
                            </div>
                          )}

                          <div>
                            <span className="online-indicator"></span>
                            <strong>
                              {`${member.first_name || ''} ${member.last_name || ''}`.trim() || 'Étudiant'}
                            </strong>
                            {member.username && (
                              <div>@{member.username}</div>
                            )}
                            {member.user_id === selectedClass.created_by && (
                              <strong>Créateur</strong>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>


                <button
                  className="secondary"
                  type="button"
                  onClick={() => setSelectedClass(null)}
                >
                  Fermer la salle
                </button>

                <button
                  className="secondary"
                  type="button"
                  onClick={actualiserMessages}
                  disabled={messagesLoading}
                >
                  Actualiser les messages
                </button>

                <div className="message-list">
                  {messagesLoading ? (
                    <p>Chargement des messages...</p>
                  ) : messages.length === 0 ? (
                    <p>Aucun message pour le moment. Lance la discussion !</p>
                  ) : (
                    messages.map((msg) => (
                      <article className="chat-message" key={msg.id}>
                        <strong>
                          {msg.author ? `${msg.author.first_name || ''} ${msg.author.last_name || ''}`.trim() || 'Étudiant' : 'Étudiant'}
                        </strong>
                        <p>{msg.content}</p>
                        <small>
                          {new Date(msg.created_at).toLocaleString('fr-FR')}
                        </small>
                      </article>
                    ))
                  )}
                </div>

                <form onSubmit={envoyerMessage} className="chat-form">
                  <label htmlFor="messageDraft">Ton message</label>
                  <textarea
                    id="messageDraft"
                    value={messageDraft}
                    onChange={(e) => setMessageDraft(e.target.value)}
                    placeholder="Écris ton message..."
                    maxLength={5000}
                    required
                  />
                  <button
                    className="primary full"
                    type="submit"
                    disabled={!messageDraft.trim()}
                  >
                    Envoyer le message
                  </button>
                </form>
              </section>
            )}
          </section>
        )}
      </main>

      <footer>
        <strong>IQ ÉDUCATION</strong>
        <p>Apprendre ensemble. Expliquer. Comprendre. Réussir.</p>
      </footer>
    </div>
  )
}

export default App
