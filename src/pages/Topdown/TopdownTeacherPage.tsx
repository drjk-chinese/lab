import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchTopdownSubmissions, type TopdownSubmissionRow } from '../../lib/topdown'
import { isSupabaseConfigured } from '../../lib/supabaseClient'

function formatTime(iso: string) {
  return new Date(iso).toLocaleString('ko-KR', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function TopdownTeacherPage() {
  const [rows, setRows] = useState<TopdownSubmissionRow[] | null>(null)

  async function load() {
    setRows(await fetchTopdownSubmissions())
  }

  useEffect(() => {
    load()
    const t = setInterval(load, 10000)
    return () => clearInterval(t)
  }, [])

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-6 text-sm text-text-muted">
        Supabase가 연결되어 있지 않아 제출 내역을 표시할 수 없습니다.
      </div>
    )
  }
  if (!rows) return <div className="mx-auto max-w-2xl px-4 py-6 text-sm text-text-muted">불러오는 중…</div>

  const questions = rows.filter((r) => r.kind === 'question_corner')
  const initial = rows.filter((r) => r.kind === 'comprehension_initial')
  const final = rows.filter((r) => r.kind === 'comprehension_final')

  const studentIds = Array.from(new Set([...initial, ...final].map((r) => r.student_id)))
  const comprehensionByStudent = studentIds.map((id) => {
    const initRow = initial.find((r) => r.student_id === id)
    const finalRow = final.find((r) => r.student_id === id)
    const initPct = initRow ? (initRow.payload.percent as number) : null
    const finalPct = finalRow ? (finalRow.payload.percent as number) : null
    return { id, initPct, finalPct }
  })

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">9과 탑다운 읽기 — 교수자 화면</h1>
        <Link to="/admin" className="text-xs text-teal underline">
          관리자 메인으로
        </Link>
      </div>
      <button onClick={load} className="mt-2 border border-line px-3 py-1.5 text-xs text-text-muted">
        새로고침
      </button>

      <h2 className="mt-6 text-sm font-semibold text-text-muted">질문 코너 신청 내역 ({questions.length})</h2>
      {questions.length === 0 && <p className="mt-2 text-sm text-text-muted">아직 신청이 없습니다.</p>}
      <ul className="mt-2 space-y-2">
        {questions.map((q) => (
          <li key={q.id} className="border border-line bg-card px-3 py-3 text-sm">
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>
                {q.student_id} · {q.block_id}
              </span>
              <span>{formatTime(q.created_at)}</span>
            </div>
            {!!q.payload.sentence && (
              <p className="mt-1.5 font-hanzi">{String(q.payload.sentence)}</p>
            )}
            <p className="mt-1 text-text-muted">
              <span className="text-teal">여기까지:</span> {String(q.payload.understood ?? '-')}
            </p>
            <p className="text-text-muted">
              <span className="text-accent">막힌 곳:</span> {String(q.payload.stuck ?? '-')}
            </p>
            {!!q.payload.reason && (
              <span className="mt-1 inline-block border border-line px-2 py-0.5 text-xs">
                {String(q.payload.reason)}
              </span>
            )}
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-sm font-semibold text-text-muted">학생별 이해도 (전/후)</h2>
      {comprehensionByStudent.length === 0 && (
        <p className="mt-2 text-sm text-text-muted">아직 제출이 없습니다.</p>
      )}
      <table className="mt-2 w-full border-collapse text-sm">
        <thead>
          <tr className="divider-line text-left text-xs text-text-muted">
            <th className="py-1.5 pr-3">학번</th>
            <th className="py-1.5 pr-3">처음</th>
            <th className="py-1.5 pr-3">최종</th>
            <th className="py-1.5 pr-3">변화</th>
          </tr>
        </thead>
        <tbody>
          {comprehensionByStudent.map((r) => (
            <tr key={r.id} className="divider-line">
              <td className="py-1.5 pr-3">{r.id}</td>
              <td className="py-1.5 pr-3">{r.initPct ?? '-'}%</td>
              <td className="py-1.5 pr-3">{r.finalPct ?? '-'}%</td>
              <td className="py-1.5 pr-3">
                {r.initPct !== null && r.finalPct !== null ? `${r.finalPct - r.initPct > 0 ? '+' : ''}${r.finalPct - r.initPct}%p` : '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
