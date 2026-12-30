import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownRight,
  ArrowRight,
  Check,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Package,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react'
import type { Perfume, PerfumeState, Promotion } from '../data/perfumes'
import {
  createRemotePerfume,
  deleteRemotePerfume,
  saveRemotePromotion,
  updateRemotePerfume,
  updateRemotePerfumeState,
  uploadPerfumeImage,
} from '../data/supabaseCatalog'
import AdminLogin from './admin/AdminLogin'
import AdminThumb from './admin/AdminThumb'
import ConfirmDeleteDialog from './admin/ConfirmDeleteDialog'
import PerfumeDrawer from './admin/PerfumeDrawer'
import PromotionsView from './admin/PromotionsView'

export type { Promotion }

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

const STATES: PerfumeState[] = ['Disponible', 'Sin stock', 'En camino', 'Próximamente']
const STATUS_CLASS: Record<PerfumeState, string> = {
  Disponible: 'available',
  'Sin stock': 'out-of-stock',
  'En camino': 'incoming',
  Próximamente: 'soon',
}

const blankPerfume = (): Perfume => ({
  id: -Date.now(),
  name: '',
  brand: '',
  volume: 100,
  tone: 'Floral',
  state: 'Disponible',
  price: 0,
  notes: '',
  description: '',
  color: '#c8aa73',
  accent: '#28251f',
  bottle: 'round',
  featuredPosition: null,
  accords: [],
})

const money = (value: number) =>
  value.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })

