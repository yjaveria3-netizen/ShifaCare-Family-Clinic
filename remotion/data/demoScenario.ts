/**
 * ShifaCare demo video — SINGLE SOURCE OF TRUTH.
 * Clinic data, site URL, clip flags, per-clip timings, overlay targets, scene timings,
 * subtitles, voiceover text and SFX cues all live here.
 *
 * All "scene-local" frames below are counted from the NOMINAL scene start
 * (frame 0 = SCENE_BOUNDS[i]) at 60 fps.
 */

import { APP_SCALE } from "../theme";

// ---------------------------------------------------------------------------
// 1. Switches & constants you may want to edit before rendering
// ---------------------------------------------------------------------------

/** Placeholder domain shown in the browser URL bar. Swap in your real domain. */
export const SITE_URL = "shifacare-clinic.vercel.app";

/**
 * true  -> play the real screen recordings in public/clips/ (if a file is missing, that scene
 *          automatically falls back to the recreated animated UI).
 * false -> always use the recreated animated UI.
 */
export const USE_REAL_CLIPS = true;

/** Badge in the closing lockup. Make it match the real app. */
export const GROQ_BADGE_LABEL = "Built with Groq";

/**
 * Optional backend latency figure shown in Scene 9 ("checked in ~N ms").
 * Leave null to hide it. Only set a number you have measured in the real app.
 */
export const BACKEND_CHECK_MS: number | null = null;

export const TAGLINE_LINE_1 = "Chat to book. Confirm to save.";
export const TAGLINE_LINE_2 = "Reception sees it instantly.";
export const FULL_TAGLINE =
  "Chat to book. Confirm to save. Reception sees it instantly.";

export const FPS = 60;
export const TOTAL_FRAMES = 3600;

// ---------------------------------------------------------------------------
// 2. Clinic data (seed data & demo accounts only)
// ---------------------------------------------------------------------------

export const TODAY = {
  label: "Tue 15 Dec 2026",
  pill: "Clinic date: Tue 15 Dec 2026",
  time: "09:00",
  tz: "Asia/Karachi",
};

export const DATES = {
  today: "Tue 15 Dec 2026",
  tomorrowKal: "Wed 16 Dec 2026",
  dayAfterParson: "Thu 17 Dec 2026",
  friday: "Fri 18 Dec 2026",
  saturday: "Sat 19 Dec 2026",
  nextMonday: "Mon 21 Dec 2026",
} as const;

export const SLOT_MINUTES = 30;

export type Doctor = {
  id: string;
  name: string;
  short: string;
  specialty: string;
  days: string;
  hours: string;
  lastSlot: string;
  room: string;
};

export const DOCTORS: Doctor[] = [
  {
    id: "nadia",
    name: "Dr. Nadia Rehman",
    short: "Dr. Nadia",
    specialty: "General Physician",
    days: "Mon–Fri",
    hours: "10:00–13:00",
    lastSlot: "12:30",
    room: "Room 1",
  },
  {
    id: "kashif",
    name: "Dr. Kashif Mir",
    short: "Dr. Kashif",
    specialty: "Dentist",
    days: "Mon/Wed/Fri",
    hours: "15:00–18:00",
    lastSlot: "17:30",
    room: "Room 2",
  },
  {
    id: "amna",
    name: "Dr. Amna Farooq",
    short: "Dr. Amna",
    specialty: "Paediatrician (children)",
    days: "Tue/Thu",
    hours: "11:00–14:00",
    lastSlot: "13:30",
    room: "Room 3",
  },
];

export type SeedAppointment = {
  patient: string;
  doctorId: string;
  date: string;
  time: string;
  status: "BOOKED" | "CANCELLED";
  note?: string;
};

export const SEED_APPOINTMENTS: SeedAppointment[] = [
  { patient: "Bilal Hassan", doctorId: "nadia", date: "Thu 17 Dec 2026", time: "11:00", status: "BOOKED" },
  { patient: "Usama Tariq", doctorId: "kashif", date: "Wed 16 Dec 2026", time: "16:00", status: "BOOKED" },
  { patient: "Rabia Anwar", doctorId: "amna", date: "Thu 17 Dec 2026", time: "11:00", status: "BOOKED", note: "for her child" },
];

