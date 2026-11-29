import { useMemo, useState } from "react";
import "./IQMarketplace.css";

const catalogue = [
 {id:"m1",title:"Cours de mathématiques",category:"Cours",level:"Collège · Lycée",type:"Fiches",description:"Fiches de révision et exercices pour consolider les notions essentielles.",icon:"📐"},
 {id:"m2",title:"Atelier de physique",category:"Sciences",level:"Lycée",type:"Atelier",description:"Activités guidées pour comprendre les phénomènes physiques.",icon:"⚛️"},
 {id:"m3",title:"Anglais pratique",category:"Langues",level:"Tous niveaux",type:"Formation",description:"Parcours progressif pour enrichir le vocabulaire et pratiquer.",icon:"🌍"},
 {id:"m4",title:"Développement web",category:"Informatique",level:"Débutant",type:"Formation",description:"Découvrir HTML, CSS et JavaScript avec de petits projets.",icon:"💻"},
 {id:"m5",title:"Guide d’orientation",category:"Orientation",level:"Lycée",type:"Guide",description:"Explorer les métiers, compétences et parcours de formation.",icon:"🧭"},
 {id:"m6",title:"Méthodes de révision",category:"Outils",level:"Tous niveaux",type:"Outil",description:"Organiser ses révisions et suivre ses objectifs.",icon:"🗂️"}
];
const cats=["Toutes","Cours","Sciences","Langues","Informatique","Orientation","Outils","Mes ressources"];
const key="iq-marketplace-v1";
function load(){try{return JSON.parse(localStorage.getItem(key))||{favorites:[],custom:[]}}catch{return{favorites:[],custom:[]}}}

export default function IQMarketplace(){
 const [data,setData]=useState(load),[search,setSearch]=useState(""),[cat,setCat]=useState("Toutes"),[detail,setDetail]=useState(null),[formOpen,setFormOpen]=useState(false);
 const [form,setForm]=useState({title:"",category:"Cours",level:"",description:""});
 const all=[...data.custom,...catalogue];
 const visible=useMemo(()=>all.filter(x=>(cat==="Toutes"||(cat==="Mes ressources"?data.custom.some(y=>y.id===x.id):x.category===cat))&&(`${x.title} ${x.description} ${x.category} ${x.level}`).toLowerCase().includes(search.trim().toLowerCase())),[all,cat,search,data.custom]);
 function save(next){setData(next);try{localStorage.setItem(key,JSON.stringify(next))}catch{}}
 function favorite(id){save({...data,favorites:data.favorites.includes(id)?data.favorites.filter(x=>x!==id):[...data.favorites,id]})}
 function add(e){e.preventDefault();if(!form.title.trim()||!form.description.trim())return;save({...data,custom:[{...form,id:"user-"+Date.now(),type:"Ressource personnelle",icon:"📘",title:form.title.trim(),description:form.description.trim(),level:form.level.trim()||"À préciser"},...data.custom]});setForm({title:"",category:"Cours",level:"",description:""});setCat("Mes ressources");setFormOpen(false)}
 return <main className="iq-market">
  <header className="iq-market-hero"><div><small>IQ ÉDUCATION · CATALOGUE</small><h1>IQ Marketplace</h1><p>Découvrez et organisez vos ressources éducatives.</p></div><button onClick={()=>setFormOpen(!formOpen)}>{formOpen?"Fermer":"＋ Ajouter une ressource"}</button></header>
  <div className="iq-market-stats"><div><b>{all.length}</b><span>Ressources</span></div><div><b>{data.favorites.length}</b><span>Favoris</span></div><div><b>{data.custom.length}</b><span>Mes ressources</span></div></div>
  {formOpen&&<form className="iq-market-form" onSubmit={add}><h2>Ajouter une ressource personnelle</h2><p>Cette version enregistre une description, pas un fichier.</p>
   <label>Titre<input required maxLength="100" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
   <div className="iq-market-fields"><label>Catégorie<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{cats.slice(1,-1).map(x=><option key={x}>{x}</option>)}</select></label><label>Niveau<input value={form.level} maxLength="60" onChange={e=>setForm({...form,level:e.target.value})}/></label></div>
   <label>Description<textarea required rows="4" maxLength="800" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><button type="submit">Enregistrer</button></form>}
  <label className="iq-market-search">⌕ <input aria-label="Rechercher" placeholder="Rechercher une ressource…" value={search} onChange={e=>setSearch(e.target.value)}/></label>
  <nav className="iq-market-cats">{cats.map(x=><button key={x} className={cat===x?"active":""} onClick={()=>setCat(x)}>{x}</button>)}</nav>
  <h2 className="iq-market-heading">{cat==="Toutes"?"À découvrir":cat}<span>{visible.length} résultat(s)</span></h2>
  {visible.length?<section className="iq-market-grid">{visible.map(x=><article className="iq-market-card" key={x.id}><div className="iq-market-cardhead"><span>{x.icon||"📚"}</span><button aria-label="Favori" className={data.favorites.includes(x.id)?"fav":""} onClick={()=>favorite(x.id)}>{data.favorites.includes(x.id)?"★":"☆"}</button></div><small>{x.category}</small><h3>{x.title}</h3><p>{x.description}</p><div className="iq-market-meta"><span>{x.level}</span><span>{x.type}</span></div><button className="iq-market-open" onClick={()=>setDetail(x)}>Consulter la fiche →</button></article>)}</section>:<div className="iq-market-empty">🔎<h3>Aucune ressource trouvée</h3><p>Modifiez votre recherche ou la catégorie.</p></div>}
  {detail&&<div className="iq-market-overlay" onClick={()=>setDetail(null)}><section className="iq-market-detail" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}><button className="iq-market-x" onClick={()=>setDetail(null)}>×</button><span className="iq-market-largeicon">{detail.icon}</span><small>{detail.category}</small><h2>{detail.title}</h2><p>{detail.description}</p><dl><dt>Niveau</dt><dd>{detail.level}</dd><dt>Type</dt><dd>{detail.type}</dd></dl><p className="iq-market-note">Catalogue de démonstration : aucun achat, paiement ou téléchargement externe n’est activé.</p><button onClick={()=>favorite(detail.id)}>{data.favorites.includes(detail.id)?"Retirer des favoris":"Ajouter aux favoris"}</button></section></div>}
 </main>
}
