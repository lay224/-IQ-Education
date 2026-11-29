import { useMemo, useState } from 'react'
import './IQCareer.css'

const METIERS = [
  {
    id: 1,
    nom: 'Développeur informatique',
    domaine: 'Informatique',
    emoji: '💻',
    description: 'Conçoit des applications, des sites web et des logiciels.',
    competences: ['Programmation', 'Logique', 'Résolution de problèmes'],
    etudes: 'Informatique, génie logiciel ou formation spécialisée en développement.',
    missions: [
      'Créer des applications et des sites web.',
      'Écrire et améliorer du code.',
      'Corriger les erreurs et tester les logiciels.',
    ],
  },
  {
    id: 2,
    nom: 'Ingénieur en cybersécurité',
    domaine: 'Informatique',
    emoji: '🔐',
    description: 'Protège les systèmes informatiques, les réseaux et les données.',
    competences: ['Réseaux', 'Linux', 'Sécurité informatique'],
    etudes: 'Informatique, réseaux, cybersécurité ou formation technique équivalente.',
    missions: [
      'Analyser les risques informatiques.',
      'Sécuriser les réseaux et les applications.',
      'Détecter et prévenir les incidents.',
    ],
  },
  {
    id: 3,
    nom: 'Médecin',
    domaine: 'Santé',
    emoji: '🩺',
    description: 'Examine les patients, établit des diagnostics et propose des traitements.',
    competences: ['Biologie', 'Chimie', 'Communication'],
    etudes: 'Études universitaires de médecine et formation clinique.',
    missions: [
      'Examiner les patients.',
      'Établir des diagnostics.',
      'Assurer le suivi médical.',
    ],
  },
  {
    id: 4,
    nom: 'Ingénieur en génie civil',
    domaine: 'Ingénierie',
    emoji: '🏗️',
    description: 'Participe à la conception et à la réalisation des infrastructures.',
    competences: ['Mathématiques', 'Physique', 'Dessin technique'],
    etudes: 'Génie civil, construction ou travaux publics.',
    missions: [
      'Étudier les projets de construction.',
      'Calculer les structures.',
      'Suivre les travaux et leur qualité.',
    ],
  },
  {
    id: 5,
    nom: 'Enseignant',
    domaine: 'Éducation',
    emoji: '📚',
    description: 'Transmet des connaissances et accompagne les apprenants.',
    competences: ['Pédagogie', 'Communication', 'Organisation'],
    etudes: 'Formation pédagogique et études dans la discipline enseignée.',
    missions: [
      'Préparer les cours.',
      'Expliquer les notions.',
      'Évaluer et accompagner les élèves.',
    ],
  },
  {
    id: 6,
    nom: 'Chimiste',
    domaine: 'Sciences',
    emoji: '🧪',
    description: 'Étudie les substances, leurs propriétés et leurs transformations.',
    competences: ['Chimie', 'Analyse', 'Expérimentation'],
    etudes: 'Chimie, chimie appliquée ou sciences des matériaux.',
    missions: [
      'Réaliser des analyses.',
      'Effectuer des expériences.',
      'Interpréter les résultats scientifiques.',
    ],
  },
  {
    id: 7,
    nom: 'Comptable',
    domaine: 'Gestion',
    emoji: '📊',
    description: 'Organise et contrôle les opérations financières d’une structure.',
    competences: ['Mathématiques', 'Rigueur', 'Gestion'],
    etudes: 'Comptabilité, finance ou gestion.',
    missions: [
      'Enregistrer les opérations financières.',
      'Préparer les documents comptables.',
      'Contrôler les dépenses et les recettes.',
    ],
  },
  {
    id: 8,
    nom: 'Agronome',
    domaine: 'Agriculture',
    emoji: '🌱',
    description: 'Améliore les pratiques agricoles et la production végétale.',
    competences: ['Biologie', 'Sciences du sol', 'Analyse'],
    etudes: 'Agronomie, agriculture ou sciences agricoles.',
    missions: [
      'Étudier les sols et les cultures.',
      'Conseiller les producteurs.',
      'Améliorer les techniques agricoles.',
    ],
  },
  {
    id: 9,
    nom: 'Spécialiste en intelligence artificielle',
    domaine: 'Informatique',
    emoji: '🤖',
    description: 'Conçoit des systèmes capables d’analyser des données et d’automatiser certaines tâches.',
    competences: ['Programmation', 'Mathématiques', 'Analyse'],
    etudes: 'Informatique, intelligence artificielle, mathématiques appliquées ou formation spécialisée.',
    missions: [
      'Développer et tester des modèles d’intelligence artificielle.',
      'Préparer et analyser des données.',
      'Évaluer les résultats des systèmes.',
    ],
  },
  {
    id: 10,
    nom: 'Analyste de données',
    domaine: 'Informatique',
    emoji: '📈',
    description: 'Transforme des données en informations utiles à la prise de décision.',
    competences: ['Mathématiques', 'Analyse', 'Informatique'],
    etudes: 'Statistiques, informatique, mathématiques appliquées ou science des données.',
    missions: [
      'Collecter et organiser les données.',
      'Créer des tableaux et visualisations.',
      'Présenter les résultats de ses analyses.',
    ],
  },
  {
    id: 11,
    nom: 'Administrateur réseaux',
    domaine: 'Informatique',
    emoji: '🌐',
    description: 'Installe, configure et maintient les réseaux informatiques.',
    competences: ['Réseaux', 'Linux', 'Sécurité informatique'],
    etudes: 'Réseaux informatiques, télécommunications ou systèmes numériques.',
    missions: [
      'Configurer les équipements réseau.',
      'Surveiller le fonctionnement des systèmes.',
      'Résoudre les incidents de connexion.',
    ],
  },
  {
    id: 12,
    nom: 'Infirmier',
    domaine: 'Santé',
    emoji: '🩹',
    description: 'Assure les soins et accompagne les patients dans leur prise en charge.',
    competences: ['Biologie', 'Communication', 'Organisation'],
    etudes: 'Formation reconnue en soins infirmiers et stages cliniques.',
    missions: [
      'Assurer les soins prescrits et adaptés.',
      'Surveiller l’état des patients.',
      'Informer et accompagner les personnes soignées.',
    ],
  },
  {
    id: 13,
    nom: 'Pharmacien',
    domaine: 'Santé',
    emoji: '💊',
    description: 'Participe à la sécurité et au bon usage des médicaments.',
    competences: ['Chimie', 'Biologie', 'Rigueur'],
    etudes: 'Études de pharmacie et formation réglementée selon le pays.',
    missions: [
      'Vérifier les prescriptions et les médicaments.',
      'Conseiller sur leur bon usage.',
      'Participer à la gestion pharmaceutique.',
    ],
  },
  {
    id: 14,
    nom: 'Psychologue',
    domaine: 'Santé',
    emoji: '🧠',
    description: 'Étudie le fonctionnement psychologique et accompagne les personnes.',
    competences: ['Biologie', 'Communication', 'Analyse'],
    etudes: 'Psychologie universitaire et conditions professionnelles propres au pays.',
    missions: [
      'Écouter et accompagner les personnes.',
      'Évaluer certaines difficultés psychologiques.',
      'Proposer un accompagnement adapté à sa spécialité.',
    ],
  },
  {
    id: 15,
    nom: 'Architecte',
    domaine: 'Ingénierie',
    emoji: '🏛️',
    description: 'Conçoit des bâtiments en tenant compte des usages, de l’espace et des contraintes techniques.',
    competences: ['Mathématiques', 'Dessin technique', 'Créativité'],
    etudes: 'Architecture, conception de bâtiments et formation professionnelle reconnue.',
    missions: [
      'Concevoir des plans et des espaces.',
      'Préparer des documents de projet.',
      'Collaborer avec les équipes de construction.',
    ],
  },
  {
    id: 16,
    nom: 'Ingénieur en énergies renouvelables',
    domaine: 'Ingénierie',
    emoji: '☀️',
    description: 'Étudie et développe des solutions utilisant des sources d’énergie renouvelables.',
    competences: ['Mathématiques', 'Physique', 'Analyse'],
    etudes: 'Énergie, génie électrique, mécanique ou environnement.',
    missions: [
      'Étudier les systèmes énergétiques.',
      'Évaluer les performances des installations.',
      'Participer à des projets solaires ou éoliens.',
    ],
  },
  {
    id: 17,
    nom: 'Biologiste',
    domaine: 'Sciences',
    emoji: '🧬',
    description: 'Étudie les êtres vivants et leurs mécanismes.',
    competences: ['Biologie', 'Chimie', 'Expérimentation'],
    etudes: 'Biologie, sciences de la vie ou spécialisation en laboratoire.',
    missions: [
      'Réaliser des observations et analyses.',
      'Étudier des organismes vivants.',
      'Interpréter des résultats scientifiques.',
    ],
  },
  {
    id: 18,
    nom: 'Physicien',
    domaine: 'Sciences',
    emoji: '⚛️',
    description: 'Étudie les phénomènes physiques et leurs applications.',
    competences: ['Mathématiques', 'Physique', 'Analyse'],
    etudes: 'Physique, sciences fondamentales ou physique appliquée.',
    missions: [
      'Étudier des phénomènes physiques.',
      'Réaliser des expériences ou simulations.',
      'Contribuer à la recherche ou à l’innovation.',
    ],
  },
  {
    id: 19,
    nom: 'Entrepreneur',
    domaine: 'Gestion',
    emoji: '🚀',
    description: 'Développe une activité ou une entreprise à partir d’un projet.',
    competences: ['Gestion', 'Communication', 'Organisation'],
    etudes: 'Gestion, commerce, entrepreneuriat ou apprentissage pratique accompagné.',
    missions: [
      'Étudier un besoin et construire un projet.',
      'Organiser les ressources et les activités.',
      'Suivre les résultats de l’entreprise.',
    ],
  },
  {
    id: 20,
    nom: 'Analyste financier',
    domaine: 'Gestion',
    emoji: '💹',
    description: 'Analyse les données financières pour éclairer les décisions.',
    competences: ['Mathématiques', 'Gestion', 'Analyse'],
    etudes: 'Finance, économie, comptabilité ou gestion.',
    missions: [
      'Étudier les résultats financiers.',
      'Préparer des prévisions et rapports.',
      'Évaluer les risques et les opportunités.',
    ],
  },
  {
    id: 21,
    nom: 'Juriste',
    domaine: 'Droit',
    emoji: '⚖️',
    description: 'Interprète les règles juridiques et aide à leur application.',
    competences: ['Analyse', 'Communication', 'Rigueur'],
    etudes: 'Droit, études juridiques et spécialisation selon le domaine.',
    missions: [
      'Analyser des textes et documents juridiques.',
      'Préparer des conseils ou dossiers.',
      'Aider à respecter les obligations légales.',
    ],
  },
  {
    id: 22,
    nom: 'Journaliste',
    domaine: 'Communication',
    emoji: '📰',
    description: 'Recherche, vérifie et présente des informations au public.',
    competences: ['Communication', 'Langues', 'Analyse'],
    etudes: 'Journalisme, communication, lettres ou formation spécialisée.',
    missions: [
      'Rechercher et vérifier des informations.',
      'Réaliser des interviews.',
      'Rédiger ou produire des contenus d’information.',
    ],
  },
  {
    id: 23,
    nom: 'Designer graphique',
    domaine: 'Design',
    emoji: '🎨',
    description: 'Crée des visuels pour communiquer des idées et des informations.',
    competences: ['Créativité', 'Informatique', 'Communication'],
    etudes: 'Design graphique, arts visuels ou formation professionnelle spécialisée.',
    missions: [
      'Concevoir des identités visuelles.',
      'Créer des affiches et supports numériques.',
      'Adapter les visuels aux besoins d’un projet.',
    ],
  },
  {
    id: 24,
    nom: 'Spécialiste en environnement',
    domaine: 'Environnement',
    emoji: '🌍',
    description: 'Étudie les impacts sur l’environnement et contribue à des solutions durables.',
    competences: ['Biologie', 'Analyse', 'Sciences du sol'],
    etudes: 'Sciences de l’environnement, écologie, géographie ou ingénierie environnementale.',
    missions: [
      'Évaluer des impacts environnementaux.',
      'Suivre la qualité des milieux naturels.',
      'Proposer des mesures de protection et de gestion.',
    ],
  },
  {
    id: 25,
    nom: 'Vétérinaire',
    domaine: 'Santé',
    emoji: '🐾',
    description: 'Préserve la santé animale et contribue à la prévention de certaines maladies.',
    competences: ['Biologie', 'Chimie', 'Communication'],
    etudes: 'Études vétérinaires et autorisation d’exercice selon le pays.',
    missions: [
      'Examiner et soigner les animaux.',
      'Conseiller sur la prévention et le bien-être animal.',
      'Participer à la surveillance sanitaire.',
    ],
  },
]

