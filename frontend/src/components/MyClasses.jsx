import { useState } from "react";
import "./MyClasses.css";

const KEY = "iq-my-classes-v1";

const DEMO = [
  {
    id: "demo-11s",
    name: "Première scientifique",
    code: "IQ-11S-26",
    level: "11e année",
    subject: "Sciences",
    teacher: "Équipe pédagogique",
    description: "Espace de cours pour les matières scientifiques et les révisions.",
    icon: "🔬",
    members: 24,
    activities: ["Réviser les fonctions", "Fiche sur les réactions chimiques"]
  },
  {
    id: "demo-math",
    name: "Mathématiques — révision",
    code: "IQ-MATH-26",
    level: "Lycée",
    subject: "Mathématiques",
    teacher: "IQ Éducation",
    description: "Exercices et entraînement aux notions du programme.",
    icon: "📐",
    members: 18,
    activities: ["Exercices de dérivation"]
  },
  {
    id: "demo-info",
    name: "Initiation informatique",
    code: "IQ-INFO-26",
    level: "Débutant",
    subject: "Informatique",
    teacher: "IQ Academy",
    description: "Découverte des outils numériques et de la programmation.",
    icon: "💻",
    members: 15,
    activities: ["Découvrir HTML et CSS"]
  }
];

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || { joined: [] };
  } catch {
    return { joined: [] };
  }
}

