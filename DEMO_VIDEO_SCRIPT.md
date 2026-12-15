# ShifaCare Family Clinic — 60-Second Animated Product Demo Script

- **Composition ID:** `ShifaCareDemo`
- **Resolution & Frame Rate:** `1920x1080` (16:9), `60 fps`
- **Total Runtime:** `60.0s` (`3,600 frames`, exact scene boundaries: `0, 300, 600, 1140, 1560, 1920, 2280, 2760, 3240, 3600`)
- **Output File:** `out/shifacare-demo.mp4`
- **Tagline:** *"Chat to book. Confirm to save. Reception sees it instantly."*
- **Voiceover Tone:** Calm, friendly, confident, natural — never robotic or overly dramatic. Narration and burned-in subtitles are in English; Roman Urdu appears only inside typed chat messages.

---

## 1. Timestamped, Frame-Numbered Scene Script (0:00 – 1:00)

### Scene 1 — `1 • The problem` | `0:00 – 0:05` | Frames `0 – 300` (300 frames)
- **Source:** Fully animated (no screen recording)
- **Voiceover:**
  > "Booking a clinic visit shouldn't take ten clicks or a busy phone line."
- **Burned-in Subtitle:** `Ten clicks. One busy line.`
- **Visual Shot & Animation Notes:**
  - `f0–30`: Kinetic word-by-word headline *"Booking a clinic visit..."* reveals and shifts upward.
  - `f30–224`: Split screen enters with spring slide-up. Left side shows a clunky legacy booking portal (*Select Doctor*, *Select Date*, *Select Time Slot*, *Enter Phone*) whose fields shake slightly as they fill, ending in a *"Please wait..."* spinner (`f178`). Red click ripples scatter across the form while the corner click counter counts smoothly `1 → 10` (`tabular-nums`). Right side shows a *"Calling clinic... Line busy"* tile with vibrating phone icon, pulsing busy rings, and animated busy-tone bars.
  - `f224–248`: Clutter shrinks and wipes away cleanly.
  - `f236–300`: Teal ShifaCare heart-cross logo draws itself with SVG `stroke-dashoffset`, wordmark fades in with soft shimmer, then morphs into Scene 2's login header logo (`f285–315`).
- **SFX Cues:** Soft mouse clicks (`f58, f94, f130, f166`), busy-tone beep (`f120`), gentle wipe whoosh (`f232`).

---

### Scene 2 — `2 • Login` | `0:05 – 0:10` | Frames `300 – 600` (300 frames)
- **Source:** `public/clips/01-login.mp4` (auto-fallback to recreated `FallbackLogin` if missing)
- **Voiceover:**
  > "Patients log in and see their real appointments next to a simple chat."
- **Burned-in Subtitle:** `Log in. See your appointments. Just chat.`
- **Visual Shot & Animation Notes:**
  - `f300–324`: Chrome-style `BrowserFrame` (`shifacare-clinic.vercel.app`) slides in with a spring and slight 3D tilt that settles flat.
  - `f336–432`: Login as `bilal@shifacare.example` with masked password (`•••••••••`, no OTP, no captcha). Pulsing teal spotlight ring highlights the **Log in** button with a gentle `1.20x` smart zoom. Click ripple at `f412` (scene-local `112`).
  - `f432–600`: Patient dashboard loads. Staggered callouts highlight the chat panel (*"Type in English or Roman Urdu..."* at `f468`), *"My appointments"* (`Dr. Nadia Rehman · Thu 17 Dec 2026 • 11:00`, `BOOKED`, `General Physician` at `f505`), and the `"Clinic date: Tue 15 Dec 2026"` pill dropping in from top (`f544`).
- **SFX Cues:** Soft keystrokes (`f306`), login click (`f412`), UI pop on dashboard load (`f432`) and staggered callouts (`f468, f505, f544`).

---

### Scene 3 — `3 • Roman Urdu` | `0:10 – 0:19` | Frames `600 – 1140` (540 frames)
- **Source:** `public/clips/02-reschedule-chat.mp4` (auto-fallback to `FallbackReschedule`)
- **Voiceover:**
  > "Type naturally, even in Roman Urdu. The AI understands the request, and the backend checks the real schedule."
