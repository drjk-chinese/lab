import { supabase, isSupabaseConfigured } from './supabaseClient'
import vocabL01 from '../data/vocab_L01.json'
import grammarL01 from '../data/grammar_L01.json'
import sentencesL01 from '../data/sentences_L01.json'
import vocabL03 from '../data/vocab_L03.json'
import grammarL03 from '../data/grammar_L03.json'
import sentencesL03 from '../data/sentences_L03.json'
import vocabL05 from '../data/vocab_L05.json'
import grammarL05 from '../data/grammar_L05.json'
import sentencesL05 from '../data/sentences_L05.json'
import quizL05 from '../data/quiz_L05.json'
import vocabL07 from '../data/vocab_L07.json'
import grammarL07 from '../data/grammar_L07.json'
import sentencesL07 from '../data/sentences_L07.json'
import quizL07 from '../data/quiz_L07.json'
import vocabL09 from '../data/vocab_L09.json'
import grammarL09 from '../data/grammar_L09.json'
import sentencesL09 from '../data/sentences_L09.json'
import quizL09 from '../data/quiz_L09.json'
import { DEFAULT_LESSON_ID } from '../data/lessons'
import type { VocabData, GrammarData, SentencesData, QuizData } from '../types'

// Content lives in Supabase tables (see supabase/schema.sql) once a project
// is connected, seeded from the JSON files in src/data. That lets the admin
// panel's inline editor persist changes without a redeploy. Until env vars
// are set (or for a lesson that hasn't been seeded yet), everything falls
// back to these bundled JSON files, keyed by lesson_id.

const VOCAB_LOCAL: Record<string, VocabData> = {
  L01: vocabL01 as VocabData,
  L03: vocabL03 as VocabData,
  L05: vocabL05 as VocabData,
  L07: vocabL07 as VocabData,
  L09: vocabL09 as VocabData,
}
const GRAMMAR_LOCAL: Record<string, GrammarData> = {
  L01: grammarL01 as GrammarData,
  L03: grammarL03 as GrammarData,
  L05: grammarL05 as GrammarData,
  L07: grammarL07 as GrammarData,
  L09: grammarL09 as GrammarData,
}
const SENTENCES_LOCAL: Record<string, SentencesData> = {
  L01: sentencesL01 as SentencesData,
  L03: sentencesL03 as SentencesData,
  L05: sentencesL05 as SentencesData,
  L07: sentencesL07 as SentencesData,
  L09: sentencesL09 as SentencesData,
}
const QUIZ_LOCAL: Record<string, QuizData> = {
  L05: quizL05 as QuizData,
  L07: quizL07 as QuizData,
  L09: quizL09 as QuizData,
}

export async function getVocab(lessonId = DEFAULT_LESSON_ID): Promise<VocabData> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('lesson_content')
      .select('payload')
      .eq('lesson_id', lessonId)
      .eq('kind', 'vocab')
      .maybeSingle()
    if (!error && data?.payload) return data.payload as VocabData
  }
  return VOCAB_LOCAL[lessonId]
}

export async function getGrammar(lessonId = DEFAULT_LESSON_ID): Promise<GrammarData> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('lesson_content')
      .select('payload')
      .eq('lesson_id', lessonId)
      .eq('kind', 'grammar')
      .maybeSingle()
    if (!error && data?.payload) return data.payload as GrammarData
  }
  return GRAMMAR_LOCAL[lessonId]
}

export async function getSentences(lessonId = DEFAULT_LESSON_ID): Promise<SentencesData> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('lesson_content')
      .select('payload')
      .eq('lesson_id', lessonId)
      .eq('kind', 'sentences')
      .maybeSingle()
    if (!error && data?.payload) return data.payload as SentencesData
  }
  return SENTENCES_LOCAL[lessonId]
}

export async function getQuiz(lessonId = DEFAULT_LESSON_ID): Promise<QuizData | null> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('lesson_content')
      .select('payload')
      .eq('lesson_id', lessonId)
      .eq('kind', 'quiz')
      .maybeSingle()
    if (!error && data?.payload) return data.payload as QuizData
  }
  return QUIZ_LOCAL[lessonId] ?? null
}

/**
 * Admin inline-edit save. Writes the whole content payload back to
 * Supabase. No-ops (returns false) when Supabase isn't configured; the
 * admin UI falls back to editing in-memory/localStorage in that case so
 * the professor can still preview the editing flow.
 */
export async function saveContent(
  lessonId: string,
  kind: 'vocab' | 'grammar' | 'sentences',
  payload: VocabData | GrammarData | SentencesData,
): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false
  const { error } = await supabase
    .from('lesson_content')
    .upsert({ lesson_id: lessonId, kind, payload }, { onConflict: 'lesson_id,kind' })
  return !error
}
