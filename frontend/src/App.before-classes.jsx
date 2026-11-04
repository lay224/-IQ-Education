import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import './App.css'

function App() {
  const [page, setPage] = useState('home')
  const [message, setMessage] = useState('')
  const [profile, setProfile] = useState(null)

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    level: '',
  })

  async function chargerProfil(user) {
    const { data, error } = await supabase
      .from('profiles')
      .select('first_name,last_name,level')
      .eq('id', user.id)
      .single()

    if (error) {
      setMessage('Impossible de charger ton profil : ' + error.message)
      setPage('login')
      return
    }

    setProfile(data)
    setMessage('')
    setPage('dashboard')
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
                <span className="live">● CLASSE</span>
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

            <div className="dashboard-profile">
              <h2>Mon profil</h2>
              <p><strong>Prénom :</strong> {profile?.first_name || 'Non renseigné'}</p>
              <p><strong>Nom :</strong> {profile?.last_name || 'Non renseigné'}</p>
              <p><strong>Niveau :</strong> {profile?.level || 'Non renseigné'}</p>
            </div>

            <div className="dashboard-grid">
              <article className="dashboard-card">
                <h2>Mes classes</h2>
                <p>Retrouve bientôt tes classes virtuelles.</p>
              </article>
              <article className="dashboard-card">
                <h2>Mes cours</h2>
                <p>Accède bientôt aux cours et aux révisions.</p>
              </article>
              <article className="dashboard-card">
                <h2>Mon profil</h2>
                <p>Consulte tes informations d'étudiant.</p>
              </article>
            </div>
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