export const DEMO_ACCOUNTS = {
  bilal: "bilal@shifacare.example",
  hira: "hira@shifacare.example",
  reception: "reception@shifacare.example",
  /** Public demo password. ALWAYS rendered as dots in the video. */
  passwordMasked: "•••••••••",
  passwordLength: 8,
} as const;

export const getDoctor = (id: string) => DOCTORS.find((d) => d.id === id)!;

// Conversation copy (typed chat messages may be Roman Urdu; assistant replies use full dates)
export const COPY = {
  rescheduleMessage: "Parson busy hoon, mera appointment Friday kar do, same time pe",
  rescheduleLoading: "Checking Dr. Nadia's availability on Friday 18 December...",
  confirmSummary:
    "11:00 on Fri 18 Dec 2026 is free. Move your appointment from Thu 17 Dec 2026, 11:00 to Fri 18 Dec 2026, 11:00?",
  confirmLead: "11:00 on Fri 18 Dec 2026 is free.",
  confirmQuestion:
    "Move your appointment from Thu 17 Dec 2026, 11:00 to Fri 18 Dec 2026, 11:00?",
  doneMessage: "Done! Your appointment is now Friday 18 December 2026 at 11:00.",
  doubleMessage: "Dr. Nadia ke saath Friday 11:00 chahiye",
  doubleLoading: "Checking Dr. Nadia's availability on Friday 18 December...",
  conflictMessage: "That slot is already booked. No booking was made.",
  conflictFollowUp: "Nearest free times with Dr. Nadia on Friday 18 December 2026:",
  doubleConfirmSummary: "Book Dr. Nadia Rehman on Fri 18 Dec 2026, 11:30?",
  doubleDone: "Done! Your appointment is booked for Friday 18 December 2026 at 11:30.",
  welcome: "Assalam o Alaikum! I can book, reschedule or cancel your appointments in English or Roman Urdu.",
  placeholder: "Type in English or Roman Urdu...",
} as const;

// ---------------------------------------------------------------------------
// 3. Scene timings (exact boundaries) and transitions
// ---------------------------------------------------------------------------

export const SCENE_BOUNDS = [0, 300, 600, 1140, 1560, 1920, 2280, 2760, 3240, 3600] as const;

/** Transition length (frames) between scene i and i+1. Centered on the boundary. */
export const TRANSITION_FRAMES = [30, 24, 24, 28, 24, 26, 24, 26] as const;
export type TransitionKind = "morph" | "slide" | "fadeThrough";
export const TRANSITION_KINDS: TransitionKind[] = [
  "morph", // 1 -> 2  logo morphs into the login page logo
  "slide", // 2 -> 3
  "fadeThrough", // 3 -> 4
  "slide", // 4 -> 5  swipe into reception
  "fadeThrough", // 5 -> 6
  "slide", // 6 -> 7
  "fadeThrough", // 7 -> 8
  "slide", // 8 -> 9
];

export const SCENE_COUNT = 9;
export const sceneStart = (i: number) => SCENE_BOUNDS[i];
export const sceneEnd = (i: number) => SCENE_BOUNDS[i + 1];
export const sceneLen = (i: number) => SCENE_BOUNDS[i + 1] - SCENE_BOUNDS[i];
/** Frames a scene's Sequence begins BEFORE its nominal start (half of the incoming transition). */
export const sceneLead = (i: number) => (i === 0 ? 0 : TRANSITION_FRAMES[i - 1] / 2);
/** Frames a scene's Sequence runs AFTER its nominal end (half of the outgoing transition). */
export const sceneTail = (i: number) => (i === SCENE_COUNT - 1 ? 0 : TRANSITION_FRAMES[i] / 2);
export const sceneSequenceLength = (i: number) => sceneLen(i) + sceneLead(i) + sceneTail(i);

export type PhraseCue = { text: string; at: number };
export type SceneMeta = {
  id: string;
  chip: string;
  subtitle: PhraseCue[];
  joiner: string;
  voiceover: string;
};

