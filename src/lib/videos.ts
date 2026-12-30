// Video pages. One content-only JSON file per video in data/videos/ (no styling),
// so the look can change without touching the transcripts.
export interface VideoPart {
  text?: string;
  /** An editor's note: a correction, something left out, or an unclear word. */
  note?: string;
}
export interface VideoPara {
  who?: string;
  parts: VideoPart[];
}
export interface VideoChapter {
  t: string;
  s: number;
  heading: string;
  paras: VideoPara[];
}
export interface Video {
  slug: string;
  youtube: string;
  videoTitle: string;
  question: string;
  short: string;
  series: string;
  date: string;
  dateLabel: string;
  length: string;
  duration: string | null;
  speakers: string[];
  cta: string;
  numbers: { value: string; label: string }[];
  keyPoints: { t: string; s: number; q: string; a: string }[];
  extra: { kind: string; text: string }[];
  chapters: VideoChapter[];
}

const files = import.meta.glob<{ default: Video }>("../../data/videos/*.json", { eager: true });

export const videos: Video[] = Object.values(files)
  .map((f) => f.default)
  .sort((a, b) => b.date.localeCompare(a.date));

export const SERIES = ["Charleston Market Monday", "GRID Charleston podcast", "Explainers"];

/** Opens the video on YouTube, at a given second when there is one. */
export const watchUrl = (id: string, seconds = 0) =>
  `https://www.youtube.com/watch?v=${id}${seconds > 0 ? `&t=${seconds}s` : ""}`;
