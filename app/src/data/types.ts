// Kiểu dữ liệu Vật lí. Khớp với physics.generated.json (sinh bởi scripts/extract-physics-data.mjs).

export type PhaseId = 'I' | 'II' | 'III' | 'IV';

export interface Topic {
  id: number;
  n: string;
  name: string;
  sub: string;
  /** 'keep' | 'cut' | ... : phạm vi theo đề chuyên, xem src/base.html */
  scope: string;
  why: string;
}

export interface PhaseInfo {
  t: string;
  s: string;
}

export interface Session {
  n: number;
  time: string;
  label: string;
  title: string;
  obj: string;
  /** Công thức trọng tâm. Chứa thẻ <sup>/<sub> từ nguồn, dữ liệu tĩnh của app. */
  f: string;
  /** Mã video YouTube gợi ý cho ca này. */
  v: string[];
}

export interface Day {
  n: number;
  theme: string;
  core: boolean;
  title: string;
  desc: string;
  sessions: Session[];
  phase: PhaseId;
}

export interface Lecture {
  id: string;
  t: string;
  d: string;
  who: string;
  topic: number;
  pick: number | undefined;
}

export interface Paper {
  reg: string;
  kind: string;
  y: number;
  note: string;
  vid: string | null;
  tags: number[];
  src: string;
  vt: string;
  star: boolean;
  drive?: string;
}

export interface Note {
  n: string;
  name: string;
  grade: string;
  off?: boolean;
  rows: [string, string][];
  foot: string;
}

export interface PhysicsData {
  who: Record<string, string>;
  topics: Topic[];
  phases: Record<PhaseId, PhaseInfo>;
  days: Day[];
  notes: Note[];
  lectures: Lecture[];
  papers: Paper[];
  paperKinds: Record<string, string>;
}
