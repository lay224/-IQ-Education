import { useMemo, useState } from 'react'
import './IQLibrary.css'

const STORAGE_KEY = 'iq-library-v1'
const subjects = ['Toutes', 'Mathématiques', 'Physique', 'Chimie', 'Biologie', 'Informatique', 'Français']
const levels = ['Tous', 'Collège', 'Lycée', 'Université']
const resources = [
 {id:'math-equations',title:'Équations du premier degré',subject:'Mathématiques',level:'Lycée',type:'Fiche de cours',description:'Méthode de résolution, étapes de calcul et exemples guidés.',format:'Fiche pédagogique',icon:'∑'},
 {id:'physics-motion',title:'Mouvement et vitesse',subject:'Physique',level:'Lycée',type:'Résumé',description:'Notions de mouvement, vitesse moyenne et unités essentielles.',format:'Résumé de cours',icon:'⚛'},
 {id:'chem-atoms',title:'Structure de l’atome',subject:'Chimie',level:'Lycée',type:'Fiche de cours',description:'Noyau, électrons, numéro atomique et représentation simplifiée.',format:'Fiche pédagogique',icon:'⚗'},
 {id:'bio-cell',title:'La cellule et ses organites',subject:'Biologie',level:'Lycée',type:'Résumé',description:'Présentation des principales structures cellulaires et de leurs rôles.',format:'Résumé de cours',icon:'🔬'},
 {id:'web-basics',title:'Les bases du Web',subject:'Informatique',level:'Lycée',type:'Guide',description:'HTML, CSS et JavaScript : rôle de chaque technologie.',format:'Guide pratique',icon:'</>'},
 {id:'french-text',title:'Méthode d’analyse de texte',subject:'Français',level:'Lycée',type:'Méthode',description:'Repérer le thème, les idées principales et organiser une réponse.',format:'Méthode',icon:'✍'}
]
function readState(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||{favorites:[],custom:[]}}catch{return {favorites:[],custom:[]}}}

export default function IQLibrary(){
 const [state,setState]=useState(readState)
 const [subject,setSubject]=useState('Toutes'),[level,setLevel]=useState('Tous')
 const [query,setQuery]=useState(''),[kind,setKind]=useState('Toutes'),[favoritesOnly,setFavoritesOnly]=useState(false)
 const [selected,setSelected]=useState(null)
 const all=[...state.custom,...resources]
 const save=(next)=>{setState(next);try{localStorage.setItem(STORAGE_KEY,JSON.stringify(next))}catch{}}
 const visible=useMemo(()=>all.filter(r=>{
  const text=`${r.title} ${r.subject} ${r.level} ${r.type} ${r.description}`.toLocaleLowerCase('fr')
  return (subject==='Toutes'||r.subject===subject)&&(level==='Tous'||r.level===level)&&(kind==='Toutes'||r.type===kind)&&(!favoritesOnly||state.favorites.includes(r.id))&&text.includes(query.trim().toLocaleLowerCase('fr'))
 }),[all,subject,level,kind,favoritesOnly,state.favorites,query])
 function toggleFavorite(id){save({...state,favorites:state.favorites.includes(id)?state.favorites.filter(x=>x!==id):[...state.favorites,id]})}
 function addResource(event){event.preventDefault();const data=new FormData(event.currentTarget);const title=String(data.get('title')||'').trim();const description=String(data.get('description')||'').trim();if(!title||!description)return;const item={id:`custom-${Date.now()}`,title,description,subject:String(data.get('subject')),level:String(data.get('level')),type:'Ressource personnelle',format:'Entrée personnelle',icon:'📄'};save({...state,custom:[item,...state.custom]});event.currentTarget.reset()}
 return <main className="iq-library">
  <header className="iq-library-hero"><div><span className="iq-library-eyebrow">IQ ÉDUCATION · RESSOURCES</span><h1>IQ Library</h1><p>Retrouve les supports utiles à tes apprentissages.</p></div><div className="iq-library-stat"><strong>{all.length}</strong><span>ressources</span></div></header>
  <section className="iq-library-toolbar"><input aria-label="Rechercher une ressource" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher un cours, une matière…"/>
   <select aria-label="Matière" value={subject} onChange={e=>setSubject(e.target.value)}>{subjects.map(x=><option key={x}>{x}</option>)}</select>
   <select aria-label="Niveau" value={level} onChange={e=>setLevel(e.target.value)}>{levels.map(x=><option key={x}>{x}</option>)}</select>
   <select aria-label="Type de ressource" value={kind} onChange={e=>setKind(e.target.value)}>{['Toutes','Fiche de cours','Résumé','Guide','Méthode'].map(x=><option key={x}>{x}</option>)}</select>
   <button type="button" className={favoritesOnly?'active':''} onClick={()=>setFavoritesOnly(v=>!v)}>★ Favoris {favoritesOnly?'activés':''}</button>
  </section>
  <div className="iq-library-result-count">{visible.length} résultat{visible.length>1?'s':''}</div>
  {visible.length===0?<div className="iq-library-empty"><h2>Aucune ressource</h2><p>Essaie d’autres filtres ou mots-clés.</p></div>:<section className="iq-library-grid">{visible.map(item=><article className="iq-library-card" key={item.id}>
   <div className="iq-library-card-top"><span className="iq-library-resource-icon">{item.icon}</span><button type="button" className={`iq-library-fav ${state.favorites.includes(item.id)?'selected':''}`} aria-label="Ajouter aux favoris" aria-pressed={state.favorites.includes(item.id)} onClick={()=>toggleFavorite(item.id)}>{state.favorites.includes(item.id)?'★':'☆'}</button></div>
   <span className="iq-library-subject">{item.subject} · {item.level}</span><h2>{item.title}</h2><p>{item.description}</p><div className="iq-library-card-footer"><span>{item.type}</span><button type="button" onClick={()=>setSelected(item)}>Consulter</button></div>
  </article>)}</section>}
  <section className="iq-library-add"><div><h2>Ajouter une ressource à ma liste</h2><p>Ajoute un titre et une description pour organiser tes propres supports sur cet appareil.</p></div>
   <form onSubmit={addResource}><input name="title" maxLength="120" placeholder="Titre de la ressource" required/><textarea name="description" maxLength="1000" rows="3" placeholder="Description ou contenu à retenir" required/>
    <div className="iq-library-add-selects"><select name="subject" defaultValue="Mathématiques">{subjects.slice(1).map(x=><option key={x}>{x}</option>)}</select><select name="level" defaultValue="Lycée">{levels.slice(1).map(x=><option key={x}>{x}</option>)}</select><button>Ajouter à ma liste</button></div>
   </form><small>Cette version ne téléverse pas de fichier et ne partage pas encore les ressources avec d’autres comptes.</small>
  </section>
  {selected&&<div className="iq-library-modal-backdrop" role="presentation" onClick={()=>setSelected(null)}><section className="iq-library-modal" role="dialog" aria-modal="true" aria-labelledby="iq-library-modal-title" onClick={e=>e.stopPropagation()}><button className="iq-library-modal-close" type="button" onClick={()=>setSelected(null)}>Fermer ✕</button><span className="iq-library-subject">{selected.subject} · {selected.level}</span><h2 id="iq-library-modal-title">{selected.title}</h2><p>{selected.description}</p><div className="iq-library-modal-info"><strong>Type :</strong> {selected.type}<br/><strong>Format :</strong> {selected.format}</div><p className="iq-library-modal-note">Le contenu détaillé ou le fichier associé pourra être ajouté dans une prochaine étape.</p></section></div>}
 </main>
}