function sortRemoteCatalog(items: Perfume[]): Perfume[] {
  return [...items].sort((a, b) => {
    const posA = a.featuredPosition ?? Number.MAX_SAFE_INTEGER
    const posB = b.featuredPosition ?? Number.MAX_SAFE_INTEGER
    if (posA !== posB) return posA - posB
    return a.id - b.id
  })
}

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

  const [signingOut, setSigningOut] = useState(false)
  const [section, setSection] = useState<'overview' | 'products' | 'promotion'>('overview')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<{ perfume: Perfume; isNew: boolean } | null>(null)
  const [savingPerfume, setSavingPerfume] = useState(false)
  const [drawerError, setDrawerError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<Perfume | null>(null)
  const [deletingPerfume, setDeletingPerfume] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [updatingStateIds, setUpdatingStateIds] = useState<number[]>([])
  const [savingPromo, setSavingPromo] = useState(false)
  const [promoError, setPromoError] = useState('')
  const [actionError, setActionError] = useState('')
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (isRemote && remoteAuthenticated) {
      setEditing(null)
      setConfirmDelete(null)
      setActionError('')
    }
  }, [isRemote, remoteAuthenticated])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  const visibleCatalog = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('es')
    if (!q) return catalog
    return catalog.filter((item) =>
      `${item.name} ${item.brand} ${item.tone}`.toLocaleLowerCase('es').includes(q),
    )
  }, [catalog, search])

  const authenticated = isRemote ? remoteAuthenticated : demoAuthenticated

  if (!authenticated) {
    return (
      <AdminLogin
        isRemote={isRemote}
        demoUser={demoUser}
        demoPassword={demoPassword}
        initialError={isRemote ? remoteAuthError : ''}
        onExit={onExit}
        onSubmitRemote={onRemoteSignIn}
        onSubmitDemo={(username, password) => {
          const valid = username === demoUser && password === demoPassword
          setDemoAuthenticated(valid)
          return valid ? null : 'Usuario o contraseña incorrectos.'
        }}
      />
    )
  }

  const nav = [
    { id: 'overview' as const, label: 'Resumen', icon: LayoutDashboard },
    { id: 'products' as const, label: 'Perfumes', icon: Package },
    { id: 'promotion' as const, label: 'Promociones', icon: Megaphone },
  ]

  const openCreatePerfume = () => {
    setDrawerError('')
    setEditing({ perfume: blankPerfume(), isNew: true })
  }

  const openEditPerfume = (item: Perfume) => {
    setDrawerError('')
    setEditing({
      perfume: { ...item, accords: item.accords?.map((accord) => ({ ...accord })) ?? [] },
      isNew: false,
    })
  }

  const handleSavePerfume = async (perfume: Perfume) => {
    if (!editing || savingPerfume) return
    setDrawerError('')
    setActionError('')

    if (!isRemote) {
      if (editing.isNew) {
        const localPerfume = { ...perfume, id: Date.now() }
        setCatalog([localPerfume, ...catalog])
      } else {
        setCatalog(catalog.map((item) => (item.id === perfume.id ? perfume : item)))
      }
      setEditing(null)
      setToast('Perfume guardado en la demo')
      return
    }

    setSavingPerfume(true)
    try {
      const saved = editing.isNew
        ? await createRemotePerfume(perfume)
        : await updateRemotePerfume(perfume)
      const next = editing.isNew
        ? [saved, ...catalog]
        : catalog.map((item) => (item.id === saved.id ? saved : item))
      setCatalog(sortRemoteCatalog(next))
      setEditing(null)
      setToast(editing.isNew ? 'Perfume agregado al catálogo' : 'Perfume actualizado')
    } catch (error) {
      setDrawerError(error instanceof Error ? error.message : 'No se pudo guardar el perfume.')
    } finally {
      setSavingPerfume(false)
    }
  }

  const handleStateChange = async (item: Perfume, nextState: PerfumeState) => {
    if (nextState === item.state) return
    setActionError('')

    if (!isRemote) {
      setCatalog(catalog.map((row) => (row.id === item.id ? { ...row, state: nextState } : row)))
      setToast(`${item.name}: ${nextState}`)
      return
    }

    setUpdatingStateIds((ids) => [...ids, item.id])
    try {
      const saved = await updateRemotePerfumeState(item.id, nextState)
      setCatalog(catalog.map((row) => (row.id === saved.id ? saved : row)))
      setToast(`${saved.name}: ${saved.state}`)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo actualizar el estado.')
    } finally {
      setUpdatingStateIds((ids) => ids.filter((id) => id !== item.id))
    }
  }

  const handleConfirmDelete = async (target: Perfume) => {
    if (deletingPerfume) return
    setDeleteError('')
    setActionError('')

    if (isRemote) {
      setDeletingPerfume(true)
      try {
        await deleteRemotePerfume(target.id)
      } catch (error) {
        setDeleteError(error instanceof Error ? error.message : 'No se pudo eliminar el perfume.')
        setDeletingPerfume(false)
        return
      }
      setDeletingPerfume(false)
    }

    setCatalog(catalog.filter((item) => item.id !== target.id))
    if (promotion?.productIds.includes(target.id)) {
      setPromotion({
        ...promotion,
        productIds: promotion.productIds.filter((id) => id !== target.id),
      })
    }
    setConfirmDelete(null)
    if (editing?.perfume.id === target.id) setEditing(null)
    setToast(isRemote ? 'Perfume eliminado del catálogo' : 'Perfume eliminado de la demo')
  }

  const handleSavePromotion = async (nextPromotion: Promotion) => {
    if (savingPromo) return
    setPromoError('')
    setActionError('')

    if (!isRemote) {
      setPromotion(nextPromotion)
      setToast(nextPromotion.active ? 'Promoción publicada' : 'Promoción guardada como borrador')
      return
    }

    setSavingPromo(true)
    try {
      const saved = await saveRemotePromotion(nextPromotion)
      setPromotion(saved)
      setToast(saved.active ? 'Promoción publicada en la tienda' : 'Borrador de promoción guardado')
    } catch (error) {
      setPromoError(error instanceof Error ? error.message : 'No se pudo guardar la promoción.')
    } finally {
      setSavingPromo(false)
    }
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

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a
          className="admin-side-brand"
          href="/"
          onClick={(event) => {
            event.preventDefault()
            onExit()
          }}
        >
          BOMBU<span>.SHOP</span>
        </a>
        <div className="admin-side-label">GESTIÓN DE TIENDA</div>
        <nav aria-label="Secciones del panel">
          {nav.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                className={section === item.id ? 'active' : ''}
                aria-current={section === item.id ? 'page' : undefined}
                onClick={() => setSection(item.id)}
              >
                <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                {item.label}
                {item.id === 'promotion' && promotion?.active && <i className="admin-nav-live" aria-hidden="true" />}
              </button>
            )
          })}
        </nav>

        <div className="admin-side-bottom">
          <div className="admin-profile">
            <span className="admin-avatar" aria-hidden="true">
              B
            </span>
            <div>
              <strong>Administración</strong>
              <small>{isRemote ? remoteUserEmail || 'Sesión remota' : 'BombuShop · Jujuy'}</small>
            </div>
          </div>
          <button type="button" className="admin-logout" onClick={handleLogout} disabled={signingOut}>
            <LogOut size={16} aria-hidden="true" />
            {signingOut ? 'Cerrando…' : 'Cerrar sesión'}
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb">
            Panel <span>/</span> <strong>{nav.find((item) => item.id === section)?.label}</strong>
          </div>
          <div className="admin-top-actions">
            <span className={`admin-demo-state ${isRemote ? 'is-remote' : ''}`}>
              <i aria-hidden="true" />
              {isRemote ? 'SUPABASE CONECTADO' : 'DEMO LOCAL'}
            </span>
            <button type="button" className="admin-mobile-logout" onClick={handleLogout} disabled={signingOut}>
              <LogOut size={15} aria-hidden="true" />
              {signingOut ? 'Cerrando…' : 'Salir'}
            </button>
            <button type="button" className="admin-store-link" onClick={onExit}>
              Ver tienda <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </header>

        {((isRemote && remoteAuthError) || actionError) && (
          <div className="admin-remote-error" role="alert" aria-live="polite">
            {actionError || remoteAuthError}
          </div>
        )}

        {section === 'overview' && (
          <section className="admin-content">
            <div className="admin-page-heading">
              <div>
                <p className="admin-kicker">Tu espacio, en orden</p>
                <h1>Buen día.</h1>
                <p>Resumen rápido de tu catálogo, disponibilidad y promociones activas.</p>
              </div>
              <button
                type="button"
                className="admin-primary"
                onClick={() => {
                  setSection('products')
                  openCreatePerfume()
                }}
              >
                <Plus size={17} aria-hidden="true" />
                Agregar perfume
              </button>
            </div>

            <div className="admin-stats">
              <article>
                <span>Perfumes en catálogo</span>
                <strong>{catalog.length}</strong>
                <small>
                  <Package size={15} aria-hidden="true" /> Productos cargados
                </small>
              </article>
              <article>
                <span>Disponibles</span>
                <strong>{catalog.filter((item) => item.state === 'Disponible').length}</strong>
                <small className="admin-stat-good">
                  <i aria-hidden="true" /> Listos para consulta
                </small>
              </article>
              <article>
                <span>Promoción</span>
                <strong>{promotion?.active ? `${promotion.discount}%` : '—'}</strong>
                <small>{promotion?.active ? 'Activa en la tienda' : 'Sin promoción activa'}</small>
              </article>
            </div>

            <div className="admin-overview-grid">
              <section className="admin-panel-block">
                <div className="admin-block-heading">
                  <div>
                    <h2>Perfumes recientes</h2>
                    <p>Un vistazo rápido a tu selección actual.</p>
                  </div>
                  <button type="button" onClick={() => setSection('products')}>
                    Ver catálogo <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>

                <div className="admin-mini-list">
                  {catalog.slice(0, 5).map((item) => (
                    <div className="admin-mini-row" key={item.id}>
                      <AdminThumb perfume={item} />
                      <div className="admin-mini-name">
                        <strong>{item.name}</strong>
                        <small>
                          {item.brand} · {item.volume} ml
                        </small>
                      </div>
                      <span className={`admin-state-pill ${STATUS_CLASS[item.state]}`}>
                        <i aria-hidden="true" />
                        {item.state}
                      </span>
                      <strong className="admin-mini-price">{money(item.price)}</strong>
                    </div>
                  ))}
                  {catalog.length === 0 && (
                    <p style={{ color: 'var(--adm-muted)', margin: '12px 0 0' }}>
                      Todavía no hay perfumes cargados en el catálogo.
                    </p>
                  )}
                </div>
              </section>

              <section className="admin-promo-preview">
                <div className="admin-promo-preview-top">
                  <span>
                    <Megaphone size={15} aria-hidden="true" /> VITRINA · ANUNCIO
                  </span>
                  <span className={promotion?.active ? 'admin-on' : ''}>
                    <i aria-hidden="true" />
                    {promotion?.active ? 'PUBLICADO' : 'INACTIVO'}
                  </span>
                </div>
                <div className="admin-promo-preview-copy">
                  <Sparkles size={20} aria-hidden="true" />
                  <h2>{promotion?.active ? promotion.message : 'Tu próxima promoción empieza acá.'}</h2>
                  <p>
                    {promotion?.active
                      ? `${promotion.discount}% de descuento · llevando ${promotion.minimum} productos seleccionados`
                      : 'Creá una oferta y anunciala en la parte superior de tu tienda.'}
                  </p>
                  <button type="button" onClick={() => setSection('promotion')}>
                    {promotion?.active ? 'Editar promoción' : 'Ir a promociones'} <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
                <div className="admin-promo-preview-foot">
                  <span>
                    <span className="admin-preview-line" /> BOMBU.SHOP
                  </span>
                  <ArrowDownRight size={17} aria-hidden="true" />
                </div>
              </section>
            </div>
          </section>
        )}

        {section === 'products' && (
          <section className="admin-content">
            <div className="admin-page-heading">
              <div>
                <p className="admin-kicker">Tu selección</p>
                <h1>Perfumes</h1>
                <p>Agregá fragancias, actualizá precios o estados y mantené el catálogo al día.</p>
              </div>
              <button type="button" className="admin-primary" onClick={openCreatePerfume}>
                <Plus size={17} aria-hidden="true" />
                Agregar perfume
              </button>
            </div>

            <search className="admin-table-tools">
              <label>
                <Search size={18} aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Buscar por perfume, marca o familia olfativa"
                  aria-label="Buscar por perfume, marca o familia olfativa"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>
              <span>{visibleCatalog.length} PERFUMES</span>
            </search>

            <div className="admin-table-wrap" role="region" aria-label="Listado de perfumes" tabIndex={0}>
              <table className="admin-products-table">
                <thead>
                  <tr>
                    <th>PERFUME</th>
                    <th>PRECIO</th>
                    <th>ESTADO</th>
                    <th>ACORDES</th>
                    <th style={{ textAlign: 'right' }}>ACCIONES</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleCatalog.map((item) => {
                    const updatingState = updatingStateIds.includes(item.id)
                    return (
                      <tr key={item.id}>
                        <td>
                          <div className="admin-table-product">
                            <AdminThumb perfume={item} />
                            <div>
                              <strong>{item.name}</strong>
                              <small>
                                {item.brand} · {item.volume} ml · {item.tone}
                              </small>
                              {item.featuredPosition && (
                                <span className="admin-featured-tag">Destacado #{item.featuredPosition}</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td data-label="Precio">
                          <strong>{money(item.price)}</strong>
                        </td>
                        <td data-label="Estado">
                          <select
                            className="admin-status-select"
                            aria-label={`Estado de ${item.name}`}
                            disabled={updatingState}
                            value={item.state}
                            onChange={(event) => handleStateChange(item, event.target.value as PerfumeState)}
                          >
                            {STATES.map((state) => (
                              <option key={state} value={state}>
                                {state}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td data-label="Acordes">{item.accords?.length ?? 0} acordes</td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="admin-icon-button"
                              aria-label={`Editar ${item.name}`}
                              title={`Editar ${item.name}`}
                              onClick={() => openEditPerfume(item)}
                            >
                              <Pencil size={16} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="admin-icon-button is-danger"
                              aria-label={`Eliminar ${item.name}`}
                              title={`Eliminar ${item.name}`}
                              onClick={() => {
                                setDeleteError('')
                                setConfirmDelete(item)
                              }}
                            >
                              <Trash2 size={16} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {visibleCatalog.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--adm-muted)' }}>
                        No encontramos perfumes que coincidan con «{search}».
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {section === 'promotion' && (
          <PromotionsView
            catalog={catalog}
            promotion={promotion}
            saving={savingPromo}
            error={promoError}
            onSavePromotion={handleSavePromotion}
          />
        )}
      </main>

      <PerfumeDrawer
        perfume={editing?.perfume ?? null}
        isNew={editing?.isNew ?? false}
        isRemote={isRemote}
        saving={savingPerfume}
        error={drawerError}
        onClose={() => setEditing(null)}
        onSave={handleSavePerfume}
        onRequestDelete={(target) => {
          setDeleteError('')
          setConfirmDelete(target)
        }}
        onUploadImage={isRemote ? uploadPerfumeImage : undefined}
      />

      <ConfirmDeleteDialog
        perfume={confirmDelete}
        deleting={deletingPerfume}
        error={deleteError}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {toast && (
        <div className="admin-toast" role="status" aria-live="polite">
          <Check size={16} aria-hidden="true" />
          {toast}
        </div>
      )}
    </div>
  )
}