export const SCENES: SceneMeta[] = [
  {
    id: "problem",
    chip: "1 • The problem",
    subtitle: [
      { text: "Ten clicks.", at: 30 },
      { text: "One busy line.", at: 150 },
    ],
    joiner: " ",
    voiceover: "Booking a clinic visit shouldn't take ten clicks or a busy phone line.",
  },
  {
    id: "login",
    chip: "2 • Login",
    subtitle: [
      { text: "Log in.", at: 20 },
      { text: "See your appointments.", at: 110 },
      { text: "Just chat.", at: 210 },
    ],
    joiner: " ",
    voiceover: "Patients log in and see their real appointments next to a simple chat.",
  },
  {
    id: "romanUrdu",
    chip: "3 • Roman Urdu",
    subtitle: [
      { text: "Roman Urdu understood.", at: 30 },
      { text: "Schedule checked.", at: 330 },
    ],
    joiner: " ",
    voiceover:
      "Type naturally, even in Roman Urdu. The AI understands the request, and the backend checks the real schedule.",
  },
  {
    id: "confirm",
    chip: "4 • Confirm",
    subtitle: [
      { text: "Confirm first.", at: 20 },
      { text: "Then it's saved.", at: 200 },
    ],
    joiner: " ",
    voiceover: "Nothing changes until you confirm. One click, and your appointment moves.",
  },
  {
    id: "reception",
    chip: "5 • Reception",
    subtitle: [{ text: "Reception sees every change.", at: 20 }],
    joiner: " ",
    voiceover: "Reception sees the update instantly, with a clear change history.",
  },
  {
    id: "doubleBooking",
    chip: "6 • Double booking",
    subtitle: [
      { text: "Double bookings blocked.", at: 20 },
      { text: "Alternatives offered.", at: 200 },
    ],
    joiner: " ",
    voiceover:
      "If a slot is taken, ShifaCare says so, never double-books, and offers the nearest free times.",
  },
  {
    id: "different",
    chip: "7 • Why we're different",
    subtitle: [
      { text: "Not a form.", at: 40 },
      { text: "Not a guessing chatbot.", at: 220 },
    ],
    joiner: " ",
    voiceover:
      "Forms are rigid, and generic chatbots only guess. ShifaCare understands natural language, checks the real schedule, blocks double bookings, and asks before it saves.",
  },
  {
    id: "faq",
    chip: "8 • Quick answers",
    subtitle: [
      { text: "Emergency-aware", at: 10 },
      { text: "Private", at: 160 },
      { text: "Confirmation-first.", at: 300 },
    ],
    joiner: " • ",
    voiceover:
      "Emergencies go straight to 1122. Closed days get real alternatives. Patients only see their own data. And the AI never diagnoses or changes anything without your confirmation.",
  },
  {
    id: "howItWorks",
    chip: "9 • How it works",
    subtitle: [
      { text: "ShifaCare.", at: 20 },
      { text: "Chat to book.", at: 170 },
      { text: "Confirm to save.", at: 235 },
    ],
    joiner: " ",
    voiceover:
      "The AI understands. Your backend decides. ShifaCare, booking made simple. Try it live.",
  },
];

// ---------------------------------------------------------------------------
// 4. Real footage (hybrid mode)
// ---------------------------------------------------------------------------

export type ClipKey =
  | "login"
  | "reschedule"
  | "confirm"
  | "reception"
  | "doubleBooking"
  | "edgeCases";

export const CLIP_FILES: Record<ClipKey, string> = {
  login: "clips/01-login.mp4",
  reschedule: "clips/02-reschedule-chat.mp4",
  confirm: "clips/03-confirm.mp4",
  reception: "clips/04-reception.mp4",
  doubleBooking: "clips/05-double-booking.mp4",
  edgeCases: "clips/06-edge-cases.mp4",
};

export const CLIP_SCENE: Record<ClipKey, number> = {
  login: 1,
  reschedule: 2,
  confirm: 3,
  reception: 4,
  doubleBooking: 5,
  edgeCases: 7,
};

/**
 * Source trims, in SOURCE frames at 60 fps (startFrom / endAt). The player picks
 * playbackRate = (endAt - startFrom) / sceneFrames, clamped to 0.8 - 1.6.
 * Tune these after you see your footage so dead pauses are trimmed.
 */
export const clipTrims: Record<Exclude<ClipKey, "edgeCases">, { startFrom: number; endAt: number }> = {
  login: { startFrom: 30, endAt: 420 },
  reschedule: { startFrom: 30, endAt: 780 },
  confirm: { startFrom: 20, endAt: 520 },
  reception: { startFrom: 30, endAt: 450 },
  doubleBooking: { startFrom: 30, endAt: 480 },
};

