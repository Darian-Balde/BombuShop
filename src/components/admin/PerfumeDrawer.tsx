import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Check, CirclePlus, ImagePlus, Trash2, Upload, X } from 'lucide-react'
import {
  PERFUME_GENDERS,
  PERFUME_MOMENTS,
  PERFUME_OCCASIONS,
  PERFUME_SEASONS,
  type Perfume,
  type PerfumeGender,
  type PerfumeState,
} from '../../data/perfumes'

const STATES: PerfumeState[] = ['Disponible', 'Sin stock', 'En camino', 'Próximamente']
const BOTTLES: { value: Perfume['bottle']; label: string }[] = [
  { value: 'round', label: 'Clásico redondeado' },
  { value: 'square', label: 'Rectangular' },
  { value: 'tall', label: 'Estilizado alto' },
]

function toggleOption<T>(values: T[] | undefined, value: T): T[] {
  const current = values ?? []
  return current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
}

function TagToggleGroup<T extends string>({
  label,
  options,
  selected,
  disabled,
  onToggle,
}: {
  label: string
  options: T[]
  selected: T[]
  disabled: boolean
  onToggle: (value: T) => void
}) {
  return (
    <div className="admin-tag-group">
      <span className="admin-tag-group-label">{label}</span>
      <div className="admin-tag-options">
        {options.map((option) => {
          const active = selected.includes(option)
          return (
            <button
              key={option}
              type="button"
              className={`admin-tag-toggle ${active ? 'selected' : ''}`}
              aria-pressed={active}
              disabled={disabled}
              onClick={() => onToggle(option)}
            >
              {option}
            </button>
          )
        })}
      </div>
    </div>
  )
}

type Props = {
  perfume: Perfume | null
  isNew: boolean
  isRemote: boolean
  saving: boolean
  error: string
  onClose: () => void
  onSave: (perfume: Perfume) => Promise<void>
  onRequestDelete?: (perfume: Perfume) => void
  onUploadImage?: (file: File) => Promise<string>
}