const DOMAINES = [

  'Tous les domaines',
  ...new Set(METIERS.map((metier) => metier.domaine)),
]



const CONSEILS_METIER = {
  1: {"matieres": ["Mathématiques", "informatique", "anglais"], "competences": ["JavaScript", "React", "Git", "bases de données"], "action": "Créer un petit site ou une application."},
  2: {"matieres": ["Informatique", "mathématiques", "anglais"], "competences": ["Linux", "réseaux", "analyse des risques", "sécurité"], "action": "Apprendre les bases des réseaux et de Linux."},
  3: {"matieres": ["Biologie", "chimie", "physique"], "competences": ["Observation", "rigueur", "communication", "travail en équipe"], "action": "Découvrir les matières et les conditions d’accès aux études médicales."},
  4: {"matieres": ["Mathématiques", "physique", "dessin technique"], "competences": ["Calcul", "conception", "logiciels de CAO", "organisation"], "action": "Étudier les bases de la construction et du génie civil."},
  5: {"matieres": ["Discipline enseignée", "français", "langues"], "competences": ["Pédagogie", "expression", "patience", "préparation de cours"], "action": "Expliquer une notion à un camarade et préparer une mini-leçon."},
  6: {"matieres": ["Chimie", "physique", "mathématiques"], "competences": ["Laboratoire", "mesures", "analyse", "sécurité"], "action": "Réaliser des expériences scolaires encadrées et documentées."},
  7: {"matieres": ["Mathématiques", "économie", "informatique"], "competences": ["Excel", "précision", "organisation", "analyse financière"], "action": "S’entraîner aux tableaux et calculs comptables simples."},
  8: {"matieres": ["Biologie", "chimie", "géographie", "mathématiques"], "competences": ["Observation", "gestion agricole", "analyse des sols"], "action": "Découvrir les cultures et les enjeux agricoles locaux."},
  9: {"matieres": ["Mathématiques", "informatique", "anglais"], "competences": ["Python", "statistiques", "algorithmes", "apprentissage automatique"], "action": "Apprendre Python et réaliser un petit projet de données."},
  10: {"matieres": ["Mathématiques", "statistiques", "informatique"], "competences": ["Python", "tableurs", "visualisation", "interprétation"], "action": "Analyser un petit tableau de données et présenter les résultats."},
  11: {"matieres": ["Informatique", "mathématiques", "anglais"], "competences": ["Linux", "configuration réseau", "diagnostic", "documentation"], "action": "Construire un petit laboratoire réseau pédagogique."},
  12: {"matieres": ["Biologie", "chimie", "français"], "competences": ["Écoute", "hygiène", "observation", "travail en équipe"], "action": "Se renseigner sur les formations reconnues et les stages cliniques."},
  13: {"matieres": ["Chimie", "biologie", "mathématiques"], "competences": ["Rigueur", "connaissance des médicaments", "conseil", "réglementation"], "action": "Renforcer les sciences et vérifier les conditions d’accès à la pharmacie."},
  14: {"matieres": ["Biologie", "français", "mathématiques"], "competences": ["Écoute", "analyse", "communication", "éthique"], "action": "Découvrir les branches de la psychologie et leurs formations."},
  15: {"matieres": ["Mathématiques", "physique", "arts"], "competences": ["Dessin", "conception", "géométrie", "logiciels 3D"], "action": "Créer un plan simple et découvrir les outils de conception."},
  16: {"matieres": ["Physique", "mathématiques", "technologie"], "competences": ["Électricité", "énergie", "mesures", "conception"], "action": "Étudier les différentes sources d’énergie et leurs applications."},
  17: {"matieres": ["Biologie", "chimie", "mathématiques"], "competences": ["Observation", "laboratoire", "méthode scientifique"], "action": "Tenir un carnet d’observations scientifiques."},
  18: {"matieres": ["Mathématiques", "physique", "informatique"], "competences": ["Modélisation", "calcul", "expérimentation", "analyse"], "action": "Résoudre des exercices de physique et découvrir la modélisation."},
  19: {"matieres": ["Mathématiques", "économie", "langues"], "competences": ["Gestion", "communication", "organisation", "créativité"], "action": "Étudier un besoin local et imaginer une solution utile."},
  20: {"matieres": ["Mathématiques", "économie", "informatique"], "competences": ["Tableurs", "statistiques", "analyse", "gestion du risque"], "action": "Apprendre à lire des tableaux financiers simples."},
  21: {"matieres": ["Français", "histoire", "philosophie"], "competences": ["Argumentation", "recherche documentaire", "rédaction", "éthique"], "action": "Lire des textes juridiques et apprendre à structurer un argument."},
  22: {"matieres": ["Français", "histoire", "langues"], "competences": ["Rédaction", "vérification des sources", "interview", "communication"], "action": "Rédiger un court article à partir de sources fiables."},
  23: {"matieres": ["Arts", "informatique", "français"], "competences": ["Composition", "typographie", "outils graphiques", "créativité"], "action": "Créer une affiche avec un outil graphique gratuit."},
  24: {"matieres": ["Biologie", "chimie", "géographie"], "competences": ["Analyse environnementale", "collecte de données", "sensibilisation"], "action": "Observer un enjeu environnemental et proposer une solution."},
  25: {"matieres": ["Biologie", "chimie", "physique"], "competences": ["Observation animale", "sciences", "rigueur", "communication"], "action": "Découvrir les soins aux animaux et les études vétérinaires reconnues."},
}

