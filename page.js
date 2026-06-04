'use client'
import { useState } from 'react'
import { supabase } from '../lib/supabase'

const categories = [
  { key: 'Weed', amount: '25 g' },
  { key: 'Hash', amount: '15 g' },
  { key: 'Rosin', amount: '12 g' }
]

export default function Home() {
  const [form, setForm] = useState({ full_name:'', email:'', phone:'', participant_type:'Privatperson', club_name:'', strain:'', breeder:'', categories:[], age:false, terms:false })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const update = (e) => { const {name, value, type, checked} = e.target; setForm({...form, [name]: type==='checkbox' ? checked : value}) }
  const toggleCategory = (cat) => setForm(f => ({...f, categories: f.categories.includes(cat) ? f.categories.filter(c=>c!==cat) : [...f.categories, cat]}))

  async function submit(e){
    e.preventDefault(); setMessage('')
    if(!form.age || !form.terms) return setMessage('Bitte bestätige Mindestalter und Teilnahmebedingungen.')
    if(form.categories.length < 1) return setMessage('Bitte mindestens eine Kategorie auswählen.')
    if(form.categories.length > 3) return setMessage('Maximal drei Kategorien möglich.')
    setLoading(true)
    const { count, error: countError } = await supabase.from('participants').select('*', { count:'exact', head:true })
    if(countError){ setLoading(false); return setMessage('Datenbankfehler. Bitte später erneut versuchen.') }
    if(count >= 30){ setLoading(false); return setMessage('Die maximale Teilnehmerzahl von 30 ist erreicht.') }
    const rows = form.categories.map((category, i) => ({
      participant_id: `SGCC26-${String((count || 0) + i + 1).padStart(3,'0')}`,
      full_name: form.full_name, email: form.email, phone: form.phone,
      participant_type: form.participant_type, club_name: form.participant_type === 'Cannabis Social Club' ? form.club_name : null,
      strain: form.strain, breeder: form.breeder, category, status: 'Angemeldet'
    }))
    const { error } = await supabase.from('participants').insert(rows)
    setLoading(false)
    if(error) return setMessage('Anmeldung konnte nicht gespeichert werden: ' + error.message)
    setMessage('Danke! Deine Anmeldung wurde gespeichert. Infos zur Probenabgabe kommen per E-Mail.')
    setForm({ full_name:'', email:'', phone:'', participant_type:'Privatperson', club_name:'', strain:'', breeder:'', categories:[], age:false, terms:false })
  }

  return <main>
    <nav><img src="/logo.png"/><div><a href="#event">Event</a><a href="#anmeldung">Anmeldung</a><a href="#infos">Infos</a></div></nav>
    <section className="hero">
      <div className="logoWrap"><img src="/logo.png"/></div>
      <div className="heroText"><p className="eyebrow">Smokey Eyez Events präsentiert</p><h1>South German<br/>Cannabis Cup 2026</h1><div className="facts"><span>29.08.2026</span><span>Baden-Württemberg</span><span>21+</span></div><p>Teilnehmer-Registrierung für Privatpersonen und Cannabis Social Clubs. Maximal 30 Teilnehmer. Probenabgabe-Infos folgen per E-Mail.</p><a className="btn" href="#anmeldung">Jetzt anmelden</a></div>
    </section>
    <section className="cards" id="event"><div><b>21+ Event</b><p>Mindestalter 21 Jahre.</p></div><div><b>Max. 30 Teilnehmer</b><p>Begrenzte Teilnehmerplätze.</p></div><div><b>Fair & transparent</b><p>1., 2. und 3. Platz je Kategorie.</p></div></section>
    <section className="split" id="infos"><div className="panel"><h2>Kategorien</h2><div className="cats">{categories.map(c=><div key={c.key}><h3>{c.key}</h3><p>{c.amount}</p></div>)}</div></div><div className="panel"><h2>Platzierungen</h2><p>🥇 1. Platz je Kategorie</p><p>🥈 2. Platz je Kategorie</p><p>🥉 3. Platz je Kategorie</p></div></section>
    <section className="formPanel" id="anmeldung"><h2>Teilnehmer anmelden</h2><form onSubmit={submit}>
      <input name="full_name" value={form.full_name} onChange={update} placeholder="Vor- und Nachname" required />
      <input name="email" value={form.email} onChange={update} placeholder="E-Mail" type="email" required />
      <input name="phone" value={form.phone} onChange={update} placeholder="Telefonnummer" required />
      <select name="participant_type" value={form.participant_type} onChange={update}><option>Privatperson</option><option>Cannabis Social Club</option></select>
      {form.participant_type === 'Cannabis Social Club' && <input name="club_name" value={form.club_name} onChange={update} placeholder="Name des Cannabis Social Clubs" required />}
      <input name="strain" value={form.strain} onChange={update} placeholder="Sorte / Strain" required />
      <input name="breeder" value={form.breeder} onChange={update} placeholder="Breeder" required />
      <div className="checks">{categories.map(c=><label key={c.key}><input type="checkbox" checked={form.categories.includes(c.key)} onChange={()=>toggleCategory(c.key)} /> {c.key} ({c.amount})</label>)}</div>
      <label><input name="age" checked={form.age} onChange={update} type="checkbox"/> Ich bin mindestens 21 Jahre alt.</label>
      <label><input name="terms" checked={form.terms} onChange={update} type="checkbox"/> Ich akzeptiere Teilnahmebedingungen und Datenschutz.</label>
      <button disabled={loading}>{loading ? 'Speichere...' : 'Anmeldung absenden'}</button>
      {message && <p className="msg">{message}</p>}
    </form></section>
    <footer>© 2026 Smokey Eyez Events · smokeyeyezevents.shop · Impressum/Datenschutz bitte vor Livegang ergänzen</footer>
  </main>
}
