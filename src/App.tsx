import { useEffect, useMemo, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { ArrowRight, LockKeyhole, LogOut, MessageCircle, Search, X } from 'lucide-react'
import FeaturedCarousel from './components/FeaturedCarousel'
import PerfumeCard from './components/PerfumeCard'
import FragranceNotes from './components/FragranceNotes'
import PerfumeArtwork from './components/PerfumeArtwork'
import PerfumeTags from './components/PerfumeTags'
import {
  PERFUME_GENDERS,
  PERFUME_MOMENTS,
  PERFUME_OCCASIONS,
  PERFUME_SEASONS,
  type Perfume,
  type PerfumeGender,
  type PerfumeMoment,
  type PerfumeOccasion,
  type PerfumeSeason,
} from './data/perfumes'
import { catalogPreview } from './data/catalogPreview'
import AdminPanel, { type Promotion } from './components/AdminPanel'
import { AdminAuthShell } from './components/admin/AdminLogin'
import { loadRemoteCatalog, remoteConfigured, remoteMode } from './data/supabaseCatalog'
import { formatAuthError, missingSupabaseConfigMessage, supabase } from './lib/supabaseClient'

type Availability = 'Todos' | 'Disponibles' | 'Próximos ingresos'
type SortOrder = 'price-desc' | 'price-asc'
const whatsappNumber = '5493885812591'
const whatsappLink = (perfumeName: string, volume: number) => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hola, vi el perfume ${perfumeName} (${volume}ml) en BombuShop y quería consultar por él.`)}`

function loadLocalPreview(): Perfume[] {
  try {
    const current = localStorage.getItem('bombushop-catalog-preview-v3')
    if (current) return JSON.parse(current) as Perfume[]
    const previous = localStorage.getItem('bombushop-catalog-preview-v2') || localStorage.getItem('bombushop-catalog-preview')
    if (!previous) return catalogPreview
    const names: Record<string, string> = {
      'JPG Silver': 'Le Male Silver My Skin',
      Valentines: 'Valentino Uomo Born In Roma Coral Fantasy',
      'Azzaro The Most Wanted (negro y marrón)': 'The Most Wanted Parfum',
    }
    const migrated = (JSON.parse(previous) as Perfume[]).map((item) => {
      const replacement = catalogPreview.find((entry) => entry.name === names[item.name])
      return replacement ? { ...item, name: replacement.name, brand: replacement.brand, imagePath: replacement.imagePath } : item
    })
    for (const entry of catalogPreview) {
      const index = migrated.findIndex((item) => item.name === entry.name)
      if (index < 0) {
        if (entry.name === 'Odyssey Pink Pop' || entry.name === 'Odyssey BA HA MAS') migrated.push(entry)
        continue
      }
      const item = migrated[index]
      if (!item.sourceUrl) migrated[index] = { ...item, tone: item.tone === 'Sin clasificar' ? entry.tone : item.tone,
        notes: item.notes || entry.notes, description: item.description || entry.description,
        accords: item.accords?.length ? item.accords : entry.accords, sourceUrl: entry.sourceUrl }
    }
    return migrated
  } catch { return catalogPreview }
}

function App() {
  const [adminMode, setAdminMode] = useState(() => window.location.pathname === '/admin')
  const [catalog, setCatalog] = useState<Perfume[]>(() => {
    if (remoteMode) return []
    return loadLocalPreview()
  })
  const [promotion, setPromotion] = useState<Promotion | null>(() => {
    if (remoteMode) return null
    try { const saved = localStorage.getItem('bombushop-demo-promotion'); return saved ? JSON.parse(saved) as Promotion : null } catch { return null }
  })
  const [tone, setTone] = useState('Todos')
  const [availability, setAvailability] = useState<Availability>('Todos')
  const [sortOrder, setSortOrder] = useState<SortOrder>('price-desc')
  const [genderFilter, setGenderFilter] = useState<PerfumeGender | null>(null)
  const [seasonFilter, setSeasonFilter] = useState<PerfumeSeason | null>(null)
  const [momentFilter, setMomentFilter] = useState<PerfumeMoment | null>(null)
  const [occasionFilter, setOccasionFilter] = useState<PerfumeOccasion | null>(null)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Perfume | null>(null)
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>(remoteMode ? 'loading' : 'ready')
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [authState, setAuthState] = useState<'loading' | 'authenticated' | 'unauthenticated'>(remoteMode ? 'loading' : 'unauthenticated')
  const [authSession, setAuthSession] = useState<Session | null>(null)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    if (!remoteMode) return
    if (!supabase) {
      setAuthSession(null)
      setAuthState('unauthenticated')
      setAuthError(missingSupabaseConfigMessage)
      return
    }
    let active = true
    setAuthState('loading')
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) {
        setAuthError(formatAuthError(error))
        setAuthSession(null)
        setAuthState('unauthenticated')
        return
      }
      setAuthSession(data.session ?? null)
      setAuthState(data.session ? 'authenticated' : 'unauthenticated')
    }).catch((error: unknown) => {
      if (!active) return
      setAuthError(formatAuthError(error))
      setAuthSession(null)
      setAuthState('unauthenticated')
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      setAuthSession(nextSession ?? null)
      setAuthState(nextSession ? 'authenticated' : 'unauthenticated')
      if (nextSession) setAuthError('')
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const loadIncludeDrafts = adminMode && authState === 'authenticated'

  useEffect(() => {
    if (!remoteMode) return
    const controller = new AbortController()
    setLoadState('loading')
    loadRemoteCatalog(controller.signal, loadIncludeDrafts).then((result) => {
      setCatalog(result.catalog); setPromotion(result.promotion); setLoadState('ready')
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return
      setLoadError(error instanceof Error ? error.message : 'No se pudo cargar el catálogo.')
      setLoadState('error')
    })
    return () => controller.abort()
  }, [attempt, loadIncludeDrafts])
  useEffect(() => { if (!remoteMode) localStorage.setItem('bombushop-catalog-preview-v3', JSON.stringify(catalog)) }, [catalog])
  useEffect(() => { if (!remoteMode) { if (promotion) localStorage.setItem('bombushop-demo-promotion', JSON.stringify(promotion)); else localStorage.removeItem('bombushop-demo-promotion') } }, [promotion])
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
    const searchable = [
      perfume.name,
      perfume.brand,
      perfume.tone,
      perfume.gender ?? '',
      ...(perfume.seasons ?? []),
      ...(perfume.moments ?? []),
      ...(perfume.occasions ?? []),
    ].join(' ').toLocaleLowerCase('es')
    const matchesSearch = !search || searchable.includes(search)
    const matchesAvailability = availability === 'Todos'
      || (availability === 'Disponibles' && perfume.state === 'Disponible')
      || (availability === 'Próximos ingresos' && ['En camino', 'Próximamente'].includes(perfume.state))
    const matchesGender = !genderFilter || perfume.gender === genderFilter
    const matchesSeason = !seasonFilter || (perfume.seasons ?? []).includes(seasonFilter)
    const matchesMoment = !momentFilter || (perfume.moments ?? []).includes(momentFilter)
    const matchesOccasion = !occasionFilter || (perfume.occasions ?? []).includes(occasionFilter)
    return matchesTone && matchesSearch && matchesAvailability && matchesGender && matchesSeason && matchesMoment && matchesOccasion
  }).sort((a, b) => (sortOrder === 'price-desc' ? b.price - a.price : a.price - b.price) || a.name.localeCompare(b.name, 'es')), [tone, availability, query, genderFilter, seasonFilter, momentFilter, occasionFilter, sortOrder, catalog])

  const tagFilterGroups: { label: string; options: string[]; active: string | null; onSelect: (value: string) => void }[] = [
    { label: 'Estación del año', options: PERFUME_SEASONS, active: seasonFilter, onSelect: (value) => setSeasonFilter((current) => (current === value ? null : value as PerfumeSeason)) },
    { label: 'Momento del día', options: PERFUME_MOMENTS, active: momentFilter, onSelect: (value) => setMomentFilter((current) => (current === value ? null : value as PerfumeMoment)) },
    { label: 'Ocasión', options: PERFUME_OCCASIONS, active: occasionFilter, onSelect: (value) => setOccasionFilter((current) => (current === value ? null : value as PerfumeOccasion)) },
    { label: 'Género', options: PERFUME_GENDERS, active: genderFilter, onSelect: (value) => setGenderFilter((current) => (current === value ? null : value as PerfumeGender)) },
  ]
  const clearFilters = () => {
    setTone('Todos')
    setAvailability('Todos')
    setQuery('')
    setGenderFilter(null)
    setSeasonFilter(null)
    setMomentFilter(null)
    setOccasionFilter(null)
  }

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
  }, [filtered, adminMode, loadState])

  const handleRemoteSignIn = async (email: string, password: string): Promise<string | null> => {
    if (!supabase) return missingSupabaseConfigMessage
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error) return formatAuthError(error)
      setAuthError('')
      return null
    } catch (error: unknown) {
      return formatAuthError(error)
    }
  }

  const handleRemoteSignOut = async () => {
    if (!supabase) {
      setAuthSession(null)
      setAuthState('unauthenticated')
      return
    }
    try {
      const { error } = await supabase.auth.signOut()
      if (error) {
        setAuthError(formatAuthError(error))
        return
      }
      setAuthSession(null)
      setAuthState('unauthenticated')
      setAuthError('')
    } catch (error: unknown) {
      setAuthError(formatAuthError(error))
    }
  }

  if (adminMode && remoteMode) {
    if (authState === 'loading') {
      return (
        <AdminAuthShell onExit={() => navigateAdmin(false)}>
          <section className="admin-login-card" role="status" aria-live="polite" aria-busy="true">
            <div className="admin-login-symbol">
              <LockKeyhole size={20} aria-hidden="true" />
            </div>
            <p className="admin-kicker">Espacio privado</p>
            <h1>Comprobando sesión…</h1>
            <p className="admin-login-intro">Verificando el acceso de administración en Supabase.</p>
          </section>
        </AdminAuthShell>
      )
    }
    if (!authSession) {
      return <AdminPanel
        mode="remote"
        catalog={catalog}
        setCatalog={setCatalog}
        promotion={promotion}
        setPromotion={setPromotion}
        onExit={() => navigateAdmin(false)}
        remoteAuthenticated={false}
        remoteAuthError={authError}
        onRemoteSignIn={handleRemoteSignIn}
        onRemoteSignOut={handleRemoteSignOut}
      />
    }
    if (loadState !== 'ready') {
      return (
        <AdminAuthShell onExit={() => navigateAdmin(false)}>
          <section className="admin-login-card" role="status" aria-live="polite">
            <div className="admin-login-symbol">
              <LockKeyhole size={20} aria-hidden="true" />
            </div>
            <p className="admin-kicker">Administración remota</p>
            <h1>{loadState === 'loading' ? 'Cargando catálogo…' : 'No se pudo cargar el catálogo'}</h1>
            <p className="admin-login-intro">
              {loadState === 'error'
                ? (remoteConfigured ? loadError : missingSupabaseConfigMessage)
                : 'Sincronizando perfumes y promociones desde Supabase.'}
            </p>
            {loadState === 'error' && (
              <button className="admin-primary" type="button" onClick={() => setAttempt((value) => value + 1)}>
                Reintentar
              </button>
            )}
            <button className="admin-remote-signout-link" type="button" onClick={handleRemoteSignOut}>
              <LogOut size={15} aria-hidden="true" /> Cerrar sesión
            </button>
          </section>
        </AdminAuthShell>
      )
    }
    return <AdminPanel
      mode="remote"
      catalog={catalog}
      setCatalog={setCatalog}
      promotion={promotion}
      setPromotion={setPromotion}
      onExit={() => navigateAdmin(false)}
      remoteAuthenticated={true}
      remoteUserEmail={authSession.user.email ?? 'Administrador'}
      remoteAuthError={authError}
      onRemoteSignIn={handleRemoteSignIn}
      onRemoteSignOut={handleRemoteSignOut}
    />
  }

  if (remoteMode && loadState !== 'ready') return <main className="empty-state" style={{ padding: '4rem' }}>
    <h1>{loadState === 'loading' ? 'Cargando catálogo…' : 'No se pudo cargar el catálogo'}</h1>
    {loadState === 'error' && <><p>{remoteConfigured ? loadError : 'Falta completar la configuración local de Supabase.'}</p><button onClick={() => setAttempt((value) => value + 1)}>Reintentar</button></>}
  </main>

  if (adminMode) return <AdminPanel mode="demo" catalog={catalog} setCatalog={setCatalog} promotion={promotion} setPromotion={setPromotion} onExit={() => navigateAdmin(false)} />

  return <>
    {promotion?.active && <div className="promo-announcement"><span>{promotion.message || `${promotion.discount}% de descuento llevando ${promotion.minimum} perfumes`}</span><a href="#catalogo">Ver perfumes <ArrowRight size={14} /></a></div>}
    <header className="site-header">
      <a className="wordmark wordmark-premium" href="#inicio" aria-label="BombuShop, inicio"><span>BOMBU<span className="wordmark-light">.SHOP</span></span></a>
      <nav className="main-nav" aria-label="Navegación principal"><a href="#catalogo">Perfumes</a><a href="#nosotros">Nuestra selección</a></nav>
      <a className="header-link" href="#catalogo">Explorar <ArrowRight size={15} /></a>
    </header>

    <main>
      {catalog.length > 0 && <FeaturedCarousel catalog={catalog} onSelect={setSelected} promotion={promotion?.active ? promotion : null} />}

      <section className="collection" id="catalogo">
        <div className="section-head">
          <div><p className="section-overline">NUESTRA VITRINA</p><h2>Encontrá tu <em>fragancia</em></h2></div>
          <p className="section-intro">Una colección para explorar sin apuro.<br />Dejá que las notas te encuentren.</p>
        </div>
        {!remoteMode && <p className="demo-note">VISTA PREVIA LOCAL · CATÁLOGO PENDIENTE DE VALIDACIÓN</p>}
        <div className="catalog-controls">
          <label className="search-box"><Search size={17} strokeWidth={1.7} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar perfume o marca" aria-label="Buscar perfume o marca" /></label>
          <div className="catalog-selects">
            <label className="availability-select"><span>Disponibilidad</span><select value={availability} onChange={(event) => setAvailability(event.target.value as Availability)} aria-label="Filtrar por disponibilidad"><option>Todos</option><option>Disponibles</option><option>Próximos ingresos</option></select></label>
            <label className="availability-select"><span>Ordenar por</span><select value={sortOrder} onChange={(event) => setSortOrder(event.target.value as SortOrder)} aria-label="Ordenar perfumes"><option value="price-desc">Precio: mayor a menor</option><option value="price-asc">Precio: menor a mayor</option></select></label>
          </div>
        </div>
        <div className="tone-row" aria-label="Filtrar por familia olfativa"><span className="tone-caption">Explorar por tono</span>{['Todos', ...new Set(catalog.map((item) => item.tone).filter((item) => item !== 'Todos'))].map((item) => <button key={item} onClick={() => setTone(item)} className={`tone-filter ${tone === item ? 'selected' : ''}`} aria-pressed={tone === item}>{item}</button>)}</div>
        <div className="tag-filter-panel" aria-label="Filtrar por etiquetas">
          {tagFilterGroups.map((group) => <div className="tag-filter-row" key={group.label}>
            <span className="tag-filter-caption">{group.label}</span>
            <div className="tag-filter-options">
              {group.options.map((option) => {
                const active = group.active === option
                return <button key={option} type="button" className={`tag-filter ${active ? 'selected' : ''}`} aria-pressed={active} title={active ? 'Quitar filtro' : undefined} onClick={() => group.onSelect(option)}>{option}</button>
              })}
            </div>
          </div>)}
        </div>
        <div className="result-line"><span>{filtered.length} FRAGANCIAS</span><span>DESLIZÁ PARA DESCUBRIR</span></div>
        {filtered.length ? <div className="product-grid">{filtered.map((perfume) => <PerfumeCard key={perfume.id} perfume={perfume} onOpen={setSelected} salePrice={promoNames.includes(perfume.name) ? salePrice(perfume) : undefined} />)}</div> : <div className="empty-state"><span>Sin resultados por ahora.</span><button onClick={clearFilters}>Limpiar filtros</button></div>}
      </section>

      <section className="closing-band" id="nosotros"><div className="closing-mark">01</div><div><p>EL DETALLE HACE LA DIFERENCIA</p><h2>Una buena fragancia<br />se queda con vos.</h2></div><a href="#catalogo">Volver a explorar <ArrowRight size={16} /></a></section>
    </main>

    <footer className="site-footer"><a className="wordmark footer-wordmark wordmark-premium" href="#inicio"><span>BOMBU<span className="wordmark-light">.SHOP</span></span></a><span>PERFUMERÍA · JUJUY</span><span>© 2026 BOMBU.SHOP</span><button className="admin-entry" onClick={() => navigateAdmin(true)}><LockKeyhole size={13} /> Panel administrador</button></footer>

    {selected && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}><section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title"><button className="modal-close" onClick={() => setSelected(null)} aria-label="Cerrar detalle"><X size={19} /></button><div className="detail-art"><PerfumeArtwork perfume={selected} large /></div><div className="detail-copy"><p className="section-overline">{selected.tone.toLocaleUpperCase('es')} · {selected.volume} ML</p><p className="product-brand">{selected.brand}</p><h2 id="detail-title">{selected.name}</h2>{selected.audience && <span className="audience-label">{selected.audience}</span>}<PerfumeTags perfume={selected} /><p className="detail-description">{selected.description}</p><FragranceNotes perfume={selected} /><div className="detail-price"><span className="detail-price-values"><strong>{(promoNames.includes(selected.name) ? salePrice(selected) : selected.price).toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })}</strong>{promoNames.includes(selected.name) && <s>{selected.price.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })}</s>}</span><span className={`status ${selected.state === 'Disponible' ? 'available' : selected.state === 'Sin stock' ? 'out-of-stock' : selected.state === 'En camino' ? 'incoming' : 'soon'}`}><i />{selected.state}</span></div><a className="whatsapp-cta" href={whatsappLink(selected.name, selected.volume)} target="_blank" rel="noreferrer"><MessageCircle size={19} aria-hidden="true" />Consultar por WhatsApp</a><button className="detail-done" onClick={() => setSelected(null)}>Seguir explorando <ArrowRight size={15} /></button></div></section></div>}
  </>
}

export default App
