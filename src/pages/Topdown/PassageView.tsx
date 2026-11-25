import type { TopdownPassagePara } from './types'

export function PassageView({ passage }: { passage: TopdownPassagePara[] }) {
  return (
    <div className="space-y-3 border border-line bg-card px-4 py-4">
      {passage.map((p) => (
        <p key={p.num} className="font-hanzi text-lg leading-relaxed">
          <span className="mr-1 text-text-muted">{p.num}</span>
          {p.hanzi}
        </p>
      ))}
    </div>
  )
}
