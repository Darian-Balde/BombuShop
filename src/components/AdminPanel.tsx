import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { ArrowDownRight, ArrowLeft, ArrowRight, Check, ChevronDown, CirclePlus, ExternalLink, ImagePlus, LayoutDashboard, LockKeyhole, LogOut, Megaphone, Package, Pencil, Plus, Search, Sparkles, Trash2, X } from 'lucide-react'
import type { Perfume, PerfumeState } from '../data/perfumes'

export type Promotion = { active: boolean; discount: number; minimum: number; message: string; productIds: number[] }
type Props = {
  mode?: 'demo' | 'remote'
  catalog: Perfume[]
  setCatalog: (items: Perfume[]) => void
  promotion: Promotion | null
  setPromotion: (item: Promotion | null) => void
  onExit: () => void
  remoteAuthenticated?: boolean
  remoteUserEmail?: string
  remoteAuthError?: string
  onRemoteSignIn?: (email: string, password: string) => Promise<string | null>
  onRemoteSignOut?: () => Promise<void>
}
const states: PerfumeState[] = ['Disponible', 'Sin stock', 'En camino', 'Próximamente']
const blankPerfume = (): Perfume => ({ id: Date.now(), name: '', brand: '', volume: 100, tone: 'Floral', state: 'Disponible', price: 0, notes: '', description: '', color: '#c8aa73', accent: '#28251f', bottle: 'round', accords: [] })
const money = (value: number) => value.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })

