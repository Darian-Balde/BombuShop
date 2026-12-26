import type { CSSProperties } from 'react'
import type { Perfume } from '../data/perfumes'

export default function PerfumeArtwork({ perfume, large = false }: { perfume: Perfume; large?: boolean }) {
  if (perfume.imagePath) {
    return <div className={`artwork product-photo ${large ? 'artwork-large' : ''}`} role="img" aria-label={`Imagen conceptual profesional de ${perfume.name}`}>
      <img src={perfume.imagePath} alt="" />
      <span className="artwork-number">{perfume.brand.toLocaleUpperCase('es')} · {perfume.tone.toLocaleUpperCase('es')}</span>
      {!large && <span className="artwork-caption">EAU DE PARFUM</span>}
    </div>
  }
  const round = perfume.bottle === 'round'
  const tall = perfume.bottle === 'tall'
  const width = round ? 126 : tall ? 116 : 144
  const height = round ? 218 : tall ? 254 : 218
  const x = (260 - width) / 2
  const bodyY = tall ? 70 : 88
  const bodyH = height - bodyY - 17
  const radius = round ? 25 : tall ? 14 : 7

  return <div className={`artwork ${large ? 'artwork-large' : ''}`} style={{ '--art': perfume.color, '--accent': perfume.accent } as CSSProperties} aria-label={`Ilustración de ${perfume.name}`} role="img">
    <span className="artwork-number">B · {String(perfume.id).padStart(2, '0')}</span>
    <svg viewBox="0 0 260 300" className="perfume-svg" aria-hidden="true">
      <defs>
        <linearGradient id={`glass-${perfume.id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity=".7" /><stop offset=".38" stopColor="var(--art)" stopOpacity=".72" /><stop offset="1" stopColor="var(--accent)" stopOpacity=".88" />
        </linearGradient>
        <linearGradient id={`shine-${perfume.id}`} x1="0" x2="1"><stop stopColor="white" stopOpacity=".7" /><stop offset="1" stopColor="white" stopOpacity="0" /></linearGradient>
        <filter id={`shadow-${perfume.id}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <ellipse cx="130" cy="276" rx={width * .48} ry="9" fill="#44382c" opacity=".18" filter={`url(#shadow-${perfume.id})`} />
      <rect x={x + width * .31} y={bodyY - 24} width={width * .38} height="25" rx="3" fill="var(--accent)" />
      <rect x={x + width * .24} y={bodyY - 31} width={width * .52} height="9" rx="2" fill="#d6c8af" />
      <rect x={x + width * .31} y={bodyY - 61} width={width * .38} height="31" rx="4" fill="#352f2b" />
      <rect x={x} y={bodyY} width={width} height={bodyH} rx={radius} fill={`url(#glass-${perfume.id})`} stroke="#ffffff" strokeOpacity=".85" strokeWidth="2" />
      <path d={`M ${x + 13} ${bodyY + 13} Q ${x + 18} ${bodyY + 7} ${x + 22} ${bodyY + 21} L ${x + 22} ${bodyY + bodyH - 15} Q ${x + 20} ${bodyY + bodyH - 7} ${x + 13} ${bodyY + bodyH - 21} Z`} fill={`url(#shine-${perfume.id})`} />
      <rect x={x + 14} y={bodyY + bodyH * .43} width={width - 28} height={bodyH * .32} rx="2" fill="#f8f4ed" fillOpacity=".9" />
      <text x="130" y={bodyY + bodyH * .57} textAnchor="middle" fill="#453b32" fontSize="9" fontFamily="Georgia, serif" letterSpacing="1.5">BOMBU</text>
      <path d={`M ${x + 22} ${bodyY + bodyH * .66} H ${x + width - 22}`} stroke="var(--accent)" strokeWidth=".8" opacity=".55" />
      <text x="130" y={bodyY + bodyH * .72} textAnchor="middle" fill="#6d5d50" fontSize="6" fontFamily="Arial, sans-serif" letterSpacing="1.2">EAU DE PARFUM</text>
    </svg>
    <span className="artwork-caption">FRAGANCIAS SELECCIONADAS</span>
  </div>
}
