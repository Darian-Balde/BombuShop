import type { Perfume } from '../data/perfumes'

type TagGroup = {
  label: string
  values: string[]
}

export default function PerfumeTags({ perfume }: { perfume: Perfume }) {
  const groups: TagGroup[] = [
    { label: 'Género', values: perfume.gender ? [perfume.gender] : [] },
    { label: 'Estación', values: perfume.seasons ?? [] },
    { label: 'Momento', values: perfume.moments ?? [] },
    { label: 'Ocasión', values: perfume.occasions ?? [] },
  ].filter((group) => group.values.length > 0)

  if (groups.length === 0) return null

  return (
    <div className="perfume-tags" aria-label="Etiquetas del perfume">
      {groups.map((group) => (
        <div className="perfume-tag-group" key={group.label}>
          <span className="perfume-tag-label">{group.label}</span>
          <span className="perfume-tag-values">
            {group.values.map((value) => (
              <span className="perfume-tag" key={value}>
                {value}
              </span>
            ))}
          </span>
        </div>
      ))}
    </div>
  )
}