export default function AdminPanel({
  mode = 'demo',
  catalog,
  setCatalog,
  promotion,
  setPromotion,
  onExit,
  remoteAuthenticated = false,
  remoteUserEmail = '',
  remoteAuthError = '',
  onRemoteSignIn,
  onRemoteSignOut,
}: Props) {
  const isRemote = mode === 'remote'
  const [demoAuthenticated, setDemoAuthenticated] = useState(false)
  const demoUser = isRemote ? '' : (import.meta.env.VITE_ADMIN_USER || 'admin')
  const demoPassword = isRemote ? '' : (import.meta.env.VITE_ADMIN_PASSWORD || 'bombu-demo')
  const [loginError, setLoginError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [section, setSection] = useState<'overview' | 'products' | 'promotion'>('overview')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Perfume | null>(null)
  const [toast, setToast] = useState('')
  const [promoDraft, setPromoDraft] = useState<Promotion>(promotion ?? { active: false, discount: 10, minimum: 2, message: '10% llevando 2 perfumes', productIds: [9, 10] })
  useEffect(() => {
    setPromoDraft(promotion ?? { active: false, discount: 10, minimum: 2, message: '10% llevando 2 perfumes', productIds: [9, 10] })
  }, [promotion])
  useEffect(() => {
    if (isRemote && remoteAuthenticated) setEditing(null)
  }, [isRemote, remoteAuthenticated])
  const visibleCatalog = useMemo(() => catalog.filter((item) => `${item.name} ${item.brand}`.toLowerCase().includes(search.toLowerCase())), [catalog, search])
  const notice = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2400) }
  const authenticated = isRemote ? remoteAuthenticated : demoAuthenticated
  const activeLoginError = loginError || (isRemote ? remoteAuthError : '')

  if (!authenticated) {
    const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      if (isRemote) {
        const email = String(data.get('email') ?? '').trim()
        const password = String(data.get('password') ?? '')
        if (!email || !password) {
          setLoginError('Ingresá tu email y contraseña.')
          return
        }
        setSubmitting(true)
        setLoginError('')
        const errorMessage = onRemoteSignIn ? await onRemoteSignIn(email, password) : 'Acceso remoto no disponible.'
        setSubmitting(false)
        if (errorMessage) setLoginError(errorMessage)
        return
      }
      const valid = data.get('username') === demoUser && data.get('password') === demoPassword
      setDemoAuthenticated(valid)
      setLoginError(valid ? '' : 'Usuario o contraseña incorrectos.')
    }

    return <main className="admin-login-screen">
      <a className="admin-login-brand" href="/" onClick={(event) => { event.preventDefault(); onExit() }}>BOMBU<span>.SHOP</span></a>
      <section className="admin-login-card">
        <div className="admin-login-symbol"><LockKeyhole size={20} aria-hidden="true" /></div>
        <p className="admin-kicker">ESPACIO PRIVADO</p>
        <h1>Bienvenida de nuevo.</h1>
        <p className="admin-login-intro">{isRemote ? 'Ingresá con tu cuenta de administrador.' : 'Ingresá para administrar tu vitrina.'}</p>
        <form onSubmit={submitLogin} noValidate={isRemote}>
          {isRemote ? (
            <label>Email<input name="email" type="email" autoComplete="email" spellCheck={false} placeholder="admin@ejemplo.com" required /></label>
          ) : (
            <label>Usuario<input name="username" autoComplete="username" defaultValue={demoUser} /></label>
          )}
          <label>Contraseña<input name="password" type="password" autoComplete="current-password" placeholder={isRemote ? '••••••••' : undefined} defaultValue={isRemote ? undefined : demoPassword} required={isRemote} /></label>
          {activeLoginError && <p className="admin-login-error" role="alert" aria-live="polite">{activeLoginError}</p>}
          <button className="admin-primary" type="submit" disabled={submitting}>
            {submitting ? 'Ingresando…' : <>Ingresar <ArrowRight size={16} aria-hidden="true" /></>}
          </button>
        </form>
        <p className="admin-login-hint">{isRemote ? 'Sesión administrada con Supabase Auth' : 'Demo local · credenciales configurables en .env.local'}</p>
      </section>
      <button className="admin-back-link" onClick={onExit}><ArrowLeft size={14} aria-hidden="true" /> Volver a la tienda</button>
    </main>
  }

  const nav = [{ id: 'overview' as const, label: 'Resumen', icon: LayoutDashboard }, { id: 'products' as const, label: 'Perfumes', icon: Package }, { id: 'promotion' as const, label: 'Promociones', icon: Megaphone }]
  const savePerfume = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isRemote || !editing) return
    setCatalog(catalog.some((item) => item.id === editing.id) ? catalog.map((item) => item.id === editing.id ? editing : item) : [editing, ...catalog])
    setEditing(null); notice('Perfume guardado en la demo')
  }
  const handleLogout = async () => {
    if (isRemote) {
      if (!onRemoteSignOut || signingOut) return
      setSigningOut(true)
      await onRemoteSignOut()
      setSigningOut(false)
      return
    }
    setDemoAuthenticated(false)
  }

  return <div className="admin-shell">
    <aside className="admin-sidebar"><a className="admin-side-brand" href="/" onClick={(event) => { event.preventDefault(); onExit() }}>BOMBU<span>.SHOP</span></a><div className="admin-side-label">GESTIÓN DE TIENDA</div><nav>{nav.map((item) => { const Icon = item.icon; return <button key={item.id} className={section === item.id ? 'active' : ''} onClick={() => setSection(item.id)}><Icon size={17} strokeWidth={1.7} aria-hidden="true" />{item.label}{item.id === 'promotion' && promotion?.active && <i className="admin-nav-live" />}</button> })}</nav><div className="admin-side-bottom"><div className="admin-profile"><span className="admin-avatar">B</span><div><strong>Administración</strong><small>{isRemote ? (remoteUserEmail || 'Sesión remota') : 'BombuShop · Jujuy'}</small></div><ChevronDown size={14} aria-hidden="true" /></div><button className="admin-logout" onClick={handleLogout} disabled={signingOut}><LogOut size={15} aria-hidden="true" /> {signingOut ? 'Cerrando…' : 'Cerrar sesión'}</button></div></aside>
    <main className="admin-main"><header className="admin-topbar"><div className="admin-breadcrumb">Panel <span>/</span> {nav.find((item) => item.id === section)?.label}</div><div className="admin-top-actions"><span className={`admin-demo-state ${isRemote ? 'is-remote' : ''}`}><i /> {isRemote ? 'GUARDADO PENDIENTE' : 'DEMO LOCAL'}</span><button className="admin-mobile-logout" onClick={handleLogout} disabled={signingOut}><LogOut size={14} aria-hidden="true" /> {signingOut ? 'Cerrando…' : 'Salir'}</button><button className="admin-store-link" onClick={onExit}>Ver tienda <ExternalLink size={14} aria-hidden="true" /></button></div></header>
      {isRemote && <div className="admin-remote-banner" role="status"><span><strong>Guardado pendiente:</strong> sesión iniciada como {remoteUserEmail || 'administrador'}. Crear, editar y borrar estarán habilitados al conectar la persistencia remota.</span></div>}
      {isRemote && remoteAuthError && <div className="admin-remote-error" role="alert" aria-live="polite">{remoteAuthError}</div>}
      {section === 'overview' && <section className="admin-content"><div className="admin-page-heading"><div><p className="admin-kicker">TU ESPACIO, EN ORDEN</p><h1>Buen día.</h1><p>Esto es lo que está pasando con tu vitrina.</p></div><button className="admin-primary admin-heading-action" disabled={isRemote} title={isRemote ? 'Guardado pendiente' : undefined} onClick={() => { if (isRemote) return; setEditing(blankPerfume()); setSection('products') }}><Plus size={16} aria-hidden="true" /> {isRemote ? 'Guardado pendiente' : 'Agregar perfume'}</button></div><div className="admin-stats"><article><span>Perfumes en catálogo</span><strong>{catalog.length}</strong><small><Package size={13} aria-hidden="true" /> Productos cargados</small></article><article><span>Disponibles</span><strong>{catalog.filter((item) => item.state === 'Disponible').length}</strong><small className="admin-stat-good"><i /> Visibles en la tienda</small></article><article><span>Promoción</span><strong>{promotion?.active ? `${promotion.discount}%` : '—'}</strong><small>{promotion?.active ? 'Activa en la tienda' : 'Sin promoción activa'}</small></article></div><div className="admin-overview-grid"><section className="admin-panel-block"><div className="admin-block-heading"><div><h2>Perfumes recientes</h2><p>Un vistazo rápido a tu selección.</p></div><button onClick={() => setSection('products')}>Ver catálogo <ArrowRight size={14} aria-hidden="true" /></button></div><div className="admin-mini-list">{catalog.slice(0, 5).map((item) => <div className="admin-mini-row" key={item.id}><div className="admin-mini-art" style={{ background: item.color }}><span>{item.name.slice(0, 1)}</span></div><div className="admin-mini-name"><strong>{item.name}</strong><small>{item.brand} · {item.volume} ml</small></div><span className={`admin-status-dot ${item.state === 'Disponible' ? 'is-available' : ''}`}><i />{item.state}</span><strong className="admin-mini-price">{money(item.price)}</strong></div>)}</div></section><section className="admin-promo-preview"><div className="admin-promo-preview-top"><span><Megaphone size={15} aria-hidden="true" /> VITRINA · ANUNCIO</span><span className={promotion?.active ? 'admin-on' : ''}><i />{promotion?.active ? 'PUBLICADO' : 'INACTIVO'}</span></div><div className="admin-promo-preview-copy"><Sparkles size={19} aria-hidden="true" /><h2>{promotion?.active ? promotion.message : 'Tu próxima promoción empieza acá.'}</h2><p>{promotion?.active ? `${promotion.discount}% de descuento · llevando ${promotion.minimum} productos seleccionados` : 'Creá una oferta y anunciala en la parte superior de tu tienda.'}</p><button onClick={() => setSection('promotion')}>{promotion?.active ? 'Ver promoción' : 'Ir a promociones'} <ArrowRight size={15} aria-hidden="true" /></button></div><div className="admin-promo-preview-foot"><span><span className="admin-preview-line" /> BOMBU.SHOP</span><ArrowDownRight size={16} aria-hidden="true" /></div></section></div></section>}
      {section === 'products' && <section className="admin-content"><div className="admin-page-heading"><div><p className="admin-kicker">TU SELECCIÓN</p><h1>Perfumes</h1><p>{isRemote ? 'Vista de lectura del catálogo remoto. Guardado pendiente.' : 'Agregá fragancias y mantené el catálogo al día.'}</p></div><button className="admin-primary admin-heading-action" disabled={isRemote} title={isRemote ? 'Guardado pendiente' : undefined} onClick={() => { if (!isRemote) setEditing(blankPerfume()) }}><Plus size={16} aria-hidden="true" /> {isRemote ? 'Guardado pendiente' : 'Agregar perfume'}</button></div><div className="admin-table-tools"><label><Search size={16} aria-hidden="true" /><input placeholder="Buscar por perfume o marca" aria-label="Buscar por perfume o marca" value={search} onChange={(event) => setSearch(event.target.value)} /></label><span>{visibleCatalog.length} PERFUMES</span></div><div className="admin-table-wrap"><table className="admin-products-table"><thead><tr><th>PERFUME</th><th>PRECIO</th><th>ESTADO</th><th>ACORDES</th><th></th></tr></thead><tbody>{visibleCatalog.map((item) => <tr key={item.id}><td><div className="admin-table-product"><div className="admin-mini-art" style={{ background: item.color }}><span>{item.name.slice(0, 1)}</span></div><div><strong>{item.name}</strong><small>{item.brand} · {item.volume} ml</small></div></div></td><td>{money(item.price)}</td><td><select className="admin-status-select" aria-label={`Estado de ${item.name}`} disabled={isRemote} title={isRemote ? 'Guardado pendiente' : undefined} value={item.state} onChange={(event) => { if (isRemote) return; setCatalog(catalog.map((row) => row.id === item.id ? { ...row, state: event.target.value as PerfumeState } : row)) }}>{states.map((state) => <option key={state}>{state}</option>)}</select></td><td>{item.accords?.length ?? 0} acordes</td><td><button className="admin-icon-button" disabled={isRemote} title={isRemote ? 'Guardado pendiente' : undefined} aria-label={isRemote ? `Edición pendiente para ${item.name}` : `Editar ${item.name}`} onClick={() => { if (!isRemote) setEditing({ ...item, accords: item.accords?.map((accord) => ({ ...accord })) ?? [] }) }}><Pencil size={15} aria-hidden="true" /></button></td></tr>)}</tbody></table></div></section>}
      {section === 'promotion' && <section className="admin-content admin-promotion-page"><div className="admin-page-heading"><div><p className="admin-kicker">UNA RAZÓN PARA VOLVER</p><h1>Promociones</h1><p>{isRemote ? 'Edición desactivada temporalmente · Guardado pendiente.' : 'Elegí tus perfumes y prepará el anuncio de tu tienda.'}</p></div><span className={`admin-promo-status ${promotion?.active ? 'published' : ''}`}><i />{promotion?.active ? 'PROMOCIÓN ACTIVA' : 'BORRADOR'}</span></div><div className="admin-promo-layout"><div className="admin-form-column"><section className="admin-form-section"><div className="admin-form-title"><span>01</span><div><h2>Configurá tu oferta</h2><p>Definí el beneficio y la cantidad necesaria.</p></div></div><div className="admin-promo-fields"><label>Descuento<div className="admin-input-suffix"><input type="number" min="1" max="90" disabled={isRemote} value={promoDraft.discount} onChange={(event) => setPromoDraft({ ...promoDraft, discount: Number(event.target.value) })} /><span>%</span></div></label><label>Compra mínima<div className="admin-input-suffix"><input type="number" min="2" disabled={isRemote} value={promoDraft.minimum} onChange={(event) => setPromoDraft({ ...promoDraft, minimum: Number(event.target.value) })} /><span>perfumes</span></div></label></div><label className="admin-field-label">Mensaje en el encabezado<input disabled={isRemote} value={promoDraft.message} onChange={(event) => setPromoDraft({ ...promoDraft, message: event.target.value })} placeholder="Ej. 10% llevando 2 perfumes" /></label></section><section className="admin-form-section admin-select-products"><div className="admin-form-title"><span>02</span><div><h2>Elegí los perfumes</h2><p>El precio con descuento se mostrará en cada producto seleccionado.</p></div></div><div className="admin-select-list">{catalog.map((item) => { const checked = promoDraft.productIds.includes(item.id); return <label key={item.id} className={`admin-select-row ${checked ? 'checked' : ''} ${isRemote ? 'is-disabled' : ''}`}><input type="checkbox" disabled={isRemote} checked={checked} onChange={() => { if (!isRemote) setPromoDraft({ ...promoDraft, productIds: checked ? promoDraft.productIds.filter((id) => id !== item.id) : [...promoDraft.productIds, item.id] }) }} /><span className="admin-checkmark"><Check size={12} aria-hidden="true" /></span><span className="admin-mini-art" style={{ background: item.color }}><span>{item.name.slice(0, 1)}</span></span><span className="admin-select-name"><strong>{item.name}</strong><small>{item.brand} · {item.volume} ml</small></span><span className="admin-select-prices"><s>{money(item.price)}</s><strong>{money(Math.round(item.price * (1 - promoDraft.discount / 100)))}</strong></span></label> })}</div></section></div><aside className="admin-promo-aside"><div className="admin-live-preview"><div className="admin-live-preview-label"><span><span className="admin-preview-line" /> VISTA PREVIA</span><span>TIENDA</span></div><div className="admin-live-banner"><Sparkles size={15} aria-hidden="true" /><strong>{promoDraft.message || `${promoDraft.discount}% llevando ${promoDraft.minimum} perfumes`}</strong><ArrowRight size={14} aria-hidden="true" /></div><div className="admin-live-product"><div className="admin-live-bottle" /><div><small>CAROLINA HERRERA</small><strong>La Bomba</strong><span><s>$134.000</s> $120.600</span></div></div><div className="admin-live-rule">Válido llevando {promoDraft.minimum} perfumes de la selección.</div></div><div className="admin-publish-card"><div><strong>{isRemote ? 'Guardado pendiente' : 'Publicá cuando quieras'}</strong><p>{isRemote ? 'Las promociones remotas se habilitarán en la próxima etapa.' : 'El aviso aparecerá arriba de la tienda y en los perfumes seleccionados.'}</p></div><button className={`admin-publish-toggle ${promoDraft.active ? 'active' : ''}`} role="switch" aria-checked={promoDraft.active} disabled={isRemote} onClick={() => { if (!isRemote) setPromoDraft({ ...promoDraft, active: !promoDraft.active }) }}><i /></button><button className="admin-primary admin-publish-button" disabled={isRemote} onClick={() => { if (isRemote) return; if (promoDraft.active && promoDraft.productIds.length === 0) { notice('Elegí al menos un perfume'); return } setPromotion(promoDraft.active ? promoDraft : { ...promoDraft, active: false }); notice(promoDraft.active ? 'Promoción publicada' : 'Promoción guardada como borrador') }}>{isRemote ? 'Guardado pendiente' : (promoDraft.active ? 'Publicar promoción' : 'Guardar borrador')} {!isRemote && <ArrowRight size={15} aria-hidden="true" />}</button></div></aside></div></section>}
    </main>
    {!isRemote && editing && <div className="admin-edit-backdrop" onMouseDown={(event) => { if (event.currentTarget === event.target) setEditing(null) }}><form className="admin-edit-drawer" onSubmit={savePerfume}><header><div><p className="admin-kicker">CATÁLOGO</p><h2>{catalog.some((item) => item.id === editing.id) ? 'Editar perfume' : 'Agregar perfume'}</h2></div><button type="button" className="admin-icon-button" onClick={() => setEditing(null)} aria-label="Cerrar"><X size={18} /></button></header><div className="admin-edit-scroll"><label className="admin-upload-box">{editing.imagePath ? <img src={editing.imagePath} alt="Vista previa del perfume" /> : <ImagePlus size={23} />}<strong>{editing.imagePath ? 'Imagen seleccionada' : 'Subí una foto del perfume'}</strong><small>JPG, PNG o WEBP</small><input type="file" accept="image/*" onChange={(event: ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onload = () => { if (typeof reader.result === 'string') setEditing((current) => current ? { ...current, imagePath: reader.result as string } : current) }; reader.readAsDataURL(file) } }} /></label><div className="admin-edit-fields"><label>Nombre<input required value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} /></label><label>Marca<input required value={editing.brand} onChange={(event) => setEditing({ ...editing, brand: event.target.value })} /></label><label>Precio<input type="number" min="0" value={editing.price} onChange={(event) => setEditing({ ...editing, price: Number(event.target.value) })} /></label><label>Volumen (ml)<input type="number" value={editing.volume} onChange={(event) => setEditing({ ...editing, volume: Number(event.target.value) })} /></label><label>Estado<select value={editing.state} onChange={(event) => setEditing({ ...editing, state: event.target.value as PerfumeState })}>{states.map((state) => <option key={state}>{state}</option>)}</select></label><label>Familia olfativa<input value={editing.tone} onChange={(event) => setEditing({ ...editing, tone: event.target.value })} /></label><label className="admin-edit-full">Descripción<textarea rows={3} value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} /></label><div className="admin-edit-full admin-accord-editor"><div className="admin-accord-heading"><div><strong>Acordes principales</strong><small>La intensidad y el color definen cada barra.</small></div><button type="button" onClick={() => setEditing({ ...editing, accords: [...(editing.accords ?? []), { name: '', intensity: 50, color: '#d1b36b' }] })}><CirclePlus size={15} /> Agregar acorde</button></div>{(editing.accords ?? []).map((accord, index) => <div className="admin-accord-row" key={`${editing.id}-${index}`}><input aria-label="Nombre del acorde" placeholder="Ej. Floral" value={accord.name} onChange={(event) => setEditing({ ...editing, accords: editing.accords?.map((row, i) => i === index ? { ...row, name: event.target.value } : row) })} /><input aria-label="Intensidad del acorde, entre 0 y 100" type="number" min="0" max="100" value={accord.intensity} onChange={(event) => setEditing({ ...editing, accords: editing.accords?.map((row, i) => i === index ? { ...row, intensity: Math.max(0, Math.min(100, Number(event.target.value))) } : row) })} /><div className="admin-accord-swatch"><input aria-label="Color de acorde" type="color" value={accord.color} onChange={(event) => setEditing({ ...editing, accords: editing.accords?.map((row, i) => i === index ? { ...row, color: event.target.value } : row) })} /><span>{accord.color}</span></div><button type="button" className="admin-icon-button" aria-label="Eliminar acorde" onClick={() => setEditing({ ...editing, accords: editing.accords?.filter((_, i) => i !== index) })}><Trash2 size={14} /></button><div className="admin-accord-sample"><i style={{ width: `${accord.intensity}%`, backgroundColor: accord.color }} /></div></div>)}</div></div></div><footer><button type="button" className="admin-cancel-button" onClick={() => setEditing(null)}>Cancelar</button><button className="admin-primary" type="submit">Guardar perfume <Check size={15} /></button></footer></form></div>}
    {toast && <div className="admin-toast" role="status" aria-live="polite"><Check size={15} aria-hidden="true" />{toast}</div>}
  </div>
}