const PARCOURS_PAYS = {
  'Guinée': {
    academique: 'Université : parcours de licence, master ou doctorat selon la spécialité et les établissements.',
    technique: 'Instituts et écoles techniques : formations professionnelles, BTS ou diplômes équivalents selon l’offre locale.',
    specialisation: 'Poursuite possible en spécialisation, recherche, formation continue ou expérience professionnelle.',
  },
  'France': {
    academique: 'Université : licence, master et doctorat. Certaines professions nécessitent un cursus spécifique.',
    technique: 'BTS, BUT, écoles spécialisées ou formations professionnelles selon le métier.',
    specialisation: 'Masters spécialisés, écoles, certifications et formation continue selon les exigences professionnelles.',
  },
  'Canada': {
    academique: 'Université : baccalauréat universitaire, maîtrise ou doctorat selon le domaine.',
    technique: 'Collèges et établissements techniques : diplômes, programmes appliqués et formations professionnelles.',
    specialisation: 'Études supérieures, stages, certifications et expérience professionnelle selon la province.',
  },
  'États-Unis': {
    academique: 'Université : bachelor, master ou doctorate selon la profession et le niveau visé.',
    technique: 'Community colleges, technical colleges et programmes professionnels.',
    specialisation: 'Graduate programs, certifications et formations spécialisées selon les exigences du secteur.',
  },
  'Royaume-Uni': {
    academique: 'Université : undergraduate degree, postgraduate degree ou doctorate.',
    technique: 'Colleges, qualifications professionnelles et apprentissages en alternance.',
    specialisation: 'Postgraduate study, accréditations professionnelles et formation continue.',
  },
  'Allemagne': {
    academique: 'Université ou Hochschule : bachelor, master et doctorat selon le domaine.',
    technique: 'Ausbildung, écoles professionnelles et parcours en alternance.',
    specialisation: 'Master spécialisé, certifications et perfectionnement professionnel.',
  },
  'Maroc': {
    academique: 'Université : licence, master et doctorat selon les établissements et les filières.',
    technique: 'Instituts spécialisés et formations professionnelles ou techniques.',
    specialisation: 'Spécialisations, concours, certifications et formation continue selon le métier.',
  },
  'Sénégal': {
    academique: 'Université : licence, master et doctorat selon la filière et l’établissement.',
    technique: 'Écoles et instituts techniques, formations professionnelles et diplômes appliqués.',
    specialisation: 'Spécialisations, stages et formation continue selon les besoins du secteur.',
  },
  'Autre pays': {
    academique: 'Rechercher les diplômes universitaires équivalents dans le système éducatif du pays.',
    technique: 'Identifier les écoles techniques, instituts et formations professionnelles reconnus localement.',
    specialisation: 'Vérifier les spécialisations, certifications et conditions d’accès propres au pays.',
  },
}

const CONSEILS_PAR_DOMAINE = {
  'Santé': 'Les professions de santé sont souvent réglementées. Vérifie les conditions d’admission, les stages cliniques, les examens et l’autorisation d’exercice du pays.',
  'Informatique': 'Les parcours peuvent être universitaires, techniques ou fondés sur des projets et certifications. Compare les compétences pratiques demandées par les employeurs.',
  'Ingénierie': 'Vérifie les exigences de formation, les stages, l’accréditation éventuelle du diplôme et les règles d’exercice de la profession.',
  'Éducation': 'Les conditions pour enseigner varient selon le niveau scolaire, la discipline et les règles de recrutement du pays.',
  'Sciences': 'Les études peuvent conduire à l’analyse, aux laboratoires, à l’industrie ou à la recherche. Les postes de recherche avancée demandent souvent des études supérieures.',
  'Gestion': 'Les formations en comptabilité, finance ou gestion peuvent être complétées par des certifications reconnues dans le pays visé.',
  'Agriculture': 'Les parcours peuvent associer sciences agricoles, environnement, gestion des ressources et pratique sur le terrain.',
}