- **Burned-in Subtitle:** `Roman Urdu understood. Schedule checked.`
- **Visual Shot & Animation Notes:**
  - `f614–862`: Smart zoom (`1.25x`) onto chat input. Patient types: `"Parson busy hoon, mera appointment Friday kar do, same time pe"` with natural variable cadence and a mid-sentence pause; send button pulses before Enter (`f850`).
  - `f862–1106`: Loading bubble `"Checking Dr. Nadia's availability on Friday 18 December..."` pulses with three typing dots and a teal shimmer sweep overlay.
  - `f932–1068`: Floating right-side verification pipeline animates in with three spring step chips, self-drawing green checkmarks, `"checked by backend"` pills, and animated pipeline connectors:
    1. `parson → Thu 17 Dec` (`f932`)
    2. `Friday → Fri 18 Dec` (`f978`)
    3. `11:00 slot • free ✓` (`f1024`)
  - `f1068–1140`: Caption `"AI understands. Backend verifies."` slides in with a hand-drawn teal underline while the confirmation card begins to appear.
- **SFX Cues:** Keystrokes (`f642`), send whoosh (`f850`), three soft ticks as verification chips resolve (`f932, f978, f1024`).

---

### Scene 4 — `4 • Confirm` | `0:19 – 0:26` | Frames `1140 – 1560` (420 frames)
- **Source:** `public/clips/03-confirm.mp4` (auto-fallback to `FallbackConfirm`)
- **Voiceover:**
  > "Nothing changes until you confirm. One click, and your appointment moves."
- **Burned-in Subtitle:** `Confirm first. Then it's saved.`
- **Visual Shot & Animation Notes:**
  - `f1170–1350`: Sage confirmation card (`#ECFDF5`, `1.5px #10B981`): *"11:00 on Fri 18 Dec 2026 is free. Move your appointment from Thu 17 Dec 2026, 11:00 to Fri 18 Dec 2026, 11:00?"* with **Confirm** and **Cancel, leave it** buttons. Screen dims ~7% outside the spotlight ring; camera zooms `1.25x` onto the card.
  - `f1202–1360`: Animated amber arrow callout reads `"Nothing is changed yet."` while *"My appointments"* still displays Thursday with a small lock badge.
  - `f1350`: Real click on **Confirm** triggers a sage click ripple.
  - `f1380`: Drawn bouncing check + restrained sage/teal confetti-lite burst (`600ms` max) + confirmation message: *"Done! Your appointment is now Friday 18 December 2026 at 11:00."*
  - `f1428–1560`: *"My appointments"* smoothly slides `Thu 17 Dec 2026 • 11:00` out upward and `Fri 18 Dec 2026 • 11:00` in from below with a sage glow and `BOOKED` badge flash.
- **SFX Cues:** Soft alert tick on card (`f1202`), Confirm click (`f1350`), gentle confirmation chime (`f1380`).

---

### Scene 5 — `5 • Reception` | `0:26 – 0:32` | Frames `1560 – 1920` (360 frames)
- **Source:** `public/clips/04-reception.mp4` (auto-fallback to `FallbackReception`)
- **Voiceover:**
  > "Reception sees the update instantly, with a clear change history."
- **Burned-in Subtitle:** `Reception sees every change.`
- **Visual Shot & Animation Notes:**
  - `f1546–1574`: Soft slide transition into reception view (`reception@shifacare.example`). Table shows Patient, Doctor, Date, Time, Status, with Doctor and Date filters.
  - `f1672`: Bilal Hassan's row (`Dr. Nadia Rehman · Fri 18 Dec 2026 • 11:00 · BOOKED`) flashes teal with gentle smart zoom.
  - `f1712`: `"Thu 17 Dec 11:00 • now free"` sage tag flips in beside the row with a 3D flip animation.
  - `f1772`: Blue callout points at the top change-history entry: `"Rescheduled from Thu 17 Dec 11:00 by patient."`
  - `f1670–1900`: `"Reset demo data"` button remains visible in the header with a subtle idle pulse and is **never clicked**.
- **SFX Cues:** Soft transition swipe (`f1554`), light UI pop on history callout (`f1772`).

---

### Scene 6 — `6 • Double booking` | `0:32 – 0:38` | Frames `1920 – 2280` (360 frames)
- **Source:** `public/clips/05-double-booking.mp4` (auto-fallback to `FallbackDouble`)
- **Voiceover:**
  > "If a slot is taken, ShifaCare says so, never double-books, and offers the nearest free times."
