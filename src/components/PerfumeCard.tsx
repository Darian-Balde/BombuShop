import { ArrowUpRight } from 'lucide-react'
import type { Perfume } from '../data/perfumes'
import PerfumeArtwork from './PerfumeArtwork'

const statusClass: Record<string, string> = {
  Disponible: 'available', 'Sin stock': 'out-of-stock', 'En camino': 'incoming', Próximamente: 'soon',
}

export default function PerfumeCard({ perfume, onOpen, salePrice }: { perfume: Perfume; onOpen: (perfume: Perfume) => void; salePrice?: number }) {
  return <article className="product-card">
    <button className="product-art-button" onClick={() => onOpen(perfume)} aria-label={`Ver detalles de ${perfume.name}`}>
      <PerfumeArtwork perfume={perfume} />
      <span className={`status ${statusClass[perfume.state]}`}><i />{perfume.state}</span>
      {perfume.gender && <span className={`gender-badge gender-${perfume.gender.toLowerCase()}`}>{perfume.gender}</span>}
      <span className="view-product"><ArrowUpRight size={16} strokeWidth={1.7} /></span>
    </button>
    <div className="product-copy">
      <div className="product-heading"><div><p className="product-brand">{perfume.brand}</p><h3>{perfume.name}</h3></div><span className="product-volume">{perfume.volume} ml</span></div>
      <div className="product-bottom"><span className="tone-label">{perfume.tone}</span><span className="product-price"><strong className={salePrice ? 'sale-price' : ''}>{(salePrice ?? perfume.price).toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })}</strong>{salePrice && <s>{perfume.price.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })}</s>}</span></div>
    </div>
  </article>
}
