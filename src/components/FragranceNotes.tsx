import type { Perfume } from '../data/perfumes'

export default function FragranceNotes({ perfume }: { perfume: Perfume }) {
  const accords = perfume.accords ?? []
  const hasIntensity = accords.some((accord) => accord.intensity > 0)
  return <>
    {accords.length > 0 && <div className="accords-panel">
      <div className="accords-head"><span>ACORDES PRINCIPALES</span>{hasIntensity && <span>INTENSIDAD RELATIVA</span>}</div>
      {hasIntensity ? <ul>{accords.map((accord) => <li key={accord.name}><span>{accord.name}</span><div className="accord-track"><i style={{ width: `${accord.intensity}%`, backgroundColor: accord.color }} /></div></li>)}</ul>
        : <div className="accord-chips">{accords.map((accord) => <span key={accord.name} style={{ borderColor: accord.color }}>{accord.name}</span>)}</div>}
      {hasIntensity && <p className="accords-note">Representación orientativa de los acordes principales.</p>}
    </div>}
    {perfume.notes && <div className="detail-notes"><span>NOTAS OLFATIVAS</span><p>{perfume.notes}</p></div>}
    {perfume.sourceUrl && <a className="fragrance-source" href={perfume.sourceUrl} target="_blank" rel="noreferrer">Consultar fuente olfativa ↗</a>}
  </>
}