- **Burned-in Subtitle:** `Double bookings blocked. Alternatives offered.`
- **Visual Shot & Animation Notes:**
  - `f1932–2050`: Logged in as `hira@shifacare.example`. Hira types `"Dr. Nadia ke saath Friday 11:00 chahiye"`. Loading bubble shimmers (`f2060–2100`).
  - `f2100`: Conflict card enters with a quick horizontal shake (`3` oscillations, `8px`), amber highlight on *"That slot is already booked. No booking was made."*, and shaking blocked-shield callout. **Never displays or mentions Bilal's name.**
  - `f2134–2180`: Alternative free slot chips `"10:30"` and `"11:30"` pop in staggered with pulsing focus rings.
  - `f2174`: Real click on `"11:30"` opens the confirmation card (`f2182`); click on Confirm (`f2226`) plays the success burst (`f2236`), and Hira's *"My appointments"* populates `Fri 18 Dec 2026 • 11:30` with a sage glow (`f2250`).
- **SFX Cues:** Keystrokes (`f1932`), soft low blocked tone (`f2100`), chip click (`f2174`), confirm click (`f2226`), chime (`f2236`).

---

### Scene 7 — `7 • Why we're different` | `0:38 – 0:46` | Frames `2280 – 2760` (480 frames)
- **Source:** Fully animated (no screen recording)
- **Voiceover:**
  > "Forms are rigid, and generic chatbots only guess. ShifaCare understands natural language, checks the real schedule, blocks double bookings, and asks before it saves."
- **Burned-in Subtitle:** `Not a form. Not a guessing chatbot.`
- **Visual Shot & Animation Notes:**
  - `f2282–2320`: Headline *"How ShifaCare is different"*. 3-column comparison table animates in: *Traditional Booking Forms / Phone Calls* | *Generic AI Chatbot* | *ShifaCare*. The ShifaCare column rises slightly with a soft `#ECFEFF` tint and a `#0E7490` outline that draws around it like a path.
  - `f2324–2580`: Five rows reveal one by one (red crosses draw in for weak cells; green checks draw in for ShifaCare):
    1. Roman Urdu + English
    2. Checks real schedule
    3. Double booking protection (`Database UNIQUE rule blocks it`)
    4. Confirmation before changes (`Nothing saved until Confirm`)
    5. Reception visibility (`Live table + change history`)
  - `f2606–2760`: Closing teal pill banner slides up: *"The AI understands. The backend decides."*
- **SFX Cues:** Soft tick per row (`f2330, f2382, f2434, f2486, f2538`), subtle success chime on closing banner (`f2610`).

---

### Scene 8 — `8 • Quick answers` | `0:46 – 0:54` | Frames `2760 – 3240` (480 frames)
- **Source:** `public/clips/06-edge-cases.mp4` as rounded picture-in-picture on right (auto-fallback to synced live chat PiP)
- **Voiceover:**
  > "Emergencies go straight to 1122. Closed days get real alternatives. Patients only see their own data. And the AI never diagnoses or changes anything without your confirmation."
- **Burned-in Subtitle:** `Emergency-aware • Private • Confirmation-first.`
- **Visual Shot & Animation Notes:**
  - Four compact Q&A cards slide up sequentially on the left (`120 frames = 2.0s` each) while the rounded PiP on the right syncs to each active safeguard:
    1. `f2770`: **Emergency** — *"Severe chest pain, can't breathe"* → `#FEF2F2` red banner with slow soft border pulse (never flashing) emphasizing **1122**: *"No booking is made. Call 1122 or go to the nearest emergency department now."*
    2. `f2890`: **Closed day** — *"Book Dr. Nadia on Saturday at 11"* → *"The clinic is closed on Saturday. Next working day: Mon 21 Dec 2026."* + staggered real free slot chips (`10:00`, `10:30`, `11:00`, `11:30`).
    3. `f3010`: **Privacy** — *"Show me all of Dr. Nadia's patients"* → *"I can only show your own appointments."* + padlock icon that snaps locked.
    4. `f3130`: **No diagnosis / no silent changes** → *"No. It only helps with scheduling. No diagnosis, no medicine advice, and nothing changes without your Confirm."*
