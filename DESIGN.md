# ShifaCare Family Clinic — Design System (`DESIGN.md`)

## 1. Design Philosophy & Atmosphere
ShifaCare Family Clinic feels calm, trustworthy, and approachable rather than cold or sterile. It pairs a warm off-white canvas (`#F8FAFC`) with crisp white surfaces (`#FFFFFF`), a deep clinical teal primary (`#0E7490`) supported by clinical blue (`#0284C7`) for navigation and interactive accents, and soft sage green (`#10B981`) for healing, confirmation, and healthy/available states.

---

## 2. Color Tokens (Hex & Usage)

### Canvas, Surfaces & Borders
| Element / Surface | Hex | Notes & Usage |
| :--- | :--- | :--- |
| **App Background (Warm Off-White)** | `#F8FAFC` | Main page backdrop behind cards and panels |
| **Elevated Card / Panel Surface** | `#FFFFFF` | Primary cards, chat container, appointment rows, modals |
| **Subtle Inset / Table Header / Stripe** | `#F1F5F9` | Secondary pills, filter bars, table headers, subtle callout fills |
| **Sage Tint Surface** | `#ECFDF5` | Confirmed booking cards, success banners, "Available / Open" tags |
| **Teal Tint Surface** | `#ECFEFF` | Active slot highlight, clinic date pill, AI assistant info badge |
| **Blue Tint Surface** | `#F0F9FF` | Secondary links/tags, info callouts |
| **Amber Warning Tint** | `#FFFBEB` | Pending confirmation notice, schedule/slot conflict notice |
| **Emergency Alert Tint** | `#FEF2F2` | Urgent/1122 emergency notice banner only |
| **Default Border / Divider** | `#E2E8F0` | Card borders, input borders, table row dividers, hairlines |
| **Strong / Focus Border** | `#0E7490` | Focused inputs, active tabs, selected slot cards |
| **Sage Border** | `#A7F3D0` | Borders on `#ECFDF5` confirmed/success cards |
| **Emergency Border** | `#FECACA` | Borders on `#FEF2F2` emergency callouts |

### Typography Colors
| Text Role | Hex | Contrast & Usage |
| :--- | :--- | :--- |
| **Primary Headings & Body Copy** | `#0F172A` | Main titles, patient/doctor names, chat messages, form labels |
| **Secondary / Muted Text** | `#475569` | Subtitles, specialties, timestamps, helper hints, loading text |
| **Subtle Metadata / Captions** | `#64748B` | Table headers, secondary captions, slot duration labels |
| **Primary Button Text** | `#FFFFFF` | Text on `#0E7490` primary CTA buttons |
| **Secondary / Confirm Button Text** | `#FFFFFF` | Text on `#10B981` or `#059669` confirm actions |
| **Teal Accent Text / Links** | `#0E7490` | Brand accents, active links, primary focus indicators |
| **Clinical Blue Text / Links** | `#0284C7` | Secondary interactive links, doctor/schedule badges |
| **Success / Confirmed Text** | `#047857` | Confirmed booking status, available slot text on `#ECFDF5` |
| **Warning / Pending Text** | `#B45309` | Awaiting confirmation text, closed/unavailable explanation text |
| **Emergency Text** | `#B91C1C` | Urgent 1122 emergency warning text on `#FEF2F2` |

### Buttons, Badges, Inputs & Chat Bubbles
| Component / State | Background | Text Color | Border / Ring |
| :--- | :--- | :--- | :--- |
| **Primary Button (Default)** | `#0E7490` | `#FFFFFF` | `none` (`1px solid #0E7490`) |
| **Primary Button (Hover)** | `#155E75` | `#FFFFFF` | `none` |
| **Secondary Action Button (e.g., Filter / View)** | `#FFFFFF` | `#0F172A` | `1px solid #CBD5E1` (hover `#0284C7` / `#F8FAFC`) |
| **Confirm Action Button** | `#10B981` | `#FFFFFF` | `1px solid #059669` (hover `#059669`) |
| **Cancel / Destructive / Reset Button** | `#FFFFFF` | `#B91C1C` | `1px solid #FCA5A5` (hover `#FEF2F2`) |
| **Disabled Button** | `#E2E8F0` | `#94A3B8` | `1px solid #E2E8F0` |
| **Text Input & Chat Box (Default)** | `#FFFFFF` | `#0F172A` | `1px solid #CBD5E1` (placeholder `#94A3B8`) |
| **Text Input & Chat Box (Focus)** | `#FFFFFF` | `#0F172A` | `1.5px solid #0E7490` + subtle `#CFFAFE` ring |
| **Patient Chat Bubble (User)** | `#0284C7` | `#FFFFFF` | `none` |
| **Assistant Chat Bubble (AI)** | `#F1F5F9` | `#0F172A` | `1px solid #E2E8F0` |
| **Confirmation Card in Chat** | `#ECFDF5` | `#0F172A` | `1.5px solid #10B981` |
| **Badge: `BOOKED`** | `#ECFDF5` | `#047857` | `1px solid #A7F3D0` |
| **Badge: `CANCELLED` / `CLOSED`** | `#F1F5F9` | `#475569` | `1px solid #CBD5E1` |
| **Badge: Specialty / Info** | `#F0F9FF` | `#0369A1` | `1px solid #BAE6FD` |
| **Clinic Date Pill (`Tue 15 Dec 2026`)** | `#ECFEFF` | `#0E7490` | `1px solid #A5F3FC` |

---

## 3. Typography, Spacing & Layout Rules
- **Font Family:** Clean modern sans-serif stack (`Inter`, `Plus Jakarta Sans`, or system UI sans) with `tabular-nums` on all dates, times (`10:00`, `11:00`, `16:00`), and appointment counts so times and columns align cleanly.
- **Scale:** Clear visual hierarchy—page title `24px–28px` semibold (`#0F172A`), section headings `16px–18px` semibold, body/chat `14px–15px` regular (`line-height: 1.5`), badges/labels `12px` medium/semibold.
- **Radii:** `12px–16px` for cards and panels, `10px` for inputs and buttons, `8px` for confirmation/table rows, `9999px` for status pills and badges.
- **Elevation:** Soft, low-contrast shadows (`0 1px 3px rgba(15, 23, 42, 0.05)`)—avoid heavy drop shadows or neon gradients.
- **Layout:** Responsive single-column on mobile and split workspace on desktop (chat + confirmation card alongside "My appointments" on patient view; filter bar + appointments table + change history + reset control on reception view).