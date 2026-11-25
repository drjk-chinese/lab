import { supabase, isSupabaseConfigured } from './supabaseClient'

/**
 * 9과 탑다운 읽기 활동 전용 데이터 접근 레이어. event_logs/quiz_results와
 * 완전히 분리된 l09_topdown_submissions 테이블만 사용하므로, 기존 챕터의
 * 연구 로깅·활동현황 통계에는 전혀 영향을 주지 않는다.
 */
export type TopdownKind =
  | 'comprehension_initial'
  | 'comprehension_final'
  | 'question_corner'
  | 'vocab_guess'
  | 'mission_answer'

export async function submitTopdown(
  studentId: string | null,
  kind: TopdownKind,
  payload: Record<string, unknown>,
  blockId: string | null = null,
): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase || !studentId) return false
  const { error } = await supabase
    .from('l09_topdown_submissions')
    .insert({ student_id: studentId, kind, block_id: blockId, payload })
  if (error) {
    console.error('submitTopdown failed:', error.message, { studentId, kind, blockId })
  }
  return !error
}

export interface TopdownSubmissionRow {
  id: number
  student_id: string
  kind: TopdownKind
  block_id: string | null
  payload: Record<string, unknown>
  created_at: string
}

export async function fetchTopdownSubmissions(): Promise<TopdownSubmissionRow[]> {
  if (!isSupabaseConfigured || !supabase) return []
  const { data, error } = await supabase
    .from('l09_topdown_submissions')
    .select('*')
    .order('created_at', { ascending: false })
  if (error || !data) return []
  return data as TopdownSubmissionRow[]
}