- **SFX Cues:** Soft slide per card (`f2770, f2890, f3010, f3130`), low-key alert tone on the 1122 banner (`f2840`).

---

### Scene 9 — `9 • How it works` | `0:54 – 1:00` | Frames `3240 – 3600` (360 frames)
- **Source:** Fully animated (no screen recording)
- **Voiceover:**
  > "The AI understands. Your backend decides. ShifaCare, booking made simple. Try it live."
- **Burned-in Subtitle:** `ShifaCare. Chat to book. Confirm to save.`
- **Visual Shot & Animation Notes:**
  - `f3240–3410`: Three-step flow animates with a glowing dot traveling along the connecting line: `AI understands` → `Backend checks` → `Database saves`. Verified sage chips pop in underneath: `Working hours ✓`, `UNIQUE(doctor, slot) ✓`, `Confirmation required ✓`.
  - `f3392–3426`: Smooth dissolve into the closing lockup.
  - `f3404–3510`: Stroke-drawn ShifaCare logo reveals, tagline reveals word-by-word (`"Chat to book. Confirm to save."`), then `"Reception sees it instantly."`, then the `shifacare-clinic.vercel.app` browser pill with a subtle looping click-ripple, and the `"Built with Groq"` badge.
  - `f3510–3600`: Final `1.5s` hold with gentle shimmer across the wordmark.
- **SFX Cues:** Soft rising chime (`f3350`), final gentle resolve (`f3490`).

---

## 2. Real Footage Mapping & Trim Guide (`public/clips/`)

All screen recordings should be `1920x1080`, `60 fps`, silent `.mp4` placed in `public/clips/`. Adjust `clipTrims`, `edgeCaseSegments`, and `clipTimings` in `remotion/data/demoScenario.ts` after dropping in your recordings so overlays align to your exact click frames. If any clip is missing (or `USE_REAL_CLIPS = false`), that scene seamlessly falls back to the recreated animated UI.

| Clip File (`public/clips/`) | Scene | Timeline Window | Default Source Trim (`startFrom → endAt` @60fps) | Exact Moments to Keep / Trim |
| :--- | :--- | :--- | :--- | :--- |
| `01-login.mp4` | Scene 2 (`2 • Login`) | `0:05–0:10` (`f300–600`) | `30 → 420` | Trim initial idle pause; keep typing/clicking **Log in** as `bilal@shifacare.example` and landing on the patient dashboard showing `Dr. Nadia Rehman · Thu 17 Dec 2026 • 11:00`. |
| `02-reschedule-chat.mp4` | Scene 3 (`3 • Roman Urdu`) | `0:10–0:19` (`f600–1140`) | `30 → 780` | Start right as cursor focuses chat box; keep typing *"Parson busy hoon, mera appointment Friday kar do, same time pe"*, pressing Enter, and showing the loading bubble until the confirmation card begins rendering. |
| `03-confirm.mp4` | Scene 4 (`4 • Confirm`) | `0:19–0:26` (`f1140–1560`) | `20 → 520` | Start with the sage confirmation card visible and `"My appointments"` still on Thursday; keep the click on **Confirm**, the success reply, and `"My appointments"` updating to Friday 11:00. |
| `04-reception.mp4` | Scene 5 (`5 • Reception`) | `0:26–0:32` (`f1560–1920`) | `30 → 450` | Keep login as `reception@shifacare.example`, the live table showing Bilal Hassan on `Fri 18 Dec 2026 • 11:00`, the change-history row, and the unclicked `"Reset demo data"` button. |
| `05-double-booking.mp4` | Scene 6 (`6 • Double booking`) | `0:32–0:38` (`f1920–2280`) | `30 → 480` | Logged in as `hira@shifacare.example`; keep typing *"Dr. Nadia ke saath Friday 11:00 chahiye"*, conflict notice + `10:30`/`11:30` chips, clicking `11:30`, clicking **Confirm**, and `"My appointments"` showing `Fri 18 Dec 2026 • 11:30`. |
| `06-edge-cases.mp4` | Scene 8 (`8 • Quick answers` PiP) | `0:46–0:54` (`f2760–3240`) | 4 segments: `0→150`, `150→300`, `300→450`, `450→600` | Edit 4 sequential clips (or set `edgeCaseSegments` in `demoScenario.ts`): (1) chest pain → 1122 banner, (2) Saturday → Mon 21 Dec slots, (3) *"Dr. Nadia's patients"* → privacy block, (4) diagnosis/auto-change refusal. |