export default function PerfumeDrawer({
  perfume,
  isNew,
  isRemote,
  saving,
  error,
  onClose,
  onSave,
  onRequestDelete,
  onUploadImage,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressedOutsideRef = useRef(false)
  const [draft, setDraft] = useState<Perfume | null>(perfume)
  const [uploading, setUploading] = useState(false)
  const [localError, setLocalError] = useState('')

  useEffect(() => {
    setDraft(perfume ? { ...perfume, accords: perfume.accords?.map((item) => ({ ...item })) ?? [] } : null)
    setLocalError('')
    setUploading(false)
  }, [perfume])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (perfume && !dialog.open) {
      dialog.showModal()
    } else if (!perfume && dialog.open) {
      dialog.close()
    }
  }, [perfume])

  const busy = saving || uploading
  const displayError = localError || error

  const handleImageFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setLocalError('')
    if (isRemote && onUploadImage) {
      setUploading(true)
      try {
        const publicUrl = await onUploadImage(file)
        setDraft((current) => (current ? { ...current, imagePath: publicUrl } : current))
      } catch (uploadErr) {
        setLocalError(uploadErr instanceof Error ? uploadErr.message : 'No se pudo subir la imagen.')
      } finally {
        setUploading(false)
      }
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((current) => (current ? { ...current, imagePath: reader.result as string } : current))
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft || busy) return
    if (!draft.name.trim() || !draft.brand.trim()) {
      setLocalError('Completá el nombre y la marca del perfume.')
      return
    }
    if (!Number.isFinite(draft.price) || draft.price < 0) {
      setLocalError('Ingresá un precio válido.')
      return
    }
    if (!Number.isFinite(draft.volume) || draft.volume <= 0) {
      setLocalError('El volumen debe ser mayor a 0 ml.')
      return
    }

    const cleanedAccords = (draft.accords ?? [])
      .filter((item) => item.name.trim().length > 0)
      .map((item) => ({
        name: item.name.trim(),
        intensity: Math.max(0, Math.min(100, Math.round(item.intensity))),
        color: item.color || '#d1b36b',
      }))

    setLocalError('')
    await onSave({
      ...draft,
      accords: cleanedAccords,
    })
  }

  const isPointerOutside = (clientX: number, clientY: number) => {
    const dialog = dialogRef.current
    if (!dialog) return false
    const rect = dialog.getBoundingClientRect()
    return clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom
  }

  return (
    <dialog
      ref={dialogRef}
      className="admin-dialog-drawer"
      aria-labelledby="drawer-perfume-title"
      onCancel={(event) => {
        if (busy) {
          event.preventDefault()
          return
        }
        onClose()
      }}
      onPointerDown={(event) => {
        pressedOutsideRef.current = isPointerOutside(event.clientX, event.clientY)
      }}
      onPointerUp={(event) => {
        if (!busy && pressedOutsideRef.current && isPointerOutside(event.clientX, event.clientY)) {
          onClose()
        }
        pressedOutsideRef.current = false
      }}
    >
      {draft && (
        <form className="admin-drawer-form" onSubmit={handleSubmit}>
          <header className="admin-drawer-header">
            <div>
              <p className="admin-kicker">Catálogo</p>
              <h1 id="drawer-perfume-title">{isNew ? 'Agregar perfume' : `Editar · ${draft.name || 'Perfume'}`}</h1>
            </div>
            <button
              type="button"
              className="admin-icon-button"
              onClick={() => !busy && onClose()}
              disabled={busy}
              aria-label="Cerrar editor"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </header>

          <div className="admin-edit-scroll">
            <div className="admin-upload-panel">
              {draft.imagePath ? (
                <div className="admin-upload-preview">
                  <img src={draft.imagePath} alt={`Vista previa de ${draft.name || 'perfume'}`} />
                  <div style={{ display: 'grid', gap: '8px', flex: 1 }}>
                    <strong style={{ fontSize: '14px' }}>
                      {uploading ? 'Subiendo imagen al bucket Perfumes…' : 'Imagen del producto'}
                    </strong>
                    <div className="admin-upload-preview-actions">
                      <label className="admin-secondary-button admin-upload-trigger">
                        <Upload size={15} aria-hidden="true" />
                        {uploading ? 'Subiendo…' : 'Cambiar foto'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          disabled={busy}
                          onChange={handleImageFile}
                        />
                      </label>
                      <button
                        type="button"
                        className="admin-cancel-button"
                        disabled={busy}
                        onClick={() => setDraft({ ...draft, imagePath: '' })}
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <label className="admin-upload-box">
                  <ImagePlus size={26} aria-hidden="true" />
                  <strong>{uploading ? 'Subiendo imagen a Supabase…' : 'Subí una foto del perfume'}</strong>
                  <small>
                    {isRemote
                      ? 'Se guardará en el bucket Perfumes (JPG, PNG, WEBP o AVIF · máx. 5 MB)'
                      : 'JPG, PNG o WEBP'}
                  </small>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    disabled={busy}
                    onChange={handleImageFile}
                  />
                </label>
              )}

              <label className="admin-field-label">
                Ruta o URL de imagen (opcional)
                <input
                  type="text"
                  placeholder="/catalogo/mi-perfume.jpg o https://..."
                  value={draft.imagePath ?? ''}
                  disabled={busy}
                  onChange={(event) => setDraft({ ...draft, imagePath: event.target.value })}
                />
              </label>
            </div>

            <div className="admin-edit-fields">
              <label>
                Nombre
                <input
                  required
                  autoFocus={isNew}
                  disabled={busy}
                  value={draft.name}
                  onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                />
              </label>

              <label>
                Marca
                <input
                  required
                  disabled={busy}
                  value={draft.brand}
                  onChange={(event) => setDraft({ ...draft, brand: event.target.value })}
                />
              </label>

              <label>
                Precio (ARS)
                <input
                  type="number"
                  min="0"
                  step="100"
                  required
                  disabled={busy}
                  value={draft.price}
                  onChange={(event) => setDraft({ ...draft, price: Number(event.target.value) })}
                />
              </label>

              <label>
                Volumen (ml)
                <input
                  type="number"
                  min="1"
                  required
                  disabled={busy}
                  value={draft.volume}
                  onChange={(event) => setDraft({ ...draft, volume: Number(event.target.value) })}
                />
              </label>

              <label>
                Estado
                <select
                  disabled={busy}
                  value={draft.state}
                  onChange={(event) => setDraft({ ...draft, state: event.target.value as PerfumeState })}
                >
                  {STATES.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Familia olfativa
                <input
                  disabled={busy}
                  placeholder="Ej. Floral, Amaderado, Marino"
                  value={draft.tone}
                  onChange={(event) => setDraft({ ...draft, tone: event.target.value })}
                />
              </label>

              <label>
                Género
                <select
                  disabled={busy}
                  value={draft.gender ?? ''}
                  onChange={(event) => setDraft({ ...draft, gender: (event.target.value || null) as PerfumeGender | null })}
                >
                  <option value="">Sin definir</option>
                  {PERFUME_GENDERS.map((gender) => (
                    <option key={gender} value={gender}>
                      {gender}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Presentación (opcional)
                <input
                  disabled={busy}
                  placeholder="Ej. Eau de Parfum, Parfum"
                  value={draft.audience ?? ''}
                  onChange={(event) => setDraft({ ...draft, audience: event.target.value })}
                />
              </label>

              <div className="admin-edit-full admin-tag-editor">
                <strong>Etiquetas para filtrar</strong>
                <small>Se muestran en el detalle y en los filtros del catálogo.</small>
                <TagToggleGroup
                  label="Estación del año"
                  options={PERFUME_SEASONS}
                  selected={draft.seasons ?? []}
                  disabled={busy}
                  onToggle={(value) => setDraft((current) => (current ? { ...current, seasons: toggleOption(current.seasons, value) } : current))}
                />
                <TagToggleGroup
                  label="Momento del día"
                  options={PERFUME_MOMENTS}
                  selected={draft.moments ?? []}
                  disabled={busy}
                  onToggle={(value) => setDraft((current) => (current ? { ...current, moments: toggleOption(current.moments, value) } : current))}
                />
                <TagToggleGroup
                  label="Ocasión"
                  options={PERFUME_OCCASIONS}
                  selected={draft.occasions ?? []}
                  disabled={busy}
                  onToggle={(value) => setDraft((current) => (current ? { ...current, occasions: toggleOption(current.occasions, value) } : current))}
                />
              </div>

              <label>
                Orden destacado (opcional)
                <input
                  type="number"
                  min="1"
                  disabled={busy}
                  placeholder="Ej. 1, 2, 3…"
                  value={draft.featuredPosition ?? ''}
                  onChange={(event) => {
                    const raw = event.target.value.trim()
                    setDraft({ ...draft, featuredPosition: raw ? Math.max(1, Math.round(Number(raw))) : null })
                  }}
                />
              </label>

              <label>
                Frasco ilustrado (si no hay foto)
                <select
                  disabled={busy}
                  value={draft.bottle}
                  onChange={(event) => setDraft({ ...draft, bottle: event.target.value as Perfume['bottle'] })}
                >
                  {BOTTLES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Color principal
                <div className="admin-color-field">
                  <input
                    type="color"
                    disabled={busy}
                    value={draft.color || '#c8aa73'}
                    onChange={(event) => setDraft({ ...draft, color: event.target.value })}
                  />
                  <span>{draft.color || '#c8aa73'}</span>
                </div>
              </label>

              <label className="admin-edit-full">
                Notas olfativas
                <input
                  disabled={busy}
                  placeholder="Ej. Bergamota · Jazmín · Sándalo"
                  value={draft.notes}
                  onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
                />
              </label>

              <label className="admin-edit-full">
                Descripción
                <textarea
                  rows={3}
                  disabled={busy}
                  value={draft.description}
                  onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                />
              </label>

              <label className="admin-edit-full">
                Fuente de ficha olfativa (opcional)
                <input
                  type="url"
                  disabled={busy}
                  placeholder="https://..."
                  value={draft.sourceUrl ?? ''}
                  onChange={(event) => setDraft({ ...draft, sourceUrl: event.target.value })}
                />
              </label>

              <div className="admin-edit-full admin-accord-editor">
                <div className="admin-accord-heading">
                  <div>
                    <strong>Acordes principales</strong>
                    <small>La intensidad (0–100) y el color definen cada barra en el detalle.</small>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        accords: [...(draft.accords ?? []), { name: '', intensity: 60, color: '#d1b36b' }],
                      })
                    }
                  >
                    <CirclePlus size={15} aria-hidden="true" />
                    Agregar acorde
                  </button>
                </div>

                {(draft.accords ?? []).map((accord, index) => (
                  <div className="admin-accord-row" key={`${draft.id}-${index}`}>
                    <input
                      aria-label="Nombre del acorde"
                      placeholder="Ej. Floral"
                      disabled={busy}
                      value={accord.name}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          accords: draft.accords?.map((row, i) =>
                            i === index ? { ...row, name: event.target.value } : row,
                          ),
                        })
                      }
                    />
                    <input
                      aria-label="Intensidad del acorde entre 0 y 100"
                      type="number"
                      min="0"
                      max="100"
                      disabled={busy}
                      value={accord.intensity}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          accords: draft.accords?.map((row, i) =>
                            i === index
                              ? { ...row, intensity: Math.max(0, Math.min(100, Number(event.target.value))) }
                              : row,
                          ),
                        })
                      }
                    />
                    <div className="admin-accord-swatch">
                      <input
                        aria-label="Color del acorde"
                        type="color"
                        disabled={busy}
                        value={accord.color}
                        onChange={(event) =>
                          setDraft({
                            ...draft,
                            accords: draft.accords?.map((row, i) =>
                              i === index ? { ...row, color: event.target.value } : row,
                            ),
                          })
                        }
                      />
                      <span>{accord.color}</span>
                    </div>
                    <button
                      type="button"
                      className="admin-icon-button is-danger"
                      aria-label="Eliminar acorde"
                      disabled={busy}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          accords: draft.accords?.filter((_, i) => i !== index),
                        })
                      }
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                    <div className="admin-accord-sample">
                      <i style={{ width: `${accord.intensity}%`, backgroundColor: accord.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {displayError && (
              <p className="admin-form-alert" role="alert">
                {displayError}
              </p>
            )}
          </div>

          <footer className="admin-drawer-footer">
            {!isNew && onRequestDelete && (
              <button
                type="button"
                className="admin-danger-button"
                disabled={busy}
                onClick={() => onRequestDelete(draft)}
              >
                <Trash2 size={15} aria-hidden="true" />
                Eliminar
              </button>
            )}
            <div className="admin-drawer-footer-right">
              <button type="button" className="admin-cancel-button" disabled={busy} onClick={onClose}>
                Cancelar
              </button>
              <button className="admin-primary" type="submit" disabled={busy}>
                <Check size={16} aria-hidden="true" />
                {saving ? 'Guardando…' : uploading ? 'Esperando imagen…' : 'Guardar perfume'}
              </button>
            </div>
          </footer>
        </form>
      )}
    </dialog>
  )
}
