import type { CSSProperties } from 'react'
import type { Perfume } from '../data/perfumes'

type Accord = NonNullable<Perfume['accords']>[number]

const fallbackAccordColor = '#d1b36b'

function AccordChip({ accord }: { accord: Accord }) {
  const color = accord.color?.trim() || fallbackAccordColor
  return <span className="accord-chip" style={{ '--accord-color': color } as CSSProperties}>
    <i aria-hidden="true" />{accord.name}
  </span>
}

export default function FragranceNotes({ perfume }: { perfume: Perfume }) {
  const accords = perfume.accords ?? []
  const hasIntensity = accords.some((accord) => accord.intensity > 0)
  return <>
    {accords.length > 0 && <div className="accords-panel">
      <div className="accords-head"><span>ACORDES PRINCIPALES</span>{hasIntensity && <span>INTENSIDAD RELATIVA</span>}</div>
      {hasIntensity ? <ul>{accords.map((accord) => <li key={accord.name}><AccordChip accord={accord} /><div className="accord-track"><i style={{ width: `${accord.intensity}%`, backgroundColor: accord.color }} /></div></li>)}</ul>
        : <div className="accord-chips">{accords.map((accord) => <AccordChip key={accord.name} accord={accord} />)}</div>}
      {hasIntensity && <p className="accords-note">Representación orientativa de los acordes principales.</p>}
    </div>}
    {perfume.notes && <div className="detail-notes"><span>NOTAS OLFATIVAS</span><p>{perfume.notes}</p></div>}
    {perfume.sourceUrl && <a className="fragrance-source" href={perfume.sourceUrl} target="_blank" rel="noreferrer">Consultar fuente olfativa ↗</a>}
  </>
}
