import './App.css'

function App() {
  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="#">
          <span className="brand-icon">IQ</span>
          <span>IQ Éducation</span>
        </a>

        <nav>
          <a href="#accueil">Accueil</a>
          <a href="#classes">Classes virtuelles</a>
          <a href="#apropos">À propos</a>
        </nav>

        <div className="nav-actions">
          <a className="login" href="#connexion">Connexion</a>
          <a className="signup" href="#connexion">Créer un compte</a>
        </div>
      </header>

      <main>
        <section className="hero" id="accueil">
          <div className="hero-content">
            <span className="eyebrow">LA CONNAISSANCE À PORTÉE DE TOUS</span>
            <h1>Apprendre ensemble.<br />
              <span>Réussir ensemble.</span>
            </h1>
            <p>
              Rejoins une communauté d'apprenants, partage tes connaissances
              et participe à des classes virtuelles avec d'autres étudiants.
            </p>

            <div className="hero-actions">
              <a href="#connexion" className="primary-button">
                Commencer gratuitement →
              </a>
              <a href="#classes" className="secondary-button">
                Découvrir la plateforme
              </a>
            </div>

            <div className="hero-note">
              Une plateforme pour apprendre, expliquer et progresser ensemble.
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-card">
              <div className="visual-top">
                <span className="live-dot"></span>
                CLASSE VIRTUELLE
                <span className="participants">● ● ● +12</span>
              </div>
              <div className="board">
                <span className="math-label">MATHÉMATIQUES</span>
                <div className="equation">a² + b² = c²</div>
                <p>Apprendre en expliquant.</p>
              </div>
              <div className="student-row">
                <span className="avatar">A</span>
                <div><strong>Groupe d'étude</strong><small>Apprentissage collaboratif</small></div>
                <span className="online">En ligne</span>
              </div>
            </div>
            <div className="floating-note">💡 Comprendre ensemble</div>
          </div>
        </section>

        <section className="features" id="classes">
          <div className="section-heading">
            <span className="eyebrow">APPRENDRE AUTREMENT</span>
            <h2>Tout pour progresser ensemble</h2>
            <p>Les outils essentiels pour partager et construire le savoir.</p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <span className="feature-icon">🎥</span>
              <h3>Classes virtuelles</h3>
              <p>Retrouve tes camarades pour apprendre et expliquer les leçons à distance.</p>
            </article>
            <article className="feature-card">
              <span className="feature-icon">✏️</span>
              <h3>Tableau collaboratif</h3>
              <p>Écris, dessine et partage tes explications sur un tableau commun.</p>
            </article>
            <article className="feature-card">
              <span className="feature-icon">💬</span>
              <h3>Échanges entre élèves</h3>
              <p>Pose tes questions, discute et progresse avec ta communauté.</p>
            </article>
          </div>
        </section>

        <section className="join-section" id="connexion">
          <span className="eyebrow">TON APPRENTISSAGE COMMENCE ICI</span>
          <h2>Le savoir grandit quand on le partage.</h2>
          <p>IQ Éducation : apprendre ensemble, expliquer et réussir.</p>
          <a href="mailto:contact@iqeducation.example" className="primary-button">
            Découvrir IQ Éducation →
          </a>
          <small>Les inscriptions seront disponibles dans une prochaine version.</small>
        </section>
      </main>

      <footer id="apropos">
        <a className="brand" href="#">
          <span className="brand-icon">IQ</span>
          <span>IQ Éducation</span>
        </a>
        <p>© 2026 IQ Éducation. Apprendre ensemble.</p>
      </footer>
    </div>
  )
}

export default App
