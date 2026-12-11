export interface Step {
  label: string;
  answer: string;
  /** Tap one of these instead of typing. */
  choices?: string[];
}

export interface Problem {
  /** Instruction / question text. */
  text: string;
  /** Big math line, e.g. "4.6 × 0.3". */
  expr?: string;
  /** The right answer (numbers are checked by value, so 3.50 = 3.5). */
  answer: string;
  /** Tap one of these instead of typing (answer must be one of them). */
  choices?: string[];
  /** Choices are shape ids (drawn as pictures). */
  shapeChoices?: boolean;
  /** Hint 1: points at the most likely mistake. */
  hint: string;
  /** Specific wrong answers and the hint that fits that mistake. */
  traps?: [string, string][];
  /** Hint 2: step boxes the kid fills in. */
  steps?: Step[];
  /** Hint 2 when there are no step boxes. */
  hint2?: string;
  /** Shown after the last miss. */
  solution: string[];
  /** Read-aloud text (kindergarten). */
  say?: string;
  /** Picture counters for kindergarten: a items, then b more (or b taken away). */
  pics?: { emoji: string; a: number; b?: number; op?: '+' | '-' };
  /** A shape picture shown with the question. */
  shape?: string;
  /** Base-ten blocks picture: tall sticks of 10 and loose ones. */
  blocks?: { tens: number; ones: number };
  /** A clock face showing this time (m is 0 or 30). */
  clock?: { h: number; m: number };
  /** Worth using the scratch pad. */
  work?: boolean;
}

export interface Lesson {
  /** The trick, in a few short lines. */
  tip: string[];
  /** A short title for the trick. */
  title: string;
}

export interface Topic {
  id: string;
  name: string;
  emoji: string;
  blurb: string;
  lesson: Lesson;
  gen: (challenge: boolean) => Problem;
}

export interface Level {
  id: string;
  name: string;
  short: string;
  emoji: string;
  /** Questions per quiz. */
  n: number;
  /** Little kids: big number buttons + read aloud. */
  little?: boolean;
  /** With little: a big 0–9 keypad instead of the 0–10 buttons (for answers past 10), plus the scratch pad. */
  keypad?: boolean;
  topics: Topic[];
  /** Coming next (shown greyed out). */
  soon?: string[];
}

/** What gets saved for each question so a grown-up can review it. */
export interface QuestionLog {
  text: string;
  expr?: string;
  answer: string;
  tries: string[];
  /** 0 = no hints, 1 = hint, 2 = step boxes, 3 = solution shown */
  hints: number;
  correct: boolean;
  steps?: { label: string; answer: string; got: string[] }[];
  pad?: { w: number; h: number; strokes: number[][] };
}