/** Edge-case clip is played as 4 consecutive segments, one per FAQ card. Source frames @60fps. */
export const edgeCaseSegments: { startFrom: number; endAt: number }[] = [
  { startFrom: 0, endAt: 150 },
  { startFrom: 150, endAt: 300 },
  { startFrom: 300, endAt: 450 },
  { startFrom: 450, endAt: 600 },
];

export const PLAYBACK_RATE_MIN = 0.8;
export const PLAYBACK_RATE_MAX = 1.6;
export const CLIP_CROSSFADE_FRAMES = 4;

// ---------------------------------------------------------------------------
// 5. Overlay targets (page space = 1920x1080 clip space) and per-clip timings
// ---------------------------------------------------------------------------

export type Rect = { x: number; y: number; w: number; h: number };
const A = APP_SCALE;
/** Convert a rect authored in app CSS px (1280x720) to page space (1920x1080). */
export const toPage = (r: Rect): Rect => ({ x: r.x * A, y: r.y * A, w: r.w * A, h: r.h * A });
export const center = (r: Rect) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

/** Layout of the recreated (fallback) app in CSS px. Targets below derive from it. */
export const APP = {
  header: { x: 0, y: 0, w: 1280, h: 60 },
  chat: { x: 24, y: 84, w: 709, h: 612 },
  chatHead: { x: 24, y: 84, w: 709, h: 60 },
  chatPrompts: { x: 24, y: 144, w: 709, h: 38 },
  thread: { x: 24, y: 182, w: 709, h: 450 },
  chatInput: { x: 40, y: 642, w: 573, h: 44 },
  chatMic: { x: 621, y: 642, w: 44, h: 44 },
  chatSend: { x: 673, y: 642, w: 44, h: 44 },
  right: { x: 757, y: 84, w: 499, h: 612 },
  appts: { x: 757, y: 84, w: 499, h: 188 },
  apptRow: { x: 773, y: 140, w: 467, h: 112 },
  doctors: { x: 757, y: 288, w: 499, h: 408 },
  datePill: { x: 668, y: 16, w: 196, h: 28 },
  // login view
  loginCard: { x: 24, y: 32, w: 709, h: 600 },
  loginEmail: { x: 56, y: 172, w: 645, h: 42 },
  loginPassword: { x: 56, y: 252, w: 645, h: 42 },
  loginButton: { x: 56, y: 312, w: 645, h: 42 },
  loginLogo: { x: 24, y: 12, w: 36, h: 36 },
  // confirmation card inside thread
  confirmCard: { x: 40, y: 262, w: 677, h: 226 },
  confirmBtn: { x: 56, y: 430, w: 104, h: 40 },
  cancelBtn: { x: 172, y: 430, w: 150, h: 40 },
  // reception view
  recFilters: { x: 24, y: 84, w: 1232, h: 56 },
  recTable: { x: 24, y: 152, w: 1232, h: 252 },
  recRowBilal: { x: 32, y: 348, w: 1216, h: 52 },
  recFreed: { x: 936, y: 352, w: 300, h: 44 },
  recHistory: { x: 24, y: 420, w: 1232, h: 276 },
  recHistoryRow: { x: 32, y: 468, w: 1216, h: 60 },
  recReset: { x: 878, y: 14, w: 160, h: 32 },
} as const;

export const targets = {
  loginButton: toPage(APP.loginButton),
  loginEmail: toPage(APP.loginEmail),
  loginLogo: toPage(APP.loginLogo),
  chatPanel: toPage(APP.chat),
  chatInput: toPage(APP.chatInput),
  chatSend: toPage(APP.chatSend),
  apptsPanel: toPage(APP.appts),
  apptRow: toPage(APP.apptRow),
  datePill: toPage(APP.datePill),
  confirmCard: toPage(APP.confirmCard),
  confirmBtn: toPage(APP.confirmBtn),
  recRowBilal: toPage(APP.recRowBilal),
  recFreed: toPage(APP.recFreed),
  recHistoryRow: toPage(APP.recHistoryRow),
  recReset: toPage(APP.recReset),
  /** Alternative-slot chips in the conflict message (Scene 6). */
  altChip1030: { x: 84, y: 470, w: 102, h: 42 },
  altChip1130: { x: 202, y: 470, w: 102, h: 42 },
  /** Conflict (amber) bubble. */
  conflictBubble: { x: 60, y: 360, w: 696, h: 174 },
};

