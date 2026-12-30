import { useEffect, useState } from 'react'
import { ArrowRight, Check, Sparkles } from 'lucide-react'
import type { Perfume, Promotion } from '../../data/perfumes'
import AdminThumb from './AdminThumb'

const money = (value: number) =>
  value.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })

type Props = {
  catalog: Perfume[]
  promotion: Promotion | null
  saving: boolean
  error: string
  onSavePromotion: (promotion: Promotion) => Promise<void>
}

export default function PromotionsView({ catalog, promotion, saving, error, onSavePromotion }: Props) {
  const defaultProductIds = catalog.slice(0, 2).map((item) => item.id)
  const [draft, setDraft] = useState<Promotion>(
    promotion ?? {
      active: false,
      discount: 10,
      minimum: 2,
      message: '10% llevando 2 perfumes',
      productIds: defaultProductIds,
    },
  )
  const [localError, setLocalError] = useState('')

  useEffect(() => {
    setDraft(
      promotion ?? {
        active: false,
        discount: 10,
        minimum: 2,
        message: '10% llevando 2 perfumes',
        productIds: catalog.slice(0, 2).map((item) => item.id),
      },
    )
    setLocalError('')
  }, [promotion, catalog])

  const discount = Number.isFinite(draft.discount) ? Math.max(1, Math.min(90, draft.discount)) : 10
  const minimum = Number.isFinite(draft.minimum) ? Math.max(2, draft.minimum) : 2
  const previewPerfume = catalog.find((item) => draft.productIds.includes(item.id)) ?? catalog[0]
  const displayError = localError || error

  const toggleProduct = (id: number) => {
    if (saving) return
    const exists = draft.productIds.includes(id)
    setDraft({
      ...draft,
      productIds: exists ? draft.productIds.filter((item) => item !== id) : [...draft.productIds, id],
    })
    if (localError) setLocalError('')
  }

  const handleSave = async () => {
    if (saving) return
    if (draft.active && draft.productIds.length === 0) {
      setLocalError('Elegí al menos un perfume para poder publicar la promoción.')
      return
    }
    setLocalError('')
    await onSavePromotion({
      ...draft,
      discount,
      minimum,
      message: draft.message.trim() || `${discount}% llevando ${minimum} perfumes`,
    })
  }

  return (
    <section className="admin-content admin-promotion-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-kicker">Campañas y beneficios</p>
          <h1>Promociones</h1>
          <p>Elegí los perfumes incluidos y configurá el anuncio superior de la vitrina.</p>
        </div>
        <span className={`admin-promo-status ${promotion?.active ? 'published' : ''}`}>
          <i aria-hidden="true" />
          {promotion?.active ? 'PROMOCIÓN ACTIVA' : 'BORRADOR'}
        </span>
      </div>

      <div className="admin-promo-layout">
        <div className="admin-form-column">
          <section className="admin-form-section">
            <div className="admin-form-title">
              <span>01</span>
              <div>
                <h2>Configurá tu oferta</h2>
                <p>Definí el porcentaje de descuento, la cantidad mínima y el texto visible.</p>
              </div>
            </div>

            <div className="admin-promo-fields">
              <label>
                Descuento (1% a 90%)
                <div className="admin-input-suffix">
                  <input
                    type="number"
                    min="1"
                    max="90"
                    disabled={saving}
                    value={draft.discount}
                    onChange={(event) => setDraft({ ...draft, discount: Number(event.target.value) })}
                  />
                  <span>%</span>
                </div>
              </label>

              <label>
                Compra mínima (desde 2)
                <div className="admin-input-suffix">
                  <input
                    type="number"
                    min="2"
                    disabled={saving}
                    value={draft.minimum}
                    onChange={(event) => setDraft({ ...draft, minimum: Number(event.target.value) })}
                  />
                  <span>perfumes</span>
                </div>
              </label>
            </div>

            <label className="admin-field-label">
              Mensaje en el encabezado
              <input
                disabled={saving}
                value={draft.message}
                onChange={(event) => setDraft({ ...draft, message: event.target.value })}
                placeholder="Ej. 10% llevando 2 perfumes"
              />
            </label>
          </section>

          <section className="admin-form-section admin-select-products">
            <div className="admin-form-title">
              <span>02</span>
              <div>
                <h2>Elegí los perfumes</h2>
                <p>El precio promocional se mostrará en cada producto seleccionado.</p>
              </div>
            </div>

            <div className="admin-select-actions">
              <span>{draft.productIds.length} seleccionados</span>
              <div style={{ display: 'flex', gap: '14px' }}>
                <button
                  type="button"
                  disabled={saving || catalog.length === 0}
                  onClick={() => setDraft({ ...draft, productIds: catalog.map((item) => item.id) })}
                >
                  Seleccionar todos
                </button>
                <button
                  type="button"
                  disabled={saving || draft.productIds.length === 0}
                  onClick={() => setDraft({ ...draft, productIds: [] })}
                >
                  Limpiar
                </button>
              </div>
            </div>

            <div className="admin-select-list">
              {catalog.map((item) => {
                const checked = draft.productIds.includes(item.id)
                return (
                  <label key={item.id} className={`admin-select-row ${checked ? 'checked' : ''}`}>
                    <input
                      type="checkbox"
                      disabled={saving}
                      checked={checked}
                      onChange={() => toggleProduct(item.id)}
                    />
                    <span className="admin-checkmark" aria-hidden="true">
                      <Check size={13} />
                    </span>
                    <AdminThumb perfume={item} />
                    <span className="admin-select-name">
                      <strong>{item.name}</strong>
                      <small>
                        {item.brand} · {item.volume} ml
                      </small>
                    </span>
                    <span className="admin-select-prices">
                      <s>{money(item.price)}</s>
                      <strong>{money(Math.round(item.price * (1 - discount / 100)))}</strong>
                    </span>
                  </label>
                )
              })}
            </div>
          </section>
        </div>

        <aside className="admin-promo-aside">
          <div className="admin-live-preview">
            <div className="admin-live-preview-label">
              <span>
                <span className="admin-preview-line" /> VISTA PREVIA
              </span>
              <span>TIENDA</span>
            </div>
            <div className="admin-live-banner">
              <Sparkles size={16} aria-hidden="true" />
              <strong>{draft.message || `${discount}% llevando ${minimum} perfumes`}</strong>
              <ArrowRight size={15} aria-hidden="true" />
            </div>
            {previewPerfume ? (
              <div className="admin-live-product">
                <div className="admin-live-bottle" />
                <div>
                  <small>{previewPerfume.brand.toUpperCase()}</small>
                  <strong>{previewPerfume.name}</strong>
                  <span>
                    <s>{money(previewPerfume.price)}</s>
                    {money(Math.round(previewPerfume.price * (1 - discount / 100)))}
                  </span>
                </div>
              </div>
            ) : (
              <div className="admin-live-product">
                <div className="admin-live-bottle" />
                <div>
                  <small>EJEMPLO DE CATÁLOGO</small>
                  <strong>Fragancia seleccionada</strong>
                  <span>
                    <s>$120.000</s> {money(Math.round(120000 * (1 - discount / 100)))}
                  </span>
                </div>
              </div>
            )}
            <div className="admin-live-rule">Válido llevando {minimum} perfumes de la selección.</div>
          </div>

          <div className="admin-publish-card">
            <div className="admin-publish-row">
              <div>
                <strong>{draft.active ? 'Promoción visible en vitrina' : 'Guardar como borrador'}</strong>
                <p>
                  {draft.active
                    ? 'Se mostrará en la franja superior y en los perfumes elegidos.'
                    : 'Activá el interruptor para publicar la promoción en la tienda.'}
                </p>
              </div>
              <button
                type="button"
                className={`admin-publish-toggle ${draft.active ? 'active' : ''}`}
                role="switch"
                aria-checked={draft.active}
                aria-label="Activar promoción en la tienda"
                disabled={saving}
                onClick={() => setDraft({ ...draft, active: !draft.active })}
              >
                <i />
              </button>
            </div>

            {displayError && (
              <p className="admin-form-alert" role="alert">
                {displayError}
              </p>
            )}

            <button
              type="button"
              className="admin-primary admin-publish-button"
              disabled={saving}
              onClick={handleSave}
            >
              {saving ? 'Guardando…' : draft.active ? 'Publicar promoción' : 'Guardar borrador'}
              {!saving && <ArrowRight size={16} aria-hidden="true" />}
            </button>
          </div>
        </aside>
      </div>
    </section>
  )
}
