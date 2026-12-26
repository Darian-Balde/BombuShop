import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowRight, Search, X } from 'lucide-react'
import PerfumeCard from './components/PerfumeCard'
import PerfumeArtwork from './components/PerfumeArtwork'
import { perfumes, tones, type Perfume } from './data/perfumes'

type Availability = 'Todos' | 'Disponibles' | 'Próximos ingresos'

function App() {
  const [tone, setTone] = useState('Todos')
  const [availability, setAvailability] = useState<Availability>('Todos')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Perfume | null>(null)

  const filtered = useMemo(() => perfumes.filter((perfume) => {
    const matchesTone = tone === 'Todos' || perfume.tone === tone
    const search = query.trim().toLocaleLowerCase('es')
    const matchesSearch = !search || `${perfume.name} ${perfume.brand} ${perfume.tone}`.toLocaleLowerCase('es').includes(search)
    const matchesAvailability = availability === 'Todos'
      || (availability === 'Disponibles' && perfume.state === 'Disponible')
      || (availability === 'Próximos ingresos' && ['En camino', 'Próximamente'].includes(perfume.state))
    return matchesTone && matchesSearch && matchesAvailability
  }), [tone, availability, query])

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
    <header className="site-header">
      <a className="wordmark wordmark-premium" href="#inicio" aria-label="BombuShop, inicio"><span>BOMBU<span className="wordmark-light">.SHOP</span></span></a>
      <nav className="main-nav" aria-label="Navegación principal"><a href="#catalogo">Perfumes</a><a href="#nosotros">Nuestra selección</a></nav>
      <a className="header-link" href="#catalogo">Explorar <ArrowRight size={15} /></a>
    </header>

    <main>
      <section className="hero" id="inicio">
        <div className="hero-copy">
          <div className="hero-rule" />
          <h1>La esencia<br />de lo <em>extraordinario.</em></h1>
          <p>Fragancias seleccionadas para quienes saben que los detalles también dejan huella.</p>
          <a className="hero-cta" href="#catalogo">Descubrí la colección <ArrowDown size={16} /></a>
        </div>
        <div className="hero-art-wrap">
          <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
          <div className="hero-art"><PerfumeArtwork perfume={perfumes[0]} large /></div>
          <span className="hero-side-note">ODYSSEY BA HA MAS<br />ARMAF</span>
          <span className="hero-index">01 — 09</span>
        </div>
        <div className="hero-bottom"><span>FRAGANCIAS QUE DEJAN HUELLA</span><span>JUJUY · ARGENTINA</span></div>
      </section>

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
        {filtered.length ? <div className="product-grid">{filtered.map((perfume) => <PerfumeCard key={perfume.id} perfume={perfume} onOpen={setSelected} />)}</div> : <div className="empty-state"><span>Sin resultados por ahora.</span><button onClick={() => { setTone('Todos'); setAvailability('Todos'); setQuery('') }}>Limpiar filtros</button></div>}
      </section>

      <section className="closing-band" id="nosotros"><div className="closing-mark">01</div><div><p>EL DETALLE HACE LA DIFERENCIA</p><h2>Una buena fragancia<br />se queda con vos.</h2></div><a href="#catalogo">Volver a explorar <ArrowRight size={16} /></a></section>
    </main>

    <footer className="site-footer"><a className="wordmark footer-wordmark wordmark-premium" href="#inicio"><span>BOMBU<span className="wordmark-light">.SHOP</span></span></a><span>PERFUMERÍA · JUJUY</span><span>© 2026 BOMBU.SHOP</span></footer>

    {selected && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}><section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title"><button className="modal-close" onClick={() => setSelected(null)} aria-label="Cerrar detalle"><X size={19} /></button><div className="detail-art"><PerfumeArtwork perfume={selected} large /></div><div className="detail-copy"><p className="section-overline">{selected.tone.toLocaleUpperCase('es')} · {selected.volume} ML</p><p className="product-brand">{selected.brand}</p><h2 id="detail-title">{selected.name}</h2>{selected.audience && <span className="audience-label">{selected.audience}</span>}<p className="detail-description">{selected.description}</p>{selected.accords?.length ? <div className="accords-panel"><div className="accords-head"><span>ACORDES PRINCIPALES</span><span>INTENSIDAD RELATIVA</span></div><ul>{selected.accords.map((accord) => <li key={accord.name} aria-label={`${accord.name}, intensidad relativa ${accord.intensity}%`}><span>{accord.name}</span><div className="accord-track"><i style={{ width: `${accord.intensity}%`, backgroundColor: accord.color }} /></div></li>)}</ul><p className="accords-note">Representación orientativa de los acordes principales.</p></div> : <div className="detail-notes"><span>NOTAS OLFATIVAS</span><p>{selected.notes}</p></div>}<div className="detail-price"><strong>{selected.price.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })}</strong><span className={`status ${selected.state === 'Disponible' ? 'available' : selected.state === 'Sin stock' ? 'out-of-stock' : selected.state === 'En camino' ? 'incoming' : 'soon'}`}><i />{selected.state}</span></div><button className="detail-done" onClick={() => setSelected(null)}>Seguir explorando <ArrowRight size={15} /></button></div></section></div>}
  </>
}

export default App
