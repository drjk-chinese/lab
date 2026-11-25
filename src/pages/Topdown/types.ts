export interface TopdownPassagePara {
  num: string
  hanzi: string
}

export interface TopdownVocabWord {
  hanzi: string
  pinyin: string
  meaning: string
}

export interface TopdownPattern {
  text: string
  explanation: string
}

export interface TopdownBlock {
  id: string
  label: string
  title: string
  note: string | null
  vocabHint: string | null
  vocab: TopdownVocabWord[]
  missionFocus: boolean
  missionIntro?: string
  missionNote: string | null
  mission: string[]
  patternsFocus: boolean
  patterns: TopdownPattern[]
}

export interface TopdownData {
  lesson_id: string
  title: string
  passage: TopdownPassagePara[]
  blocks: TopdownBlock[]
}
