import { useState } from 'react'
import { submitTopdown } from '../../lib/topdown'
import { QuestionCorner } from './QuestionCorner'
import type { TopdownBlock } from './types'

interface Props {
  block: TopdownBlock
  studentId: string | null
  isLast: boolean
  onNext: () => void
}

export function BlockScreen({ block, studentId, isLast, onNext }: Props) {
  const [guesses, setGuesses] = useState<string[]>(() => block.vocab.map(() => ''))
  const [revealed, setRevealed] = useState<boolean[]>(() => block.vocab.map(() => false))
  const [answers, setAnswers] = useState<string[]>(() => block.mission.map(() => ''))
  const [saving, setSaving] = useState(false)

  function toggleReveal(i: number) {
    setRevealed((prev) => prev.map((v, idx) => (idx === i ? !v : v)))
  }

  async function handleNext() {
    setSaving(true)
    await submitTopdown(
      studentId,
      'vocab_guess',
      { guesses: block.vocab.map((w, i) => ({ hanzi: w.hanzi, guess: guesses[i] })) },
      block.id,
    )
    await submitTopdown(
      studentId,
      'mission_answer',
      { answers: block.mission.map((q, i) => ({ question: q, answer: answers[i] })) },
      block.id,
    )
    setSaving(false)
    onNext()
  }

  return (
    <div className="px-4 pb-24 pt-5">
      <p className="text-xs text-text-muted">{block.label}</p>
      <h2 className="mt-1 text-lg font-semibold">{block.title}</h2>
      {block.note && <p className="mt-1 text-xs text-accent">{block.note}</p>}

      <section className="mt-5">
        <h3 className="text-sm font-semibold text-text-muted">① 어휘 추론</h3>
        {block.vocabHint && <p className="mt-1 text-xs text-text-muted">{block.vocabHint}</p>}
        <div className="mt-2 space-y-3">
          {block.vocab.map((w, i) => (
            <div key={w.hanzi} className="border border-line bg-card px-3 py-2.5">
              <p className="font-hanzi text-base">
                {w.hanzi} <span className="text-sm text-teal">{w.pinyin}</span>
              </p>
              <input
                value={guesses[i]}
                onChange={(e) =>
                  setGuesses((prev) => prev.map((g, idx) => (idx === i ? e.target.value : g)))
                }
                placeholder="뜻을 추측해서 적어보세요"
                className="mt-1.5 w-full border border-line bg-bg-app px-2 py-1.5 text-sm"
              />
              {revealed[i] ? (
                <p className="mt-1.5 text-sm text-teal">정답: {w.meaning}</p>
              ) : (
                <button
                  onClick={() => toggleReveal(i)}
                  className="mt-1.5 text-xs text-accent underline"
                >
                  정답 공개
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h3 className="text-sm font-semibold text-text-muted">
          ② 내용 확인 · 미션 {block.missionFocus && <span className="text-accent">★ 집중</span>}
        </h3>
        {block.missionIntro && <p className="mt-1 text-sm font-medium">{block.missionIntro}</p>}
        <div className="mt-2 space-y-3">
          {block.mission.map((q, i) => (
            <div key={i}>
              <p className="text-sm">{block.missionIntro ? `· ${q}` : `${i + 1}. ${q}`}</p>
              <input
                value={answers[i]}
                onChange={(e) =>
                  setAnswers((prev) => prev.map((a, idx) => (idx === i ? e.target.value : a)))
                }
                placeholder="팀 답변을 적어보세요"
                className="mt-1 w-full border border-line bg-bg-app px-2 py-1.5 text-sm"
              />
            </div>
          ))}
        </div>
        {block.missionNote && <p className="mt-2 text-xs text-text-muted">{block.missionNote}</p>}
      </section>

      <section className="mt-6">
        <h3 className="text-sm font-semibold text-text-muted">
          ④ 문형 포인트 {block.patternsFocus && <span className="text-accent">★ 집중</span>}
        </h3>
        <div className="mt-2 space-y-2">
          {block.patterns.map((p) => (
            <div key={p.text} className="border-l-2 border-teal pl-3">
              <p className="font-hanzi text-sm font-medium">{p.text}</p>
              <p className="text-xs text-text-muted">{p.explanation}</p>
            </div>
          ))}
        </div>
      </section>

      <QuestionCorner studentId={studentId} blockId={block.id} />

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-line bg-bg-app px-4 py-3">
        <button
          onClick={handleNext}
          disabled={saving}
          className="mx-auto block w-full max-w-xl bg-accent py-3 text-sm font-medium text-white disabled:opacity-50"
        >
          {isLast ? '다음: 다시 전체 읽기' : '다음 블록'}
        </button>
      </div>
    </div>
  )
}
