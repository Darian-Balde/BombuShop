import { useEffect, useRef } from 'react'
import { Trash2 } from 'lucide-react'
import type { Perfume } from '../../data/perfumes'

type Props = {
  perfume: Perfume | null
  deleting: boolean
  error: string
  onCancel: () => void
  onConfirm: (perfume: Perfume) => void
}

export default function ConfirmDeleteDialog({ perfume, deleting, error, onCancel, onConfirm }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (perfume && !dialog.open) {
      dialog.showModal()
    } else if (!perfume && dialog.open) {
      dialog.close()
    }
  }, [perfume])

  return (
    <dialog
      ref={dialogRef}
      className="admin-confirm-dialog"
      aria-labelledby="confirm-delete-title"
      onCancel={(event) => {
        if (deleting) {
          event.preventDefault()
          return
        }
        onCancel()
      }}
    >
      {perfume && (
        <>
          <p className="admin-kicker">Confirmar acción</p>
          <h1 id="confirm-delete-title">¿Eliminar {perfume.name}?</h1>
          <p>
            Esta acción quitará el perfume <strong>{perfume.name}</strong> ({perfume.brand} · {perfume.volume} ml) del
            catálogo y de cualquier promoción asociada.
          </p>
          {error && (
            <p className="admin-form-alert" role="alert" style={{ marginBottom: '16px' }}>
              {error}
            </p>
          )}
          <div className="admin-confirm-actions">
            <button type="button" className="admin-cancel-button" autoFocus disabled={deleting} onClick={onCancel}>
              Cancelar
            </button>
            <button
              type="button"
              className="admin-danger-solid"
              disabled={deleting}
              onClick={() => onConfirm(perfume)}
            >
              <Trash2 size={15} aria-hidden="true" />
              {deleting ? 'Eliminando…' : 'Eliminar perfume'}
            </button>
          </div>
        </>
      )}
    </dialog>
  )
}
