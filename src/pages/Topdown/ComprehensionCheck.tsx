const LEVELS = [0, 25, 50, 75, 100]

interface Props {
  label: string
  value: number | null
  onChange: (value: number) => void
}

export function ComprehensionCheck({ label, value, onChange }: Props) {
  return (
    <div className="mt-4">
      <p className="mb-2 text-sm font-medium">{label}</p>
      <div className="flex gap-2">
        {LEVELS.map((lvl) => (
          <button
            key={lvl}
            onClick={() => onChange(lvl)}
            className={`flex-1 border py-2.5 text-sm ${
              value === lvl ? 'border-accent bg-accent-soft text-accent font-medium' : 'border-line text-text-muted'
            }`}
          >
            {lvl}%
          </button>
        ))}
      </div>
    </div>
  )
}
