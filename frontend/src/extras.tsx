import React,{useState} from "react"
import {MapPin,FileText,Calculator,LocateFixed} from "lucide-react"
import {report} from "./report"

const categories={Phone:/\b(phones?|mobile|iphone|galaxy|narzo|redmi|smartphone)\b|फोन/i,TV:/\b(tv|television|smarttv)\b|टीवी/i,Laundry:/washer|washing machine|वॉशिंग/i,Audio:/earbuds?|headphones?|earphones?|airpods/i,Laptop:/laptop|notebook|लैपटॉप/i,Fridge:/fridge|refrigerator|फ्रिज/i,Watch:/watch/i}
const aliases={samsung:/\b(galaxy|samsung)\b|सैमसंग/i,apple:/\b(iphone|apple|airpods)\b|आईफोन/i,realme:/\b(realme|narzo)\b|रियलमी/i,xiaomi:/\b(xiaomi|redmi|poco)\b/i,oneplus:/\bone\s?plus\b/i}
export function detect(q,devices){
 const norm=s=>s.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g,' ').trim()
 const has=s=>norm(s)&&(' '+norm(q)+' ').includes(' '+norm(s)+' ')
 if(!q.trim()) return null
 const exact=devices.filter(d=>!d.starter && has(d.model))
 const matches=devices.filter(d=>aliases[d.brand.toLowerCase()]?.test(q)||has(d.brand))
 const brands=new Set(matches.map(d=>d.brand.toLowerCase()))
 if(brands.size>1)return {error:"Multiple brands found. Choose a device or ask about one at a time."}
 if(exact.length===1 && (!matches.length||matches.includes(exact[0])))return exact[0]
 const kind=Object.keys(categories).find(k=>categories[k].test(q))
 if(!matches.length)return null
 const filtered=matches.filter(d=>!kind||d.kind===kind)
 if(filtered.length===1)return filtered[0]
 const broad=filtered.filter(d=>d.starter&&/phones|laptops|refrigerators|smart tvs|washing machines/i.test(d.model))
 if(kind&&broad.length===1)return broad[0]
 return {error:"Choose a matching device manually. Add a missing model in Admin."}
}
const locator={
 samsung:'https://www.samsung.com/in/support/service-center/',
 apple:'https://locate.apple.com/in/en/service',
 realme:'https://www.realme.com/in/support/services',
 xiaomi:'https://www.mi.com/in/service/repair/',
}
export function Nearby({dev}){
 const [city,C]=useState(''), [note,N]=useState(''), [list,L]=useState<any[]>([]),[coords,G]=useState(''),[busy,B]=useState(false)
 const brand=dev.brand.toLowerCase()
 const query=dev.brand+' '+(dev.kind==='Laundry'?'washing machine':dev.kind)+' authorised service centre'
 const maps=s=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s)
 function locate(){
 if(!navigator.geolocation)return N('Location unavailable. Enter your city below.')
 if(!confirm('Share approximate coordinates with OpenStreetMap Overpass to look for repairs within 10 km? Maps links open separately.'))return
 B(true);L([]);N('Locating…');G('')
 navigator.geolocation.getCurrentPosition(async p=>{
 const lat=+p.coords.latitude.toFixed(3),lon=+p.coords.longitude.toFixed(3)
 G(lat+','+lon);N('Looking for nearby repair listings…')
 try{
 const data='[out:json][timeout:10];nwr(around:10000,'+lat+','+lon+')[name][name~"repair|service cent|care cent|authori.ed service",i];out center 200;'
 const r=await fetch('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(data),{signal:AbortSignal.timeout(14500),referrerPolicy:'no-referrer'})
 if(!r.ok)throw Error()
 const rows=(await r.json()).elements.map(x=>{
 const pt=x.center||x,t=x.tags||{}
 const km=111.2*Math.hypot(pt.lat-lat,(pt.lon-lon)*Math.cos(lat*Math.PI/180))
 const text=[t.name,t.brand,t.operator].join(' ').toLowerCase()
 const match=text.includes(brand)
 const related=({Phone:/mobile|phone|cellular/,Laptop:/computer|laptop/,TV:/television|electronics|\btv\b/,Laundry:/appliance|washing/,Fridge:/fridge|refrigerat/,Audio:/audio|headphone/}[dev.kind]||/electronics/).test(text)
 return {name:t.name,match,km,related,point:pt.lat+','+pt.lon}
 }).filter(x=>x.name&&x.km<=10&&(x.match||x.related)).sort((a,b)=>Number(b.match)-Number(a.match)||a.km-b.km).slice(0,6)
 L(rows);N(rows.length?'Possible repair shops · approximate straight-line distances. Confirm brand authorization.':'No matching listings found. Try Maps below.')
 }catch{N('Nearby listings unavailable. Use Maps or the brand locator.')}
 finally{B(false)}
 },()=>{N('Location unavailable. Use a city or PIN below.');B(false)},{timeout:10000})
 }
 return <div className="panel"><h3>{dev.brand} · {dev.model}</h3>
 <div className="vtools"><button className="chip" disabled={busy} onClick={locate}><LocateFixed/>Use my location</button>
 {locator[brand]&&<a target="_blank" rel="noreferrer" href={locator[brand]}>Brand locator ↗</a>}</div>
 <p role="status">{note}</p>
 {list.map((x,i)=><a className="line" key={i} href={maps(x.point)} target="_blank" rel="noreferrer">{x.name} · {x.km.toFixed(1)} km ↗</a>)}
 {coords&&<p><a target="_blank" rel="noreferrer" href={maps(query+' near '+coords)}>Search Google Maps near my location ↗</a></p>}
 <form className="row" onSubmit={e=>{e.preventDefault();if(city.trim())window.open(maps(query+' '+city.trim()),'_blank','noopener,noreferrer')}}>
 <input required placeholder="City or PIN code" value={city} onChange={e=>C(e.target.value)}/><button className="primary">Search Maps</button></form>
 <small>Nearby data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>. Coverage varies.</small></div>
}

