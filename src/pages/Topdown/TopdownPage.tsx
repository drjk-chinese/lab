import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { submitTopdown } from '../../lib/topdown'
import { PassageView } from './PassageView'
import { ComprehensionCheck } from './ComprehensionCheck'
import { BlockScreen } from './BlockScreen'
import topdownData from '../../data/l09_topdown.json'
import type { TopdownData } from './types'

const data = topdownData as TopdownData
const TIMER_SECONDS = 5 * 60

type Stage = 'overview' | 'blocks' | 'finish' | 'done'

function Timer({ seconds }: { seconds: number }) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return (
    <p className="mt-3 text-center font-mono text-2xl tabular-nums text-accent">
      {m}:{s.toString().padStart(2, '0')}
    </p>
  )
}

export function TopdownPage() {
  const { user } = useAuth()
  const studentId = user?.studentId ?? null
  const [stage, setStage] = useState<Stage>('overview')
  const [blockIndex, setBlockIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(TIMER_SECONDS)
  const [initialPercent, setInitialPercent] = useState<number | null>(null)
  const [finalPercent, setFinalPercent] = useState<number | null>(null)

  useEffect(() => {
    if (stage !== 'overview') return
    if (secondsLeft <= 0) return
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [stage, secondsLeft])

  async function startBlocks() {
    if (initialPercent === null) return
    await submitTopdown(studentId, 'comprehension_initial', { percent: initialPercent })
    setStage('blocks')
    setBlockIndex(0)
  }

  function nextBlock() {
    if (blockIndex < data.blocks.length - 1) {
      setBlockIndex((i) => i + 1)
    } else {
      setStage('finish')
    }
  }

  async function finishActivity() {
    if (finalPercent === null) return
    await submitTopdown(studentId, 'comprehension_final', { percent: finalPercent })
    setStage('done')
  }

  if (stage === 'overview') {
    return (
      <div className="mx-auto max-w-xl px-4 pb-10 pt-6">
        <p className="text-xs text-text-muted">9과 탑다운 읽기 · {data.title}</p>
        <h1 className="mt-1 text-lg font-semibold">전체 훑어 읽기</h1>
        <p className="mt-1 text-sm text-text-muted">
          5분 · 사전 없이 · 모르는 단어는 넘어가기
        </p>
        <Timer seconds={secondsLeft} />
        <div className="mt-4">
          <PassageView passage={data.passage} />
        </div>
        <ComprehensionCheck
          label="처음 읽었을 때, 전체 이야기를 몇 % 정도 이해했나요?"
          value={initialPercent}
          onChange={setInitialPercent}
        />
        <button
          onClick={startBlocks}
          disabled={initialPercent === null}
          className="mt-6 w-full bg-accent py-3 text-sm font-medium text-white disabled:opacity-40"
        >
          다음: 블록별로 읽기
        </button>
      </div>
    )
  }

  if (stage === 'blocks') {
    const block = data.blocks[blockIndex]
    return (
      <BlockScreen
        key={block.id}
        block={block}
        studentId={studentId}
        isLast={blockIndex === data.blocks.length - 1}
        onNext={nextBlock}
      />
    )
  }

  if (stage === 'finish') {
    return (
      <div className="mx-auto max-w-xl px-4 pb-10 pt-6">
        <h1 className="text-lg font-semibold">다시 전체 읽기</h1>
        <p className="mt-1 text-sm text-text-muted">처음 읽었을 때와 무엇이 달라졌나요?</p>
        <div className="mt-4">
          <PassageView passage={data.passage} />
        </div>
        <ComprehensionCheck
          label="이번에는 몇 % 이해했나요?"
          value={finalPercent}
          onChange={setFinalPercent}
        />
        <button
          onClick={finishActivity}
          disabled={finalPercent === null}
          className="mt-6 w-full bg-accent py-3 text-sm font-medium text-white disabled:opacity-40"
        >
          완료
        </button>
      </div>
    )
  }

  const diff = (finalPercent ?? 0) - (initialPercent ?? 0)
  return (
    <div className="flex flex-col items-center px-4 py-16 text-center">
      <p className="text-lg font-semibold">🎉 탑다운 읽기 활동 완료!</p>
      <div className="mt-6 border border-line bg-card px-6 py-6">
        <p className="text-sm text-text-muted">나의 이해도</p>
        <p className="mt-2 text-3xl font-bold">
          {initialPercent}% <span className="text-base text-text-muted">→</span> {finalPercent}%
        </p>
        <p className="mt-1 text-sm text-teal">{diff >= 0 ? `+${diff}%p 상승` : `${diff}%p`}</p>
      </div>
      <p className="mt-6 text-sm text-text-muted">수고하셨습니다. 창을 닫으셔도 됩니다.</p>
    </div>
  )
}