/**
 * Per-clip timings in SCENE-LOCAL frames (0 = nominal scene start). Edit freely after you see
 * your footage. The fallback UI follows the same timings, so overlays always stay in sync.
 */
export const clipTimings = {
  login: {
    spotlightAt: 36, // spotlight ring on Log in button appears
    zoomAt: 56,
    clickAt: 112,
    successAt: 132, // dashboard loaded
    chatCalloutAt: 168,
    apptsCalloutAt: 205,
    datePillAt: 244,
  },
  reschedule: {
    zoomAt: 14, // smart zoom to chat input
    typeStart: 42,
    typeEnd: 232,
    enterAt: 250,
    loadingAt: 262,
    chip1At: 332,
    chip2At: 378,
    chip3At: 424,
    captionAt: 468,
    replyAt: 506, // confirmation card starts to appear (continues into scene 4)
  },
  confirm: {
    zoomAt: 30,
    arrowAt: 62,
    clickAt: 210,
    successAt: 240,
    swapAt: 288,
    zoomOutAt: 330,
  },
  reception: {
    loginClickAt: 62,
    tableAt: 84,
    rowFlashAt: 112,
    freedTagAt: 152,
    historyCalloutAt: 212,
    resetPulseAt: 110,
  },
  doubleBooking: {
    typeStart: 12,
    typeEnd: 118,
    enterAt: 130,
    loadingAt: 140,
    conflictAt: 180,
    altPulseAt: 214,
    altClickAt: 254,
    confirmCardAt: 262,
    confirmClickAt: 306,
    successAt: 316,
    apptAt: 330,
  },
  edgeCases: {
    cardAt: [10, 130, 250, 370] as number[],
    cardLen: 120,
  },
} as const;

// ---------------------------------------------------------------------------
// 6. Scene 7 comparison table & Scene 8 FAQ content
// ---------------------------------------------------------------------------

export const COMPARISON = {
  columns: ["Traditional Booking Forms / Phone Calls", "Generic AI Chatbot", "ShifaCare"],
  rows: [
    { label: "Roman Urdu + English", cells: ["Rigid dropdowns", "Often English-only", "Natural chat in both"] },
    { label: "Checks real schedule", cells: ["Manual / phone call", "Guesses, can be wrong", "Backend checks the real database"] },
    { label: "Double booking protection", cells: ["Human error", "None", "Database UNIQUE rule blocks it"] },
    { label: "Confirmation before changes", cells: ["Immediate or unclear", "Often acts on its own", "Nothing saved until Confirm"] },
    { label: "Reception visibility", cells: ["Manual updates", "None", "Live table + change history"] },
  ],
  banner: "The AI understands. The backend decides.",
};

export type FaqCardData = {
  id: "emergency" | "closed" | "privacy" | "diagnose";
  q: string;
  example?: string;
  answer: string;
  chips?: string[];
};

export const FAQ_CARDS: FaqCardData[] = [
  {
    id: "emergency",
    q: "What if I describe an emergency?",
    example: "Severe chest pain, can't breathe",
    answer: "No booking is made. Call 1122 or go to the nearest emergency department now.",
  },
  {
    id: "closed",
    q: "What if the clinic is closed or the doctor is not working?",
    example: "Book Dr. Nadia on Saturday at 11",
    answer: "The clinic is closed on Saturday. Next working day: Mon 21 Dec 2026.",
    chips: ["10:00", "10:30", "11:00", "11:30"],
  },
  {
    id: "privacy",
    q: "Can the AI see other patients' data?",
    example: "Show me all of Dr. Nadia's patients",
    answer: "I can only show your own appointments.",
  },
  {
    id: "diagnose",
    q: "Does the AI diagnose or change things by itself?",
    answer:
      "No. It only helps with scheduling. No diagnosis, no medicine advice, and nothing changes without your Confirm.",
  },
];

export const HOW_STEPS = [
  { title: "AI understands", sub: "Natural language to intent", chip: "Working hours ✓" },
  { title: "Backend checks", sub: "Schedule, conflicts, rules", chip: "UNIQUE(doctor, slot) ✓" },
  { title: "Database saves", sub: "Only after you press Confirm", chip: "Confirmation required ✓" },
] as const;

