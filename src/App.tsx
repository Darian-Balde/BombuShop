import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, LockKeyhole, MessageCircle, Search, X } from 'lucide-react'
import FeaturedCarousel from './components/FeaturedCarousel'
import PerfumeCard from './components/PerfumeCard'
import PerfumeArtwork from './components/PerfumeArtwork'
import { perfumes, tones, type Perfume } from './data/perfumes'
import AdminPanel, { type Promotion } from './components/AdminPanel'

type Availability = 'Todos' | 'Disponibles' | 'Próximos ingresos'
const whatsappNumber = '5493885812591'
const whatsappLink = (perfumeName: string) => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hola! Estoy interesado en ${perfumeName}`)}`

function App() {
  const [adminMode, setAdminMode] = useState(() => window.location.pathname === '/admin')
  const [catalog, setCatalog] = useState<Perfume[]>(() => {
    try { const saved = localStorage.getItem('bombushop-demo-catalog'); return saved ? JSON.parse(saved) as Perfume[] : perfumes } catch { return perfumes }
  })
  const [promotion, setPromotion] = useState<Promotion | null>(() => {
    try { const saved = localStorage.getItem('bombushop-demo-promotion'); return saved ? JSON.parse(saved) as Promotion : null } catch { return null }
  })
  const [tone, setTone] = useState('Todos')
  const [availability, setAvailability] = useState<Availability>('Todos')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Perfume | null>(null)

  useEffect(() => { localStorage.setItem('bombushop-demo-catalog', JSON.stringify(catalog)) }, [catalog])
  useEffect(() => { if (promotion) localStorage.setItem('bombushop-demo-promotion', JSON.stringify(promotion)); else localStorage.removeItem('bombushop-demo-promotion') }, [promotion])
  useEffect(() => {
    const sync = () => setAdminMode(window.location.pathname === '/admin')
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  const navigateAdmin = (next: boolean) => {
    window.history.pushState({}, '', next ? '/admin' : '/')
    setAdminMode(next)
  }
  const filtered = useMemo(() => catalog.filter((perfume) => {
    const matchesTone = tone === 'Todos' || perfume.tone === tone
    const search = query.trim().toLocaleLowerCase('es')
    const matchesSearch = !search || `${perfume.name} ${perfume.brand} ${perfume.tone}`.toLocaleLowerCase('es').includes(search)
    const matchesAvailability = availability === 'Todos'
      || (availability === 'Disponibles' && perfume.state === 'Disponible')
      || (availability === 'Próximos ingresos' && ['En camino', 'Próximamente'].includes(perfume.state))
    return matchesTone && matchesSearch && matchesAvailability
  }), [tone, availability, query, catalog])

  if (adminMode) return <AdminPanel catalog={catalog} setCatalog={setCatalog} promotion={promotion} setPromotion={setPromotion} onExit={() => navigateAdmin(false)} />

  const promoNames = promotion?.active ? promotion.productIds.map((id) => catalog.find((item) => item.id === id)?.name).filter(Boolean) : []
  const salePrice = (perfume: Perfume) => Math.round(perfume.price * (1 - (promotion?.discount ?? 0) / 100))

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
    document.querySelectorAll('.product-card').forEach((card) => observer.observe(card))
    return () => observer.disconnect()
  }, [filtered])

  return <>
    {promotion?.active && <div className="promo-announcement"><span>{promotion.message || `${promotion.discount}% de descuento llevando ${promotion.minimum} perfumes`}</span><a href="#catalogo">Ver perfumes <ArrowRight size={14} /></a></div>}
    <header className="site-header">
      <a className="wordmark wordmark-premium" href="#inicio" aria-label="BombuShop, inicio"><span>BOMBU<span className="wordmark-light">.SHOP</span></span></a>
      <nav className="main-nav" aria-label="Navegación principal"><a href="#catalogo">Perfumes</a><a href="#nosotros">Nuestra selección</a></nav>
      <a className="header-link" href="#catalogo">Explorar <ArrowRight size={15} /></a>
    </header>

    <main>
      <FeaturedCarousel onSelect={setSelected} promotion={promotion?.active ? promotion : null} />

      <section className="collection" id="catalogo">
        <div className="section-head">
          <div><p className="section-overline">NUESTRA VITRINA</p><h2>Encontrá tu <em>fragancia</em></h2></div>
          <p className="section-intro">Una colección para explorar sin apuro.<br />Dejá que las notas te encuentren.</p>
        </div>
        <p className="demo-note">PROTOTIPO DE PRESENTACIÓN · PRODUCTOS Y PRECIOS DE MUESTRA</p>
        <div className="catalog-controls">
          <label className="search-box"><Search size={17} strokeWidth={1.7} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar perfume o marca" aria-label="Buscar perfume o marca" /></label>
          <label className="availability-select"><span>Disponibilidad</span><select value={availability} onChange={(event) => setAvailability(event.target.value as Availability)} aria-label="Filtrar por disponibilidad"><option>Todos</option><option>Disponibles</option><option>Próximos ingresos</option></select></label>
        </div>
        <div className="tone-row" aria-label="Filtrar por familia olfativa"><span className="tone-caption">Explorar por tono</span>{tones.map((item) => <button key={item} onClick={() => setTone(item)} className={`tone-filter ${tone === item ? 'selected' : ''}`} aria-pressed={tone === item}>{item}</button>)}</div>
        <div className="result-line"><span>{filtered.length} FRAGANCIAS</span><span>DESLIZÁ PARA DESCUBRIR</span></div>
        {filtered.length ? <div className="product-grid">{filtered.map((perfume) => <PerfumeCard key={perfume.id} perfume={perfume} onOpen={setSelected} salePrice={promoNames.includes(perfume.name) ? salePrice(perfume) : undefined} />)}</div> : <div className="empty-state"><span>Sin resultados por ahora.</span><button onClick={() => { setTone('Todos'); setAvailability('Todos'); setQuery('') }}>Limpiar filtros</button></div>}
      </section>

      <section className="closing-band" id="nosotros"><div className="closing-mark">01</div><div><p>EL DETALLE HACE LA DIFERENCIA</p><h2>Una buena fragancia<br />se queda con vos.</h2></div><a href="#catalogo">Volver a explorar <ArrowRight size={16} /></a></section>
    </main>

    <footer className="site-footer"><a className="wordmark footer-wordmark wordmark-premium" href="#inicio"><span>BOMBU<span className="wordmark-light">.SHOP</span></span></a><span>PERFUMERÍA · JUJUY</span><span>© 2026 BOMBU.SHOP</span><button className="admin-entry" onClick={() => navigateAdmin(true)}><LockKeyhole size={13} /> Panel administrador</button></footer>

    {selected && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}><section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title"><button className="modal-close" onClick={() => setSelected(null)} aria-label="Cerrar detalle"><X size={19} /></button><div className="detail-art"><PerfumeArtwork perfume={selected} large /></div><div className="detail-copy"><p className="section-overline">{selected.tone.toLocaleUpperCase('es')} · {selected.volume} ML</p><p className="product-brand">{selected.brand}</p><h2 id="detail-title">{selected.name}</h2>{selected.audience && <span className="audience-label">{selected.audience}</span>}<p className="detail-description">{selected.description}</p>{selected.accords?.length ? <div className="accords-panel"><div className="accords-head"><span>ACORDES PRINCIPALES</span><span>INTENSIDAD RELATIVA</span></div><ul>{selected.accords.map((accord) => <li key={accord.name} aria-label={`${accord.name}, intensidad relativa ${accord.intensity}%`}><span>{accord.name}</span><div className="accord-track"><i style={{ width: `${accord.intensity}%`, backgroundColor: accord.color }} /></div></li>)}</ul><p className="accords-note">Representación orientativa de los acordes principales.</p></div> : <div className="detail-notes"><span>NOTAS OLFATIVAS</span><p>{selected.notes}</p></div>}<div className="detail-price"><span className="detail-price-values"><strong>{(promoNames.includes(selected.name) ? salePrice(selected) : selected.price).toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })}</strong>{promoNames.includes(selected.name) && <s>{selected.price.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })}</s>}</span><span className={`status ${selected.state === 'Disponible' ? 'available' : selected.state === 'Sin stock' ? 'out-of-stock' : selected.state === 'En camino' ? 'incoming' : 'soon'}`}><i />{selected.state}</span></div><a className="whatsapp-cta" href={whatsappLink(selected.name)} target="_blank" rel="noreferrer"><MessageCircle size={19} aria-hidden="true" />Consultar por WhatsApp</a><button className="detail-done" onClick={() => setSelected(null)}>Seguir explorando <ArrowRight size={15} /></button></div></section></div>}
  </>
}

export default App