export default function IQCareer() {
  const [recherche, setRecherche] = useState('')
  const [domaine, setDomaine] = useState('Tous les domaines')
  const [metierSelectionne, setMetierSelectionne] = useState(null)
  const [paysEtudes, setPaysEtudes] = useState('International')
  const [metiersFavoris, setMetiersFavoris] = useState(() => {
    try {
      if (typeof window === 'undefined') return []
      const favoris = JSON.parse(
        window.localStorage.getItem('iq-career-favorites') || '[]'
      )
      return Array.isArray(favoris) ? favoris : []
    } catch {
      return []
    }
  })

  const [filtreFavoris, setFiltreFavoris] = useState(false)

  const [metiersAComparer, setMetiersAComparer] = useState([])

  const [progressionMetiers, setProgressionMetiers] = useState(() => {
    try {
      if (typeof window === 'undefined') return {}
      const saved = JSON.parse(
        window.localStorage.getItem('iq-career-roadmap-progress') || '{}'
      )
      return saved && typeof saved === 'object' && !Array.isArray(saved)
        ? saved
        : {}
    } catch {
      return {}
    }
  })

  const [datesParcoursTermines, setDatesParcoursTermines] = useState(() => {
    try {
      if (typeof window === 'undefined') return {}

      const dates = JSON.parse(
        window.localStorage.getItem('iq-career-roadmap-completed-at') || '{}'
      )

      const progression = JSON.parse(
        window.localStorage.getItem('iq-career-roadmap-progress') || '{}'
      )

      const datesValides =
        dates && typeof dates === 'object' && !Array.isArray(dates)
          ? { ...dates }
          : {}

      const progressionValide =
        progression &&
        typeof progression === 'object' &&
        !Array.isArray(progression)
          ? progression
          : {}

      const dateMigration = new Date().toISOString()

      METIERS.forEach((metier) => {
        const etapes = progressionValide[metier.id]
        const termine =
          Array.isArray(etapes) && etapes.filter(Boolean).length === 3

        if (termine && !datesValides[metier.id]) {
          datesValides[metier.id] = dateMigration
        }
      })

      window.localStorage.setItem(
        'iq-career-roadmap-completed-at',
        JSON.stringify(datesValides)
      )

      return datesValides
    } catch {
      return {}
    }
  })

  const mettreAJourEtape = (metierId, etapeIndex, checked) => {
    const etapesActuelles = Array.isArray(progressionMetiers[metierId])
      ? progressionMetiers[metierId]
      : [false, false, false]

    const etapesModifiees = [...etapesActuelles]
    etapesModifiees[etapeIndex] = checked

    const progressionModifiee = {
      ...progressionMetiers,
      [metierId]: etapesModifiees,
    }

    setProgressionMetiers(progressionModifiee)

    try {
      window.localStorage.setItem(
        'iq-career-roadmap-progress',
        JSON.stringify(progressionModifiee)
      )
    } catch {
      // La progression reste utilisable pendant la session.
    }

    const parcoursTermine = etapesModifiees.filter(Boolean).length === 3
    const datesModifiees = { ...datesParcoursTermines }

    if (parcoursTermine) {
      if (!datesModifiees[metierId]) {
        datesModifiees[metierId] = new Date().toISOString()
      }
    } else {
      delete datesModifiees[metierId]
    }

    setDatesParcoursTermines(datesModifiees)

    try {
      window.localStorage.setItem(
        'iq-career-roadmap-completed-at',
        JSON.stringify(datesModifiees)
      )
    } catch {
      // L'historique reste disponible pendant la session.
    }
  }

  const reinitialiserParcours = (metierId) => {
    const progressionModifiee = {
      ...progressionMetiers,
      [metierId]: [false, false, false],
    }

    const datesModifiees = { ...datesParcoursTermines }
    delete datesModifiees[metierId]

    setProgressionMetiers(progressionModifiee)
    setDatesParcoursTermines(datesModifiees)

    try {
      window.localStorage.setItem(
        'iq-career-roadmap-progress',
        JSON.stringify(progressionModifiee)
      )
      window.localStorage.setItem(
        'iq-career-roadmap-completed-at',
        JSON.stringify(datesModifiees)
      )
    } catch {
      // Les états restent disponibles pendant la session.
    }
  }

  const formaterDateParcours = (date) => {
    if (!date) return ''
    const valeur = new Date(date)
    if (Number.isNaN(valeur.getTime())) return ''
    return valeur.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
  }

  const [niveau, setNiveau] = useState('Lycée')
  const [matieres, setMatieres] = useState([])
  const [interets, setInterets] = useState([])
  const [questionnaireEnvoye, setQuestionnaireEnvoye] = useState(false)

  const MATIERES = [
    'Mathématiques',
    'Physique',
    'Chimie',
    'Biologie',
    'Informatique',
    'Langues',
    'Économie',
    'Histoire et géographie',
  ]

  const INTERETS = [
    'Technologie et informatique',
    'Santé et bien-être',
    'Construction et infrastructures',
    'Sciences et recherche',
    'Enseignement et formation',
    'Gestion et entrepreneuriat',
    'Agriculture et environnement',
    'Droit et justice',
    'Communication et médias',
    'Création et design',
    'Environnement et énergie',
    'Analyse et finance',
  ]

  const DOMAINES_INTERETS = {
    'Technologie et informatique': ['Informatique'],
    'Santé et bien-être': ['Santé'],
    'Construction et infrastructures': ['Ingénierie'],
    'Sciences et recherche': ['Sciences'],
    'Enseignement et formation': ['Éducation'],
    'Gestion et entrepreneuriat': ['Gestion'],
    'Agriculture et environnement': ['Agriculture', 'Environnement'],
    'Droit et justice': ['Droit'],
    'Communication et médias': ['Communication'],
    'Création et design': ['Design'],
    'Environnement et énergie': ['Environnement', 'Ingénierie'],
    'Analyse et finance': ['Gestion'],
  }

  const MATIERES_COMPETENCES = {
    'Mathématiques': ['Mathématiques', 'Logique', 'Analyse', 'Gestion'],
    'Physique': ['Physique', 'Dessin technique'],
    'Chimie': ['Chimie', 'Expérimentation'],
    'Biologie': ['Biologie', 'Sciences du sol'],
    'Informatique': ['Programmation', 'Réseaux', 'Linux', 'Sécurité informatique'],
    'Langues': ['Communication', 'Pédagogie'],
    'Économie': ['Gestion', 'Rigueur'],
    'Histoire et géographie': ['Analyse', 'Organisation'],
  }

  const recommandations = useMemo(() => {
    if (!questionnaireEnvoye) return []

    const domainesCibles = interets.flatMap(
      (interet) => DOMAINES_INTERETS[interet] || []
    )

    return METIERS
      .map((metier) => {
        let score = 0
        const raisons = []

        if (domainesCibles.includes(metier.domaine)) {
          score += 4
          raisons.push('Domaine correspondant à tes centres d’intérêt')
        }

        const competencesCibles = matieres.flatMap(
          (matiere) => MATIERES_COMPETENCES[matiere] || []
        )

        const competencesCorrespondantes = metier.competences.filter(
          (competence) => competencesCibles.includes(competence)
        )

        if (competencesCorrespondantes.length > 0) {
          score += competencesCorrespondantes.length * 2
          raisons.push(
            `Compétences liées à tes matières : ${competencesCorrespondantes.join(', ')}`
          )
        }

        return { ...metier, score, raisons }
      })
      .filter((metier) => metier.score > 0)
      .sort((a, b) => b.score - a.score || a.nom.localeCompare(b.nom))
      .slice(0, 5)
  }, [questionnaireEnvoye, interets, matieres])


  function basculerFavori(id) {
    const favorisActualises = metiersFavoris.includes(id)
      ? metiersFavoris.filter((favoriId) => favoriId !== id)
      : [...metiersFavoris, id]

    setMetiersFavoris(favorisActualises)

    try {
      window.localStorage.setItem(
        'iq-career-favorites',
        JSON.stringify(favorisActualises)
      )
    } catch (error) {
      console.error('Impossible d’enregistrer les métiers favoris :', error)
    }
  }

  function basculerComparaison(id) {
    setMetiersAComparer((selectionActuelle) => {
      if (selectionActuelle.includes(id)) {
        return selectionActuelle.filter((metierId) => metierId !== id)
      }

      if (selectionActuelle.length >= 2) {
        return selectionActuelle
      }

      return [...selectionActuelle, id]
    })
  }

  const metiersSelectionnes = METIERS.filter((metier) =>
    metiersAComparer.includes(metier.id)
  )

  const metiersFiltres = useMemo(() => {
    const terme = recherche.trim().toLocaleLowerCase()

    return METIERS.filter((metier) => {
      const correspondDomaine =
        domaine === 'Tous les domaines' || metier.domaine === domaine

      const texte = [
        metier.nom,
        metier.domaine,
        metier.description,
        ...metier.competences,
      ].join(' ').toLocaleLowerCase()

      const correspondFavori =
        !filtreFavoris || metiersFavoris.includes(metier.id)

      return (
        correspondDomaine &&
        correspondFavori &&
        (!terme || texte.includes(terme))
      )
    })
  }, [recherche, domaine, filtreFavoris, metiersFavoris])

  const metiersTermines = METIERS.filter((metier) => {
    const etapes = progressionMetiers[metier.id]
    return Array.isArray(etapes) && etapes.filter(Boolean).length === 3
  })


  const metiersEnCours = METIERS.filter((metier) => {
    const etapes = progressionMetiers[metier.id]
    const nombre = Array.isArray(etapes) ? etapes.filter(Boolean).length : 0
    return nombre > 0 && nombre < 3
  })

  const nombreEtapesValidees = METIERS.reduce((total, metier) => {
    const etapes = progressionMetiers[metier.id]
    return total + (Array.isArray(etapes) ? etapes.filter(Boolean).length : 0)
  }, 0)

  const progressionCatalogue = METIERS.length
    ? Math.round(nombreEtapesValidees / (METIERS.length * 3) * 100)
    : 0

  const nomMetierRapport = (metier) =>
    metier.nom || metier.titre || metier.name || metier.id

  return (
    <section className="iq-career">
      <header className="iq-career-hero">
        <div className="iq-career-hero-content">
          <span className="iq-career-eyebrow">IQ CAREER</span>
          <h1>Construis ton avenir</h1>
          <p>
            Explore les métiers, découvre les compétences nécessaires
            et identifie les parcours d’études qui peuvent te correspondre.
          </p>
        </div>

        <div className="iq-career-hero-icon" aria-hidden="true">
          🎯
        </div>
      </header>


      <button
        type="button"
        className="iq-career-export-report"
        onClick={() => window.print()}
      >
        📄 Exporter mon rapport PDF
      </button>


      <section className="iq-career-print-report">
        <header>
          <p>IQ ÉDUCATION · IQ CAREER</p>
          <h1>Mon rapport d’orientation</h1>
          <p>Synthèse de ma progression professionnelle.</p>
          <p>Généré le {new Date().toLocaleDateString("fr-FR")}</p>
        </header>

        <section>
          <h2>Ma progression</h2>
          <p>Métiers proposés : {METIERS.length}</p>
          <p>Étapes validées : {nombreEtapesValidees} / {METIERS.length * 3}</p>
          <p>Progression globale : {progressionCatalogue} %</p>
        </section>

        <section>
          <h2>Mes métiers favoris</h2>
          {metiersFavoris.length ? (
            <ul>
              {metiersFavoris.map((id) => {
                const metier = METIERS.find((item) => item.id === id)
                return metier ? <li key={id}>{nomMetierRapport(metier)}</li> : null
              })}
            </ul>
          ) : <p>Aucun métier favori enregistré.</p>}
        </section>

        <section>
          <h2>Mes parcours terminés</h2>
          {metiersTermines.length ? (
            <ul>
              {metiersTermines.map((metier) => (
                <li key={metier.id}>
                  {nomMetierRapport(metier)}
                  {datesParcoursTermines[metier.id] && (
                    <> — terminé le {new Date(datesParcoursTermines[metier.id]).toLocaleDateString("fr-FR")}</>
                  )}
                </li>
              ))}
            </ul>
          ) : <p>Aucun parcours terminé.</p>}
        </section>

        <section>
          <h2>Mes parcours en cours</h2>
          {metiersEnCours.length ? (
            <ul>
              {metiersEnCours.map((metier) => (
                <li key={metier.id}>
                  {nomMetierRapport(metier)} — {(progressionMetiers[metier.id] || []).filter(Boolean).length} / 3 étapes
                </li>
              ))}
            </ul>
          ) : <p>Aucun parcours commencé.</p>}
        </section>

        <footer>IQ Éducation — Construire son avenir, étape par étape.</footer>
      </section>

      <div className="iq-career-stats">
        <article>
          <strong>{METIERS.length}</strong>
          <span>Métiers à découvrir</span>
        </article>
        <article>
          <strong>{DOMAINES.length - 1}</strong>
          <span>Domaines professionnels</span>
        </article>
        <article>
          <strong>100 %</strong>
          <span>Exploration gratuite</span>
        </article>
      </div>


      <section className="iq-career-orientation" aria-labelledby="iq-career-orientation-title">
        <div className="iq-career-orientation-heading">
          <div>
            <span className="iq-career-eyebrow">ORIENTATION PERSONNALISÉE</span>
            <h2 id="iq-career-orientation-title">Quel métier pourrait te correspondre ?</h2>
            <p>Réponds à ces quelques questions pour découvrir des pistes professionnelles.</p>
          </div>
          <span className="iq-career-orientation-icon" aria-hidden="true">🧭</span>
        </div>

        <div className="iq-career-question">
          <label htmlFor="iq-career-level">1. Quel est ton niveau scolaire ?</label>
          <select
            id="iq-career-level"
            value={niveau}
            onChange={(event) => {
              setNiveau(event.target.value)
              setQuestionnaireEnvoye(false)
            }}
          >
            <option>Collège</option>
            <option>Lycée</option>
            <option>Université</option>
            <option>Formation professionnelle</option>
            <option>Autre</option>
          </select>
        </div>

        <fieldset className="iq-career-question">
          <legend>2. Quelles matières apprécies-tu ?</legend>
          <div className="iq-career-options">
            {MATIERES.map((matiere) => (
              <label className="iq-career-option" key={matiere}>
                <input
                  type="checkbox"
                  checked={matieres.includes(matiere)}
                  onChange={() => {
                    setMatieres((previous) =>
                      previous.includes(matiere)
                        ? previous.filter((item) => item !== matiere)
                        : [...previous, matiere]
                    )
                    setQuestionnaireEnvoye(false)
                  }}
                />
                <span>{matiere}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="iq-career-question">
          <legend>3. Quels domaines t’intéressent ?</legend>
          <div className="iq-career-options">
            {INTERETS.map((interet) => (
              <label className="iq-career-option" key={interet}>
                <input
                  type="checkbox"
                  checked={interets.includes(interet)}
                  onChange={() => {
                    setInterets((previous) =>
                      previous.includes(interet)
                        ? previous.filter((item) => item !== interet)
                        : [...previous, interet]
                    )
                    setQuestionnaireEnvoye(false)
                  }}
                />
                <span>{interet}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <button
          type="button"
          className="iq-career-orientation-submit"
          disabled={matieres.length === 0 && interets.length === 0}
          onClick={() => setQuestionnaireEnvoye(true)}
        >
          Découvrir mes recommandations
          <span aria-hidden="true">→</span>
        </button>

        {questionnaireEnvoye && (
          <div className="iq-career-recommendations" aria-live="polite">
            <h3>Résultats de ton orientation</h3>
            <p className="iq-career-recommendations-note">
              Niveau sélectionné : {niveau}. Ces suggestions sont indicatives
              et ne remplacent pas les conseils d’un conseiller d’orientation.
            </p>

            {recommandations.length > 0 ? (
              <div className="iq-career-recommendations-grid">
                {recommandations.map((metier) => (
                  <article className="iq-career-recommendation" key={metier.id}>
                    <div className="iq-career-card-top">
                      <span className="iq-career-card-icon" aria-hidden="true">
                        {metier.emoji}
                      </span>
                      <span className="iq-career-domain">{metier.domaine}</span>
                <button
                  type="button"
                  className={`iq-career-favorite-button ${
                    metiersFavoris.includes(metier.id) ? 'is-favorite' : ''
                  }`}
                  onClick={() => basculerFavori(metier.id)}
                  aria-pressed={metiersFavoris.includes(metier.id)}
                  aria-label={
                    metiersFavoris.includes(metier.id)
                      ? `Retirer ${metier.nom} des favoris`
                      : `Ajouter ${metier.nom} aux favoris`
                  }
                  title={
                    metiersFavoris.includes(metier.id)
                      ? 'Retirer des favoris'
                      : 'Ajouter aux favoris'
                  }
                >
                  {metiersFavoris.includes(metier.id) ? '★' : '☆'}
                </button>
                    </div>
                    <h4>{metier.nom}</h4>
                    <span className="iq-career-match-score">
                      Correspondance : {metier.score} points
                    </span>
                    <p>{metier.description}</p>
                    <ul>
                      {metier.raisons.map((raison) => (
                        <li key={raison}>{raison}</li>
                      ))}
                    </ul>

                    {CONSEILS_METIER[metier.id]?.action && (
                      <div className="iq-career-first-action">
                        <strong>Première action conseillée</strong>
                        <p>{CONSEILS_METIER[metier.id].action}</p>
                      </div>
                    )}
                    <button
                      type="button"
                      className="iq-career-details-button"
                      onClick={() => setMetierSelectionne(metier)}
                    >
                      Voir les études et missions
                      <span aria-hidden="true">→</span>
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <p className="iq-career-no-recommendation">
                Aucune correspondance trouvée. Sélectionne au moins une matière
                ou un domaine professionnel, puis relance le questionnaire.
              </p>
            )}
          </div>
        )}
      </section>

      <div className="iq-career-section-heading">
        <div>
          <h2>Explorer les métiers</h2>
          <p>Recherche un métier ou sélectionne un domaine.</p>
        </div>
      </div>

      <div className="iq-career-filters">
        <label className="iq-career-search">
          <span aria-hidden="true">🔎</span>
          <input
            type="search"
            value={recherche}
            onChange={(event) => setRecherche(event.target.value)}
            placeholder="Rechercher un métier ou une compétence..."
            aria-label="Rechercher un métier"
          />
        </label>

        <select
          value={domaine}
          onChange={(event) => setDomaine(event.target.value)}
          aria-label="Filtrer par domaine"
        >
          {DOMAINES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {metiersFavoris.length > 0 && (
        <section className="iq-career-favorites iq-career-dashboard" aria-labelledby="iq-career-favorites-title">
          <div className="iq-career-favorites-heading">
            <div>
              <h2 id="iq-career-favorites-title">Mes métiers favoris</h2>
              <p>
                {metiersFavoris.length} métier(s) enregistré(s)
                {" · "}
                {metiersFavoris.length > 0
                  ? Math.round(
                      METIERS.filter((metier) =>
                        metiersFavoris.includes(metier.id)
                      ).reduce((total, metier) => {
                        const etapes = Array.isArray(
                          progressionMetiers[metier.id]
                        )
                          ? progressionMetiers[metier.id]
                          : []
                        return total + etapes.filter(Boolean).length
                      }, 0) / (metiersFavoris.length * 3) * 100
                    )
                  : 0}% de progression moyenne
              </p>
            </div>
            <span aria-hidden="true">★</span>
          </div>

          <div className="iq-career-favorites-list">
            {METIERS.filter((metier) => metiersFavoris.includes(metier.id)).map((metier) => (
              <div className="iq-career-favorite-item" key={metier.id}>
                <button
                  type="button"
                  className="iq-career-favorite-name"
                  onClick={() => setMetierSelectionne(metier)}
                >
                  <span aria-hidden="true">{metier.emoji}</span>
                  {metier.nom}
                </button>
                <div className="iq-career-favorite-progress">
                  <div className="iq-career-favorite-progress-label">
                    <span>Parcours</span>
                    <strong>
                      {Array.isArray(progressionMetiers[metier.id])
                        ? progressionMetiers[metier.id].filter(Boolean).length
                        : 0}/3 étapes
                    </strong>
                  </div>
                  <progress
                    max={100}
                    value={
                      (Array.isArray(progressionMetiers[metier.id])
                        ? progressionMetiers[metier.id].filter(Boolean).length
                        : 0) / 3 * 100
                    }
                    aria-label={`Progression du parcours ${metier.nom}`}
                  />
                  {datesParcoursTermines[metier.id] && (
                    <p className="iq-career-completion-date">
                      Terminé le {formaterDateParcours(
                        datesParcoursTermines[metier.id]
                      )}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  className="iq-career-favorite-remove" 
                  onClick={() => basculerFavori(metier.id)}
                  aria-label={`Retirer ${metier.nom} des favoris`}
                  title="Retirer des favoris"
                >
                  Retirer
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {metiersTermines.length > 0 && (
        <section
          className="iq-career-completed-section"
          aria-labelledby="iq-career-completed-title"
        >
          <div className="iq-career-completed-heading">
            <div>
              <h2 id="iq-career-completed-title">
                Mes parcours terminés
              </h2>
              <p>
                {metiersTermines.length} parcours terminé(s)
              </p>
            </div>
            <span aria-hidden="true">🏆</span>
          </div>

          <div className="iq-career-completed-list">
            {metiersTermines.map((metier) => (
              <article
                className="iq-career-completed-item"
                key={metier.id}
              >
                <div className="iq-career-completed-info">
                  <span aria-hidden="true">{metier.emoji}</span>
                  <div>
                    <h3>{metier.nom}</h3>
                    <p>{metier.domaine}</p>
                    <span className="iq-career-completed-date">
                      {datesParcoursTermines[metier.id]
                        ? `Terminé le ${formaterDateParcours(
                            datesParcoursTermines[metier.id]
                          )}`
                        : "Parcours terminé"}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="iq-career-completed-open"
                  onClick={() => setMetierSelectionne(metier)}
                >
                  Voir le parcours
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="iq-career-filter-tabs" role="group" aria-label="Filtrer les métiers">
        <button
          type="button"
          className={`iq-career-filter-tab ${!filtreFavoris ? 'is-active' : ''}`}
          onClick={() => setFiltreFavoris(false)}
          aria-pressed={!filtreFavoris}
        >
          Tous les métiers
          <span>{METIERS.length}</span>
        </button>

        <button
          type="button"
          className={`iq-career-filter-tab ${filtreFavoris ? 'is-active' : ''}`}
          onClick={() => setFiltreFavoris(true)}
          aria-pressed={filtreFavoris}
        >
          Mes favoris
          <span>{metiersFavoris.length}</span>
        </button>
      </div>

      {metiersSelectionnes.length > 0 && (
        <section
          className="iq-career-comparison"
          aria-labelledby="iq-career-comparison-title"
        >
          <div className="iq-career-comparison-header">
            <div>
              <h2 id="iq-career-comparison-title">Comparer les métiers</h2>
              <p>
                Sélectionne deux métiers pour examiner leurs différences.
              </p>
            </div>

            <button
              type="button"
              className="iq-career-comparison-clear"
              onClick={() => setMetiersAComparer([])}
            >
              Tout retirer
            </button>
          </div>

          {metiersSelectionnes.length < 2 ? (
            <p className="iq-career-comparison-hint">
              Choisis encore un métier dans le catalogue.
            </p>
          ) : (
            <div className="iq-career-comparison-table-wrap">
              <table className="iq-career-comparison-table">
                <thead>
                  <tr>
                    <th scope="col">Critère</th>
                    {metiersSelectionnes.map((metier) => (
                      <th scope="col" key={metier.id}>
                        <div className="iq-career-comparison-metier">
                          <span aria-hidden="true">{metier.emoji}</span>
                          <strong>{metier.nom}</strong>
                          <button
                            type="button"
                            onClick={() => basculerComparaison(metier.id)}
                            aria-label={`Retirer ${metier.nom} de la comparaison`}
                          >
                            Retirer
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  <tr>
                    <th scope="row">Domaine</th>
                    {metiersSelectionnes.map((metier) => (
                      <td key={metier.id}>{metier.domaine}</td>
                    ))}
                  </tr>

                  <tr>
                    <th scope="row">Missions principales</th>
                    {metiersSelectionnes.map((metier) => (
                      <td key={metier.id}>
                        <ul>
                          {metier.missions.map((mission) => (
                            <li key={mission}>{mission}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <th scope="row">Compétences</th>
                    {metiersSelectionnes.map((metier) => (
                      <td key={metier.id}>
                        <ul>
                          {metier.competences.map((competence) => (
                            <li key={competence}>{competence}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <th scope="row">Études</th>
                    {metiersSelectionnes.map((metier) => (
                      <td key={metier.id}>{metier.etudes}</td>
                    ))}
                  </tr>

                  <tr>
                    <th scope="row">Matières à renforcer</th>
                    {metiersSelectionnes.map((metier) => (
                      <td key={metier.id}>
                        {CONSEILS_METIER[metier.id]?.matieres?.join(', ') ||
                          'À préciser'}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <th scope="row">Première action</th>
                    {metiersSelectionnes.map((metier) => (
                      <td key={metier.id}>
                        {CONSEILS_METIER[metier.id]?.action || 'À préciser'}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <div className="iq-career-results">
        <span>{metiersFiltres.length} métier(s) trouvé(s)</span>
      </div>

      {metiersFiltres.length > 0 ? (
        <div className="iq-career-grid">
          {metiersFiltres.map((metier) => (
            <article className="iq-career-card" key={metier.id}>
              <div className="iq-career-card-top">
                <span className="iq-career-card-icon" aria-hidden="true">
                  {metier.emoji}
                </span>
                <span className="iq-career-domain">{metier.domaine}</span>
                <button
                  type="button"
                  className={`iq-career-favorite-button ${
                    metiersFavoris.includes(metier.id) ? 'is-favorite' : ''
                  }`}
                  onClick={() => basculerFavori(metier.id)}
                  aria-pressed={metiersFavoris.includes(metier.id)}
                  aria-label={
                    metiersFavoris.includes(metier.id)
                      ? `Retirer ${metier.nom} des favoris`
                      : `Ajouter ${metier.nom} aux favoris`
                  }
                  title={
                    metiersFavoris.includes(metier.id)
                      ? 'Retirer des favoris'
                      : 'Ajouter aux favoris'
                  }
                >
                  {metiersFavoris.includes(metier.id) ? '★' : '☆'}
                </button>
              </div>

              <h3>{metier.nom}</h3>
              <p>{metier.description}</p>

              <div className="iq-career-compare-action">
                <button
                  type="button"
                  className={`iq-career-compare-button ${
                    metiersAComparer.includes(metier.id) ? 'is-selected' : ''
                  }`}
                  onClick={() => basculerComparaison(metier.id)}
                  disabled={
                    metiersAComparer.length >= 2 &&
                    !metiersAComparer.includes(metier.id)
                  }
                  aria-pressed={metiersAComparer.includes(metier.id)}
                  title={
                    metiersAComparer.includes(metier.id)
                      ? 'Retirer de la comparaison'
                      : 'Ajouter à la comparaison'
                  }
                >
                  {metiersAComparer.includes(metier.id)
                    ? '✓ Dans la comparaison'
                    : '＋ Comparer'}
                </button>
              </div>

              <div className="iq-career-skills">
                {metier.competences.slice(0, 3).map((competence) => (
                  <span key={competence}>{competence}</span>
                ))}
              </div>

              <button
                type="button"
                className="iq-career-details-button"
                onClick={() => setMetierSelectionne(metier)}
              >
                Découvrir le métier
                <span aria-hidden="true">→</span>
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="iq-career-empty">
          <span aria-hidden="true">🔍</span>
          <h3>Aucun métier trouvé</h3>
          <p>Essaie un autre mot-clé ou un autre domaine.</p>
          <button
            type="button"
            onClick={() => {
              setRecherche('')
              setDomaine('Tous les domaines')
            }}
          >
            Réinitialiser la recherche
          </button>
        </div>
      )}

      {metierSelectionne && (
        <div
          className="iq-career-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setMetierSelectionne(null)
            }
          }}
        >
          <section
            className="iq-career-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="iq-career-modal-title"
          >
            <button
              type="button"
              className="iq-career-modal-close"
              onClick={() => setMetierSelectionne(null)}
              aria-label="Fermer la fiche"
            >
              ×
            </button>

            <span className="iq-career-modal-icon" aria-hidden="true">
              {metierSelectionne.emoji}
            </span>

            <span className="iq-career-domain">
              {metierSelectionne.domaine}
            </span>

            <h2 id="iq-career-modal-title">
              {metierSelectionne.nom}
            </h2>

            <p>{metierSelectionne.description}</p>

            <h3>Missions principales</h3>
            <ul>
              {metierSelectionne.missions.map((mission) => (
                <li key={mission}>{mission}</li>
              ))}
            </ul>

            <h3>Compétences utiles</h3>
            <div className="iq-career-skills">
              {metierSelectionne.competences.map((competence) => (
                <span key={competence}>{competence}</span>
              ))}
            </div>

            <h3>Études à envisager</h3>
            <p>{metierSelectionne.etudes}</p>

            <section className="iq-career-personal-advice">
              <h3>Conseils pour réussir dans ce métier</h3>

              <article className="iq-career-advice-card">
                <strong>📚 Matières à renforcer</strong>
                <div className="iq-career-advice-tags">
                  {CONSEILS_METIER[metierSelectionne.id]?.matieres.map((matiere) => (
                    <span key={matiere}>{matiere}</span>
                  ))}
                </div>
              </article>

              <article className="iq-career-advice-card">
                <strong>🛠️ Compétences à développer</strong>
                <div className="iq-career-advice-tags">
                  {CONSEILS_METIER[metierSelectionne.id]?.competences.map((competence) => (
                    <span key={competence}>{competence}</span>
                  ))}
                </div>
              </article>

              <article className="iq-career-advice-card iq-career-first-step">
                <strong>🚀 Première action conseillée</strong>
                <p>{CONSEILS_METIER[metierSelectionne.id]?.action}</p>
              </article>
            </section>


                        <section className="iq-career-personal-roadmap">
              <h3>🧭 Mon itinéraire conseillé</h3>
              <p className="iq-career-roadmap-intro">
                Un repère pour préparer progressivement ton projet professionnel.
              </p>

              <div className="iq-career-roadmap-progress">
                <div className="iq-career-roadmap-progress-heading">
                  <strong>Ma progression</strong>
                  <span>
                    {Math.round(
                      ((Array.isArray(progressionMetiers[metierSelectionne.id])
                        ? progressionMetiers[metierSelectionne.id].filter(Boolean).length
                        : 0) / 3) * 100
                    )} %
                  </span>
                </div>
                <progress
                  className="iq-career-roadmap-progress-bar"
                  max="100"
                  value={Math.round(
                    ((Array.isArray(progressionMetiers[metierSelectionne.id])
                      ? progressionMetiers[metierSelectionne.id].filter(Boolean).length
                      : 0) / 3) * 100
                  )}
                  aria-label="Progression du projet professionnel"
                />
                <p className="iq-career-roadmap-progress-note">
                  Coche chaque étape lorsque tu l’as réalisée.
                </p>
                <button
                  type="button"
                  className="iq-career-roadmap-reset"
                  onClick={() => reinitialiserParcours(metierSelectionne.id)}
                >
                  Recommencer ce parcours
                </button>
              </div>



              <div className="iq-career-roadmap-grid">
                <article className="iq-career-roadmap-step">
                  <span className="iq-career-roadmap-number">01</span>
                  <h4>Au lycée</h4>
                <label className="iq-career-roadmap-check">
                  <input
                    type="checkbox"
                    checked={Boolean(progressionMetiers[metierSelectionne.id]?.[0])}
                    onChange={(event) => mettreAJourEtape(
                      metierSelectionne.id, 0, event.target.checked
                    )}
                  />
                  <span>Étape réalisée</span>
                </label>
                  <p>
                    Renforce les matières utiles à ce métier et consolide tes
                    connaissances fondamentales.
                  </p>
                  <div className="iq-career-advice-tags">
                    {(CONSEILS_METIER[metierSelectionne.id]?.matieres || []).map((matiere) => (
                      <span key={matiere}>{matiere}</span>
                    ))}
                  </div>
                </article>

                <article className="iq-career-roadmap-step">
                  <span className="iq-career-roadmap-number">02</span>
                  <h4>Après le bac</h4>
                <label className="iq-career-roadmap-check">
                  <input
                    type="checkbox"
                    checked={Boolean(progressionMetiers[metierSelectionne.id]?.[1])}
                    onChange={(event) => mettreAJourEtape(
                      metierSelectionne.id, 1, event.target.checked
                    )}
                  />
                  <span>Étape réalisée</span>
                </label>
                  <p>
                    Explore les formations correspondant au métier :
                    {` ${metierSelectionne.etudes}`}
                  </p>
                  <p className="iq-career-roadmap-country">
                    <strong>Dans la destination choisie :</strong>{" "}
                    {PARCOURS_PAYS[
                      paysEtudes === "International" ? "Autre pays" : paysEtudes
                    ].academique}
                  </p>
                </article>

                <article className="iq-career-roadmap-step">
                  <span className="iq-career-roadmap-number">03</span>
                  <h4>Développer son expertise</h4>
                <label className="iq-career-roadmap-check">
                  <input
                    type="checkbox"
                    checked={Boolean(progressionMetiers[metierSelectionne.id]?.[2])}
                    onChange={(event) => mettreAJourEtape(
                      metierSelectionne.id, 2, event.target.checked
                    )}
                  />
                  <span>Étape réalisée</span>
                </label>
                  <p>
                    Construis progressivement les compétences utiles et
                    découvre les possibilités de spécialisation.
                  </p>
                  <div className="iq-career-advice-tags">
                    {(CONSEILS_METIER[metierSelectionne.id]?.competences || []).map((competence) => (
                      <span key={competence}>{competence}</span>
                    ))}
                  </div>
                  <p className="iq-career-roadmap-country">
                    {PARCOURS_PAYS[
                      paysEtudes === "International" ? "Autre pays" : paysEtudes
                    ].specialisation}
                  </p>
                </article>
              </div>
            </section>

<section className="iq-career-international-path">
              <h3>Parcours d’études internationaux</h3>
              <label htmlFor="iq-career-country-select">
                Choisir un pays ou une destination
              </label>
              <select
                id="iq-career-country-select"
                className="iq-career-country-select"
                value={paysEtudes}
                onChange={(event) => setPaysEtudes(event.target.value)}
              >
                <option>International</option>
                <option>Guinée</option>
                <option>France</option>
                <option>Canada</option>
                <option>États-Unis</option>
                <option>Royaume-Uni</option>
                <option>Allemagne</option>
                <option>Maroc</option>
                <option>Sénégal</option>
                <option>Autre pays</option>
              </select>

              <div className="iq-career-pathway-list">
                <article>
                  <strong>Voie universitaire</strong>
                  <p>
                    {PARCOURS_PAYS[paysEtudes === 'International' ? 'Autre pays' : paysEtudes].academique}
                  </p>
                </article>
                <article>
                  <strong>Voie technique et professionnelle</strong>
                  <p>
                    {PARCOURS_PAYS[paysEtudes === 'International' ? 'Autre pays' : paysEtudes].technique}
                  </p>
                </article>
                <article>
                  <strong>Spécialisation et évolution</strong>
                  <p>
                    {PARCOURS_PAYS[paysEtudes === 'International' ? 'Autre pays' : paysEtudes].specialisation}
                  </p>
                </article>
              </div>

              <p className="iq-career-country-advice">
                {CONSEILS_PAR_DOMAINE[metierSelectionne.domaine] ||
                  'Compare les programmes, les conditions d’admission et la reconnaissance des diplômes dans le pays choisi.'}
              </p>
            </section>


            <p className="iq-career-disclaimer">
              Les parcours et conditions d’accès varient selon les établissements
              et les pays. Renseigne-toi auprès des établissements de formation
              avant de prendre une décision.
            </p>
          </section>
        </div>
      )}
    </section>
  )
}