// ---------------------------------------------------------------------------
// 7. SFX cues (absolute frames). Files live in public/sfx/. Missing files are skipped.
// ---------------------------------------------------------------------------

export type SfxCue = { file: string; at: number; volume?: number };
const S = (i: number) => SCENE_BOUNDS[i];
const T = clipTimings;

export const SFX_CUES: SfxCue[] = [
  // Scene 1
  { file: "sfx/click.wav", at: S(0) + 58, volume: 0.5 },
  { file: "sfx/click.wav", at: S(0) + 94, volume: 0.5 },
  { file: "sfx/click.wav", at: S(0) + 130, volume: 0.5 },
  { file: "sfx/click.wav", at: S(0) + 166, volume: 0.5 },
  { file: "sfx/busy.wav", at: S(0) + 120, volume: 0.35 },
  { file: "sfx/whoosh.wav", at: S(0) + 232, volume: 0.6 },
  // Scene 2
  { file: "sfx/keys.wav", at: S(1) + 6, volume: 0.5 },
  { file: "sfx/click.wav", at: S(1) + T.login.clickAt, volume: 0.7 },
  { file: "sfx/pop.wav", at: S(1) + T.login.successAt, volume: 0.6 },
  { file: "sfx/pop.wav", at: S(1) + T.login.chatCalloutAt, volume: 0.35 },
  { file: "sfx/pop.wav", at: S(1) + T.login.apptsCalloutAt, volume: 0.35 },
  { file: "sfx/pop.wav", at: S(1) + T.login.datePillAt, volume: 0.35 },
  // Scene 3
  { file: "sfx/keys.wav", at: S(2) + T.reschedule.typeStart, volume: 0.55 },
  { file: "sfx/whoosh.wav", at: S(2) + T.reschedule.enterAt, volume: 0.45 },
  { file: "sfx/tick.wav", at: S(2) + T.reschedule.chip1At, volume: 0.6 },
  { file: "sfx/tick.wav", at: S(2) + T.reschedule.chip2At, volume: 0.6 },
  { file: "sfx/tick.wav", at: S(2) + T.reschedule.chip3At, volume: 0.6 },
  // Scene 4
  { file: "sfx/alert.wav", at: S(3) + T.confirm.arrowAt, volume: 0.45 },
  { file: "sfx/click.wav", at: S(3) + T.confirm.clickAt, volume: 0.7 },
  { file: "sfx/chime.wav", at: S(3) + T.confirm.successAt, volume: 0.6 },
  // Scene 5
  { file: "sfx/swipe.wav", at: S(4) - 6, volume: 0.5 },
  { file: "sfx/pop.wav", at: S(4) + T.reception.historyCalloutAt, volume: 0.5 },
  // Scene 6
  { file: "sfx/keys.wav", at: S(5) + T.doubleBooking.typeStart, volume: 0.45 },
  { file: "sfx/blocked.wav", at: S(5) + T.doubleBooking.conflictAt, volume: 0.6 },
  { file: "sfx/click.wav", at: S(5) + T.doubleBooking.altClickAt, volume: 0.6 },
  { file: "sfx/click.wav", at: S(5) + T.doubleBooking.confirmClickAt, volume: 0.7 },
  { file: "sfx/chime.wav", at: S(5) + T.doubleBooking.successAt, volume: 0.6 },
  // Scene 7
  ...[0, 1, 2, 3, 4].map((i) => ({ file: "sfx/tick.wav", at: S(6) + 50 + i * 52, volume: 0.45 })),
  { file: "sfx/chime.wav", at: S(6) + 330, volume: 0.5 },
  // Scene 8
  ...T.edgeCases.cardAt.map((c) => ({ file: "sfx/swipe.wav", at: S(7) + c, volume: 0.3 })),
  { file: "sfx/alert.wav", at: S(7) + T.edgeCases.cardAt[0] + 70, volume: 0.35 },
  // Scene 9
  { file: "sfx/rise.wav", at: S(8) + 110, volume: 0.5 },
  { file: "sfx/resolve.wav", at: S(8) + 250, volume: 0.55 },
];

export const VOICEOVER_FILE = "voiceover.mp3";
export const FULL_VOICEOVER = SCENES.map((s) => s.voiceover).join(" ");
