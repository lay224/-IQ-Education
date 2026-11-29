import React, { useMemo, useState } from 'react';
import './IQPay.css';

const initialOperations = [
  { id: 1, title: 'Paiement des frais scolaires', detail: 'Préparer le règlement des frais de scolarité', amount: 'À définir', status: 'À configurer', icon: '🎓' },
  { id: 2, title: 'Cours et formations', detail: 'Accéder aux futurs paiements de formations', amount: 'À définir', status: 'À configurer', icon: '📚' },
  { id: 3, title: 'Services éducatifs', detail: 'Services et ressources proposés sur IQ Éducation', amount: 'À définir', status: 'À configurer', icon: '🧾' },
];

export default function IQPay() {
  const [filter, setFilter] = useState('Tout');
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('iq-pay-demo-history-v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [selected, setSelected] = useState(null);

  const items = useMemo(() => filter === 'Tout'
    ? initialOperations
    : initialOperations.filter(item => item.title.toLowerCase().includes(filter.toLowerCase())),
  [filter]);

  function prepareDemo(item) {
    const record = {
      id: Date.now(),
      title: item.title,
      date: new Date().toLocaleString('fr-FR'),
      status: 'Préparation uniquement — aucun paiement effectué',
    };
    const next = [record, ...history].slice(0, 20);
    setHistory(next);
    try {
      localStorage.setItem('iq-pay-demo-history-v1', JSON.stringify(next));
    } catch {}
    setSelected(record);
  }

  return (
    <main className="iq-pay">
      <header className="iq-pay-header">
        <div>
          <span className="iq-pay-eyebrow">IQ ÉDUCATION · FINANCES</span>
          <h1>IQ Pay</h1>
          <p>Préparez et suivez vos opérations éducatives depuis un espace unique.</p>
        </div>
        <div className="iq-pay-header-icon" aria-hidden="true">💳</div>
      </header>

      <section className="iq-pay-notice" role="status">
        <strong>Mode démonstration</strong>
        <span>Les paiements réels ne sont pas activés. Aucun argent ne sera débité et aucune transaction n’est envoyée.</span>
      </section>

      <section className="iq-pay-summary">
        <article><span>Opérations disponibles</span><strong>{initialOperations.length}</strong></article>
        <article><span>Transactions réelles</span><strong>0</strong></article>
        <article><span>Statut</span><strong className="iq-pay-status">Configuration requise</strong></article>
      </section>

      <section className="iq-pay-section">
        <div className="iq-pay-section-heading">
          <div><h2>Services de paiement</h2><p>Les options seront reliées à un fournisseur après configuration.</p></div>
          <label className="iq-pay-filter">
            <span className="sr-only">Filtrer les services</span>
            <select value={filter} onChange={event => setFilter(event.target.value)}>
              <option>Tout</option>
              <option>frais</option>
              <option>cours</option>
              <option>services</option>
            </select>
          </label>
        </div>
        <div className="iq-pay-grid">
          {items.map(item => (
            <article className="iq-pay-card" key={item.id}>
              <div className="iq-pay-card-icon" aria-hidden="true">{item.icon}</div>
              <span className="iq-pay-pill">{item.status}</span>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
              <div className="iq-pay-card-bottom">
                <strong>{item.amount}</strong>
                <button type="button" onClick={() => prepareDemo(item)}>Préparer</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {selected && (
        <section className="iq-pay-confirmation" aria-live="polite">
          <button className="iq-pay-close" type="button" onClick={() => setSelected(null)} aria-label="Fermer">×</button>
          <h2>Opération préparée</h2>
          <p>{selected.title}</p>
          <p className="iq-pay-confirmation-note">{selected.status}</p>
        </section>
      )}

      <section className="iq-pay-section iq-pay-history">
        <div><h2>Historique de démonstration</h2><p>Cette liste est enregistrée sur cet appareil uniquement.</p></div>
        {history.length === 0 ? (
          <div className="iq-pay-empty">Aucune opération préparée pour le moment.</div>
        ) : (
          <ul>
            {history.map(entry => <li key={entry.id}><div><strong>{entry.title}</strong><small>{entry.date}</small></div><span>{entry.status}</span></li>)}
          </ul>
        )}
      </section>
    </main>
  );
}
