import type { Perfume } from '../../data/perfumes'

type Props = {
  perfume: Pick<Perfume, 'name' | 'imagePath' | 'color'>
  className?: string
}

export default function AdminThumb({ perfume, className = '' }: Props) {
  return (
    <div
      className={`admin-mini-art ${className}`.trim()}
      style={perfume.imagePath ? undefined : { background: perfume.color || '#1c1a15' }}
      aria-hidden="true"
    >
      {perfume.imagePath ? (
        <img src={perfume.imagePath} alt="" loading="lazy" />
      ) : (
        <span>{(perfume.name || 'B').slice(0, 1).toUpperCase()}</span>
      )}
    </div>
  )
}
