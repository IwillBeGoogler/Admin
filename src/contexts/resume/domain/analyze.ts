export type CheckId = "length" | "sections" | "contact" | "metrics" | "bullets" | "weak" | "dates";
export type CheckStatus = "pass" | "warn" | "fail";
export interface Check {
  id: CheckId;
  status: CheckStatus;
  /** Number shown in the check's value line. */
  value: number;
}
export interface Analysis {
  score: number;
  words: number;
  bullets: number;
  checks: Check[];
}

const SECTIONS = [/summary|profile|about/i, /experience|employment|work history/i, /skills|stack/i, /education/i];
const WEAK = /\b(responsible for|worked on|helped|various|duties included|assisted with|participated in)\b/gi;
const DATE =
  /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4}\b|\b(19|20)\d{2}\s*[–-]\s*(?:(19|20)\d{2}|present)\b/gi;

const bulletLines = (text: string) =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => /^([-*•]|\d+[.)])\s+/.test(l))
    .map((l) => l.replace(/^([-*•]|\d+[.)])\s+/, ""));

const grade = (ok: boolean, warn: boolean): CheckStatus => (ok ? "pass" : warn ? "warn" : "fail");

export function analyzeResume(text: string): Analysis {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const bullets = bulletLines(trimmed);
  const headings = trimmed.split("\n").filter((l) => /^(#{1,4}\s|[A-Z][A-Za-z &]{2,30}$)/.test(l.trim()));
  const sectionHits = SECTIONS.filter((re) => headings.some((h) => re.test(h))).length;
  const contactHits = [/[\w.+-]+@[\w-]+\.[\w.]+/, /linkedin\.com/i, /github\.com/i, /\+?\d[\d\s()-]{8,}/].filter((re) =>
    re.test(trimmed),
  ).length;
  const withNumbers = bullets.filter((b) => /\d/.test(b)).length;
  const metricRatio = bullets.length ? withNumbers / bullets.length : 0;
  const avgBullet = bullets.length ? bullets.reduce((n, b) => n + b.split(/\s+/).length, 0) / bullets.length : 0;
  const weak = (trimmed.match(WEAK) ?? []).length;
  const dates = (trimmed.match(DATE) ?? []).length;

  const checks: Check[] = [
    { id: "length", status: grade(words >= 300 && words <= 800, words >= 150 && words <= 1100), value: words },
    { id: "sections", status: grade(sectionHits >= 4, sectionHits >= 3), value: sectionHits },
    { id: "contact", status: grade(contactHits >= 2, contactHits >= 1), value: contactHits },
    { id: "metrics", status: grade(metricRatio >= 0.3, metricRatio >= 0.15), value: Math.round(metricRatio * 100) },
    {
      id: "bullets",
      status: grade(avgBullet > 0 && avgBullet <= 28, avgBullet > 0 && avgBullet <= 40),
      value: Math.round(avgBullet),
    },
    { id: "weak", status: grade(weak === 0, weak <= 2), value: weak },
    { id: "dates", status: grade(dates >= 3, dates >= 1), value: dates },
  ];
  const points = checks.reduce((n, c) => n + (c.status === "pass" ? 1 : c.status === "warn" ? 0.5 : 0), 0);
  return { score: trimmed ? Math.round((points / checks.length) * 100) : 0, words, bullets: bullets.length, checks };
}