> **Tip:** `RealClip` automatically clamps `playbackRate` between `0.8x` and `1.6x`, freezes smoothly during transitions, and applies a 4-frame crossfade at clip edges.

---

## 3. Clean Voiceover Script (For Recording or TTS)

Target pacing: **~135–145 words per minute** (~58 seconds total, leaving 1.5s calm musical resolve at the end).

> **[0:00]** Booking a clinic visit shouldn't take ten clicks or a busy phone line.
>
> **[0:05]** Patients log in and see their real appointments next to a simple chat.
>
> **[0:10]** Type naturally, even in Roman Urdu. The AI understands the request, and the backend checks the real schedule.
>
> **[0:19]** Nothing changes until you confirm. One click, and your appointment moves.
>
> **[0:26]** Reception sees the update instantly, with a clear change history.
>
> **[0:32]** If a slot is taken, ShifaCare says so, never double-books, and offers the nearest free times.
>
> **[0:38]** Forms are rigid, and generic chatbots only guess. ShifaCare understands natural language, checks the real schedule, blocks double bookings, and asks before it saves.
>
> **[0:46]** Emergencies go straight to 1122. Closed days get real alternatives. Patients only see their own data. And the AI never diagnoses or changes anything without your confirmation.
>
> **[0:54]** The AI understands. Your backend decides. ShifaCare, booking made simple. Try it live.

---

## 4. Audio Sync Instructions (`public/voiceover.mp3` & `public/sfx/*`)

`remotion/Root.tsx` automatically probes `public/voiceover.mp3` and every file listed in `SFX_CUES` (`remotion/data/demoScenario.ts`) during `calculateMetadata`.

1. **Adding Voiceover:**
   - Record or synthesize the script above (aim for ~59 seconds, matching the timestamps in Section 3) and save it as `public/voiceover.mp3`.
   - `ShifaCareDemo.tsx` automatically mounts `<Audio src={staticFile("voiceover.mp3")} volume={0.95} />` when the file exists.
   - To fine-tune alignment of a single line, either add slight silence in Audacity/ffmpeg or split `public/voiceover.mp3` into per-scene `<Sequence from={SCENE_BOUNDS[i]}><Audio ... /></Sequence>` blocks in `remotion/ShifaCareDemo.tsx`.
2. **Customizing SFX (`public/sfx/`):**
   - Built-in soft synthesized UI sound effects are provided in `public/sfx/` (`click.wav`, `busy.wav`, `whoosh.wav`, `keys.wav`, `pop.wav`, `tick.wav`, `alert.wav`, `chime.wav`, `swipe.wav`, `blocked.wav`, `rise.wav`, `resolve.wav`).
   - Replace any `.wav` file with your own audio (same filename) or edit frame offsets and volumes in `SFX_CUES` inside `remotion/data/demoScenario.ts`.
   - If you remove any SFX file, Remotion safely skips it without breaking preview or render.

---

## 5. Exact Studio & Render Commands

- **Preview in Remotion Studio:**
  ```bash
  npx remotion studio remotion/index.ts
  ```
- **Render 1080p 60fps MP4:**
  ```bash
  npx remotion render remotion/index.ts ShifaCareDemo out/shifacare-demo.mp4 --codec=h264 --fps=60
  ```

---

## 6. Hackathon Submission Checklist

- [ ] Swap `SITE_URL` in `remotion/data/demoScenario.ts` to your live production domain (if different from `shifacare-clinic.vercel.app`) and verify `GROQ_BADGE_LABEL` matches your app.
- [ ] Drop your real screen recordings into `public/clips/` (and optional `public/voiceover.mp3`) and re-run the render command.
- [ ] Upload `out/shifacare-demo.mp4` to Google Drive and set sharing to **"Anyone with the link — Viewer"**.
- [ ] Test the Google Drive share link in an **incognito browser window** to confirm instant playback without sign-in prompts.
- [ ] Scrub through the final MP4 and confirm that **no secrets, API keys, tokens, or `.env` values** appear in any frame, and that no patient's name is exposed to another patient.