export default function MyClasses() {
  const [state, setState] = useState(load);
  const [search, setSearch] = useState("");
  const [code, setCode] = useState("");
  const [joinOpen, setJoinOpen] = useState(false);
  const [detail, setDetail] = useState(null);

  const filtered = DEMO.filter(item =>
    `${item.name} ${item.subject} ${item.level}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  const joined = filtered.filter(item => state.joined.includes(item.id));
  const available = filtered.filter(item => !state.joined.includes(item.id));

  function save(next) {
    setState(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }

  function join(e) {
    e.preventDefault();

    const found = DEMO.find(
      item => item.code === code.trim().toUpperCase()
    );

    if (!found) return;

    if (!state.joined.includes(found.id)) {
      save({ ...state, joined: [...state.joined, found.id] });
    }

    setDetail(found);
    setCode("");
    setJoinOpen(false);
  }

  function leave(id) {
    save({
      ...state,
      joined: state.joined.filter(itemId => itemId !== id)
    });
    setDetail(null);
  }

  function enterClass(item) {
    setDetail(item);
  }

  function Card({ item, registered }) {
    return (
      <article className="iq-myclasses-card">
        <div className="iq-myclasses-top">
          <span>{item.icon}</span>
          <small>{registered ? "Ma classe" : item.level}</small>
        </div>

        <label>{item.subject}</label>
        <h3>{item.name}</h3>
        <p>{item.description}</p>

        <div className="iq-myclasses-meta">
          👥 {item.members} apprenants · 📝 {item.activities.length} activité(s)
        </div>

        <button
          type="button"
          className="iq-myclasses-link"
          onClick={() => enterClass(item)}
        >
          {registered ? "Entrer dans la classe →" : "Découvrir la classe →"}
        </button>
      </article>
    );
  }

  if (detail) {
    const registered = state.joined.includes(detail.id);

    return (
      <main className="iq-myclasses iq-myclasses-interior">
        <button
          type="button"
          className="iq-myclasses-back"
          onClick={() => setDetail(null)}
        >
          ← Retour à Mes classes
        </button>

        <header className="iq-classroom-hero">
          <div className="iq-classroom-identity">
            <span className="iq-classroom-icon">{detail.icon}</span>
            <div>
              <small>ESPACE DE CLASSE · {detail.level}</small>
              <h1>{detail.name}</h1>
              <p>{detail.subject} · {detail.teacher}</p>
            </div>
          </div>

          <span className="iq-classroom-status">
            {registered ? "Classe rejointe" : "Classe à découvrir"}
          </span>
        </header>

        {!registered && (
          <section className="iq-classroom-join-card">
            <div>
              <h2>Accéder à cette classe</h2>
              <p>Rejoignez cet espace pour le retrouver dans vos classes.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                save({
                  ...state,
                  joined: [...state.joined, detail.id]
                });
              }}
            >
              Rejoindre la classe
            </button>
          </section>
        )}

        <section className="iq-classroom-content">
          <div className="iq-classroom-main">
            <article className="iq-classroom-panel">
              <span className="iq-classroom-label">PRÉSENTATION</span>
              <h2>Bienvenue dans la classe</h2>
              <p>{detail.description}</p>

              <div className="iq-classroom-information">
                <div>
                  <span>Enseignant</span>
                  <strong>{detail.teacher}</strong>
                </div>
                <div>
                  <span>Matière</span>
                  <strong>{detail.subject}</strong>
                </div>
                <div>
                  <span>Niveau</span>
                  <strong>{detail.level}</strong>
                </div>
              </div>
            </article>

            <article className="iq-classroom-panel">
              <div className="iq-classroom-section-heading">
                <div>
                  <span className="iq-classroom-label">TRAVAIL</span>
                  <h2>Activités de la classe</h2>
                </div>
                <span className="iq-classroom-count">
                  {detail.activities.length}
                </span>
              </div>

              {detail.activities.length ? (
                detail.activities.map((activity, index) => (
                  <div className="iq-classroom-activity" key={index}>
                    <span className="iq-classroom-activity-icon">📝</span>
                    <div>
                      <strong>{activity}</strong>
                      <p>Activité pédagogique proposée</p>
                    </div>
                  </div>
                ))
              ) : (
                <p>Aucune activité publiée pour le moment.</p>
              )}
            </article>
          </div>

          <aside className="iq-classroom-sidebar">
            <article className="iq-classroom-panel">
              <span className="iq-classroom-label">INFORMATIONS</span>
              <h2>La classe</h2>
              <div className="iq-classroom-information">
                <div>
                  <span>Code de classe</span>
                  <strong>{detail.code}</strong>
                </div>
                <div>
                  <span>Apprenants</span>
                  <strong>{detail.members}</strong>
                </div>
              </div>
            </article>

            {registered && (
              <button
                type="button"
                className="iq-myclasses-leave"
                onClick={() => leave(detail.id)}
              >
                Quitter cette classe de démonstration
              </button>
            )}

            <p className="iq-myclasses-note">
              Version de démonstration locale. Les inscriptions sont conservées
              sur cet appareil. La synchronisation Supabase sera raccordée
              ultérieurement.
            </p>
          </aside>
        </section>
      </main>
    );
  }

  return (
    <main className="iq-myclasses">
      <header className="iq-myclasses-hero">
        <div>
          <small>IQ ÉDUCATION · ESPACE ÉLÈVE</small>
          <h1>Mes classes virtuelles</h1>
          <p>Retrouvez vos classes, cours et activités pédagogiques.</p>
        </div>

        <button
          type="button"
          onClick={() => setJoinOpen(value => !value)}
        >
          {joinOpen ? "Fermer" : "＋ Rejoindre une classe"}
        </button>
      </header>

      <div className="iq-myclasses-stats">
        <div>
          <b>{state.joined.length}</b>
          <span>Classes rejointes</span>
        </div>
        <div>
          <b>{state.joined.length}</b>
          <span>Espaces de travail</span>
        </div>
        <div>
          <b>{DEMO.length - state.joined.length}</b>
          <span>À découvrir</span>
        </div>
      </div>

      {joinOpen && (
        <form className="iq-myclasses-join" onSubmit={join}>
          <h2>Rejoindre une classe</h2>
          <p>Entrez le code fourni par votre établissement ou enseignant.</p>
          <div>
            <input
              required
              value={code}
              onChange={event => setCode(event.target.value)}
              placeholder="Ex. IQ-11S-26"
              aria-label="Code de classe"
            />
            <button type="submit">Rejoindre</button>
          </div>
          <small>
            Codes de démonstration : IQ-11S-26 · IQ-MATH-26 · IQ-INFO-26
          </small>
        </form>
      )}

      <label className="iq-myclasses-search">
        ⌕
        <input
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder="Rechercher une classe ou une matière…"
          aria-label="Recherche"
        />
      </label>

      <section className="iq-myclasses-section">
        <h2>Mes espaces <span>{joined.length}</span></h2>

        {joined.length ? (
          <div className="iq-myclasses-grid">
            {joined.map(item => (
              <Card key={item.id} item={item} registered />
            ))}
          </div>
        ) : (
          <div className="iq-myclasses-empty">
            🏫
            <h3>Aucune classe rejointe</h3>
            <p>Rejoignez une classe pour accéder directement à son espace.</p>
          </div>
        )}
      </section>

      <section className="iq-myclasses-section">
        <h2>Découvrir des classes <span>{available.length}</span></h2>

        {available.length ? (
          <div className="iq-myclasses-grid">
            {available.map(item => (
              <Card key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="iq-myclasses-empty">
            Aucune classe disponible pour cette recherche.
          </div>
        )}
      </section>
    </main>
  );
}