const rates={realme:'https://www.realme.com/in/support/kw/doc/2108053?queryId=',samsung:'https://www.samsung.com/in/support/out-of-warranty-repair-charges/',xiaomi:'https://www.mi.com/in/support/spare-part-prices/'}
export function Aftercare({dev,res,near}){
 const brand=dev.brand.toLowerCase(), real=brand==='realme'&&dev.kind==='Phone'
 const part=/crack|dent|connector|lines|broken|replacement|replace|toot|टूट/i.test(res.q+' '+res.ans.visual)
 const [open,O]=useState(false),[type,T]=useState(real?(part?'parts':'clean'):'custom')
 const [fields,F]=useState(['','',''])
 const labor=type==='clean'?'150':type==='parts'?'350':fields[0]
 const valid=[labor,...fields.slice(1)].every(x=>x===''||(/^\d{1,7}(\.\d{1,2})?$/.test(x)))
 const subtotal=[labor,...fields.slice(1)].reduce((n,s)=>n+Number(s),0)
 const title=type==='parts'?'Parts replacement':type==='clean'?'Cleaning / software':'Your quote'
 const summary=!valid?'Enter valid positive amounts':labor===''?'Enter the labour charge':(fields[1]===''&&type!=='clean'?'Excluding unpriced parts · ':'Estimated subtotal · ')+'₹'+subtotal.toLocaleString('en-IN',{maximumFractionDigits:2})
 const price=open&&valid&&labor!==''?[title+' · '+summary,'Labour ₹'+labor+' · Parts '+(fields[1]?'₹'+fields[1]:'not entered')+' · Other ₹'+(fields[2]||0),'India, out of warranty. Excludes unentered taxes and fees. Confirm with service centre.',...(type!=='custom'?[rates.realme]:[])]:[]
 return <><div className="vtools">
 <button onClick={()=>O(!open)} aria-expanded={open}><Calculator/>Repair estimate</button>
 <button onClick={near}><MapPin/>Nearby service</button>
 <button onClick={()=>report(dev,res,price)}><FileText/>Download PDF</button></div>
 {open&&<section className="cost"><h3>Repair estimate · India</h3><p>Out of warranty. Select the service to price. A symptom alone cannot confirm which part needs repair.</p>
 {real&&<select aria-label="Service type" value={type} onChange={e=>{T(e.target.value);F(['','',''])}}><option value="clean">Cleaning, adjustment or software</option><option value="parts">Repair with a part</option><option value="custom">Enter your own quote</option></select>}
 <div className="costrow">{['Labour','Parts','Other fees'].map((name,i)=><label key={name}>{name} (₹)<input inputMode="decimal" maxLength={10} readOnly={i===0&&type!=='custom'} placeholder="Enter amount" value={i===0?labor:fields[i]} onChange={e=>F(fields.map((v,j)=>i===j?e.target.value:v))}/></label>)}</div>
 <b>{summary}</b><p>Unentered taxes and fees excluded. Verify rates before booking. Keep this open to include the estimate in your PDF.</p>
 {rates[brand]&&<a target="_blank" rel="noreferrer" href={rates[brand]}>Check {dev.brand} India rates ↗</a>}</section>}</>
}
