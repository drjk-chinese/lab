import { useState } from 'react'
import { submitTopdown } from '../../lib/topdown'

const REASONS = ['단어', '문장 구조', '앞뒤 연결', '기타'] as const

interface Props {
  studentId: string | null
  blockId: string
}

export function QuestionCorner({ studentId, blockId }: Props) {
  const [open, setOpen] = useState(false)
  const [sentence, setSentence] = useState('')
  const [understood, setUnderstood] = useState('')
  const [stuck, setStuck] = useState('')
  const [reason, setReason] = useState<(typeof REASONS)[number] | null>(null)
  const [submitted, setSubmitted] = useState(false)

  async function submit() {
    await submitTopdown(
      studentId,
      'question_corner',
      { sentence, understood, stuck, reason },
      blockId,
    )
    setSubmitted(true)
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mt-4 w-full border border-accent py-2.5 text-sm text-accent"
      >
        ③ 질문 코너 — 막힌 곳 신청하기
      </button>
    )
  }

  if (submitted) {
    return (
      <div className="mt-4 border border-teal bg-teal-soft px-3 py-3 text-sm text-teal">
        질문이 교수자에게 전달됐습니다. 계속 진행해 주세요.
      </div>
    )
  }

  return (
    <div className="mt-4 border border-line bg-card px-3 py-3">
      <p className="mb-2 text-sm font-medium">③ 질문 코너</p>
      <label className="mb-2 block text-xs text-text-muted">
        문장 (막힌 문장을 그대로 적어주세요)
        <input
          value={sentence}
          onChange={(e) => setSentence(e.target.value)}
          className="mt-1 w-full border border-line bg-bg-app px-2 py-1.5 text-sm font-hanzi"
        />
      </label>
      <label className="mb-2 block text-xs text-text-muted">
        여기까지는 알겠다
        <input
          value={understood}
          onChange={(e) => setUnderstood(e.target.value)}
          className="mt-1 w-full border border-line bg-bg-app px-2 py-1.5 text-sm"
        />
      </label>
      <label className="mb-2 block text-xs text-text-muted">
        여기서 막혔다
        <input
          value={stuck}
          onChange={(e) => setStuck(e.target.value)}
          className="mt-1 w-full border border-line bg-bg-app px-2 py-1.5 text-sm"
        />
      </label>
      <p className="mb-1 text-xs text-text-muted">막힌 이유</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {REASONS.map((r) => (
          <button
            key={r}
            onClick={() => setReason(r)}
            className={`border px-3 py-1 text-xs ${
              reason === r ? 'border-accent bg-accent-soft text-accent' : 'border-line text-text-muted'
            }`}
          >
            {r}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button onClick={() => setOpen(false)} className="flex-1 border border-line py-2 text-sm">
          취소
        </button>
        <button onClick={submit} className="flex-1 bg-accent py-2 text-sm text-white">
          신청
        </button>
      </div>
    </div>
  )
}
