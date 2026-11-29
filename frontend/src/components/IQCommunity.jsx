import { useMemo, useState } from 'react'
import './IQCommunity.css'

const KEY = 'iq-community-posts-v1'
const categories = ['Toutes', 'Mathématiques', 'Sciences', 'Informatique', 'Orientation', 'Méthode de travail']
const samples = [
  {id:'welcome-iq',author:'IQ Éducation',initials:'IQ',category:'Méthode de travail',title:'Bienvenue dans IQ Community',content:'Un espace consacré aux échanges éducatifs. Partage une question, une méthode ou une découverte utile.',date:new Date().toISOString(),likes:[],comments:[]},
  {id:'tip-iq',author:'Conseil pédagogique',initials:'CP',category:'Méthode de travail',title:'Une méthode simple pour réviser',content:'Après le cours, note les notions essentielles, refais un exercice sans regarder la correction, puis explique la méthode avec tes propres mots.',date:new Date(Date.now()-3600000).toISOString(),likes:[],comments:[]}
]
function loadPosts(){try{const value=JSON.parse(localStorage.getItem(KEY));return Array.isArray(value)?value:samples}catch{return samples}}
function dateLabel(value){const d=new Date(value);return Number.isNaN(d.getTime())?'Récemment':new Intl.DateTimeFormat('fr-FR',{dateStyle:'medium',timeStyle:'short'}).format(d)}

export default function IQCommunity(){
 const [posts,setPosts]=useState(loadPosts),[filter,setFilter]=useState('Toutes'),[search,setSearch]=useState('')
 const [title,setTitle]=useState(''),[message,setMessage]=useState(''),[topic,setTopic]=useState('Sciences'),[drafts,setDrafts]=useState({})
 const save=(next)=>{setPosts(next);try{localStorage.setItem(KEY,JSON.stringify(next))}catch{}}
 const visible=useMemo(()=>posts.filter(p=>(filter==='Toutes'||p.category===filter)&&(`${p.title} ${p.content} ${p.author} ${p.category}`.toLocaleLowerCase('fr').includes(search.trim().toLocaleLowerCase('fr')))),[posts,filter,search])
 function publish(e){e.preventDefault();if(!title.trim()||!message.trim())return;save([{id:Date.now().toString(),author:'Membre IQ',initials:'MI',category:topic,title:title.trim(),content:message.trim(),date:new Date().toISOString(),likes:[],comments:[]},...posts]);setTitle('');setMessage('')}
 function like(id){save(posts.map(p=>p.id!==id?p:{...p,likes:p.likes.includes('local')?p.likes.filter(x=>x!=='local'):[...p.likes,'local']}))}
 function comment(e,id){e.preventDefault();const text=(drafts[id]||'').trim();if(!text)return;save(posts.map(p=>p.id!==id?p:{...p,comments:[...p.comments,{id:Date.now().toString(),author:'Membre IQ',text,date:new Date().toISOString()}]}));setDrafts(d=>({...d,[id]:''}))}
 return <main className="iq-community">
  <header className="iq-community-hero"><div><span className="iq-community-eyebrow">IQ ÉDUCATION · ESPACE COLLABORATIF</span><h1>IQ Community</h1><p>Apprendre ensemble, partager des idées et progresser.</p></div><div className="iq-community-count"><strong>{posts.length}</strong><span>publication{posts.length>1?'s':''}</span></div></header>
  <div className="iq-community-layout">
   <aside className="iq-community-compose"><h2>Nouvelle publication</h2><p>Pose une question ou partage une ressource éducative.</p>
    <form onSubmit={publish}><label htmlFor="iqc-title">Titre</label><input id="iqc-title" value={title} onChange={e=>setTitle(e.target.value)} maxLength={120} placeholder="Ex. Comprendre les équations" required/>
     <label htmlFor="iqc-topic">Thème</label><select id="iqc-topic" value={topic} onChange={e=>setTopic(e.target.value)}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select>
     <label htmlFor="iqc-message">Message</label><textarea id="iqc-message" value={message} onChange={e=>setMessage(e.target.value)} rows={5} maxLength={3000} placeholder="Écris un message clair et respectueux…" required/>
     <div className="iq-community-form-footer"><span>{message.length}/3000</span><button disabled={!title.trim()||!message.trim()}>Publier</button></div></form>
    <div className="iq-community-note">Démo locale : les publications sont enregistrées sur cet appareil uniquement.</div>
   </aside>
   <section className="iq-community-feed"><div className="iq-community-feed-tools"><div><h2>Fil communautaire</h2><p>Questions, idées et conseils.</p></div><input aria-label="Rechercher" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher…"/></div>
    <div className="iq-community-filters">{categories.map(c=><button key={c} className={filter===c?'active':''} onClick={()=>setFilter(c)} type="button">{c}</button>)}</div>
    {!visible.length?<div className="iq-community-empty"><span>🔎</span><h3>Aucune publication trouvée</h3><p>Modifie la recherche ou le thème.</p></div>:visible.map(p=><article className="iq-community-post" key={p.id}>
     <div className="iq-community-post-head"><div className="iq-community-avatar">{p.initials||'IQ'}</div><div className="iq-community-author"><strong>{p.author}</strong><span>{dateLabel(p.date)}</span></div><span className="iq-community-tag">{p.category}</span></div>
     <h3>{p.title}</h3><p className="iq-community-post-content">{p.content}</p>
     <div className="iq-community-post-actions"><button type="button" aria-pressed={p.likes.includes('local')} onClick={()=>like(p.id)}>{p.likes.includes('local')?'❤️ Aimé':'♡ J’aime'} · {p.likes.length}</button><span>💬 {p.comments.length} commentaire(s)</span></div>
     {p.comments.length>0&&<div className="iq-community-comments">{p.comments.map(c=><div className="iq-community-comment" key={c.id}><strong>{c.author}</strong><p>{c.text}</p><time>{dateLabel(c.date)}</time></div>)}</div>}
     <form className="iq-community-comment-form" onSubmit={e=>comment(e,p.id)}><input aria-label="Commentaire" value={drafts[p.id]||''} onChange={e=>setDrafts(d=>({...d,[p.id]:e.target.value}))} placeholder="Écrire un commentaire…" maxLength={1000}/><button disabled={!(drafts[p.id]||'').trim()}>Envoyer</button></form>
    </article>)}
   </section>
  </div>
 </main>
}
