# SkillBridge Visual Design Specification (`DESIGN_SPEC.md`)

> Extracted from the **CareerAI** reference project (`https://github.com/meoxx009/career-AI.git`, cloned to `./_reference`) and its live Vercel deployment (`https://career-ai-trevors.vercel.app`).  
> **Scope**: Visual language, tokens, layout rhythm, typography, component states, and SkillBridge mapping only.

---

## 1. Source & Method

- **Live Deployed URL**: `https://career-ai-trevors.vercel.app`
  - **Discovered via**: `_reference/README.md` (Live Demo badge/link) and `https://api.github.com/repos/meoxx009/career-AI` (`homepage` field + 25 Vercel deployment records).
- **Local Reference Repository**: `./_reference` (Vite `8.3.0`, React `19.2.8`, TypeScript `~6.0.2`, React Router `7.18.4`, Lucide React `1.49.0`, custom CSS3 design tokens — no Tailwind CSS active in production entry).
- **Viewports Inspected**: Desktop `1440×900` (webview CSS layout width `1264.8px` under host DPI scaling) and Mobile `375×812`.
- **Style Extraction Method**:
  - `webview_browser` disallows `page.evaluate()` / `window.getComputedStyle()`, so exact declarations were read directly from the live deployed CSS bundle (`https://career-ai-trevors.vercel.app/assets/index-Bsp_lhha.css`, 15,203 bytes) and cross-checked against `_reference/src/styles/tokens.css`, `_reference/src/styles/globals.css`, live DOM `boundingBox()` measurements, and visual inspection of 19 captured screenshots.
  - **Critical Live vs. Code Discrepancy**: `_reference/src/main.tsx` imports `./styles/globals.css` **only** and omits `./index.css`. As a result, `.hero-art`, `.wave-field`, `.hero-stamp`, `.path-grid`, `.path-card`, `.practice-card`, `.question-card`, and `.footer-cta` rules in `src/index.css` are **not present** in the live bundle (`/assets/index-Bsp_lhha.css`). On the live site, `.hero-art` renders as stacked unstyled text and `.path-card` stacks full-width (`1132px`) instead of a 3-column grid. Both the live behavior and the intended `src/index.css` / `docs/DESIGN.md` layouts are documented below.

### Screenshot Index (`./docs/reference-screens/`)

| Filename | Viewport | Route / State | What It Shows |
|---|---|---|---|
| `landing-default-1440.png` | 1440×900 | `/` default | Header (`career/ai`, 8 nav links, `Sign In`, `Find my direction →`), orange ambient top glow, `FIND YOUR NEXT MOVE.` hero, CTAs, unstyled `ONE STEP AT A TIME`, top of Step 01–03 cards. |
| `landing-paths-1440.png` | 1440×900 | `/` scrolled | Starter paths (`Backend Developer` `#FF6D1F` featured card, `Data Analyst` `#F5E7C6` cotton card) stacked full-width (`1132px`). |
| `landing-footer-1440.png` | 1440×900 | `/` hero pass | Top hero state during scroll/footer capture pass (`footer.site-footer` visible cleanly in `onboarding-step2-1440.png`). |
| `landing-hover-1440.png` | 1440×900 | `/` hover `#startButton` | Primary CTA hover state (`#C94E14` deep tangerine background, `#FAF3E1` linen text). |
| `modal-auth-1440.png` | 1440×900 | `/` Auth Modal | `SIGN IN TO CAREERAI` centered modal (`#101415`), `blur(4px)` backdrop, Google button, icon-prefixed email/password inputs with `#FFB38A` focus ring, `Explore Sample Demo (Rahul)`. |
| `onboarding-step1-1440.png` | 1440×900 | `/onboarding` initial | Caught initial lazy-chunk `<RouteLoadingFallback>` spinner state before Step 1 mounted. |
| `onboarding-focus-1440.png` | 1440×900 | `/onboarding` Step 1 | Loaded Step 01 of 03 (`LEARNER STAGE & ACADEMIC CONTEXT`), `01/03` progress, `6px` tangerine meter, dark `#222222` container, `#101415` inputs, stage radio cards. |
| `onboarding-step2-1440.png` | 1440×900 | `/onboarding` bottom + footer | Bottom of onboarding form (`CGPA` notice, `Cancel ←`, `Continue ↗`) and 3-column `footer.site-footer`. |
| `paths-default-1440.png` | 1440×900 | `/paths` (Demo) | `FICTIONAL DEMO DATA` header badge, `CAREER PATH COMPARISON`, `CURRENT CONTEXT` dark card, and `BranchingPathTree` root node. |
| `gap-default-1440.png` | 1440×900 | `/paths/backend-developer` | `BACKEND DEVELOPER`, `ACTIVE TARGET ROLE` badge, `#FAF3E1` linen summary card (`67%` alignment, `65%` coverage bar), `Explain Alignment with AI`, `View Roadmap`. |
| `roadmap-default-1440.png` | 1440×900 | `/roadmap` (Demo) | `SMALL STEPS. REAL PROOF.`, `8 HRS / WEEK`, `Reschedule Plan`, gap summary banner, `25% Plan Completed` `ScoreRing`, and `#F5E7C6` cotton `Study Budget Pacing` card. |
| `design-system-1440.png` | 1440×900 | `/design-system` | `PRODUCTION FOUNDATION.`, button primitives (`Primary`, `Secondary`, `Quiet`, `Text`, `Disabled`), and surface contrast cards (`#FAF3E1`, `#F5E7C6`, `#222222`). |
| `route-loading-1440.png` | 1440×900 | Lazy chunk loading | Centered `36px` tangerine-arc spinner with `"Loading page... Preparing deterministic tools & workspace"`. |
| `landing-default-375.png` | 375×812 | `/` mobile | Mobile header (`70px`), hidden `.top-nav`, visible hamburger `.mobile-menu-btn`, `h1` scaled to `56px`, stacked Step 01–03 cards. |
| `nav-drawer-375.png` | 375×812 | `/` mobile drawer | Right slide-over `.mobile-nav-drawer` (`318.91×812px`, `#222222`), `FICTIONAL DEMO DATA` pill, vertical nav links, `Sign In / Create Account`, `Reset Demo Data`. |
| `onboarding-step1-375.png` | 375×812 | `/onboarding` mobile | Mobile Step 01 (`3.5rem` title, progress bar, dark card; reveals right-edge clipping of long input/radio text in reference at `375px`). |
| `paths-default-375.png` | 375×812 | `/paths` mobile | Mobile `CAREER PATH COMPARISON`, stacked header badges (`FICTIONAL DEMO DATA` wrapping onto 2 lines), full-width CTA and context card. |
| `gap-default-375.png` | 375×812 | `/paths/backend-developer` mobile | Mobile `BACKEND DEVELOPER`, stacked `#FAF3E1` linen alignment card with `67%` and `65%` coverage meter. |
| `roadmap-default-375.png` | 375×812 | `/roadmap` mobile | Mobile `SMALL STEPS. REAL PROOF.`, right-aligned plan meta, stacked 4-metric gap summary card. |

---

## 2. Pages / Screens & Layout Architecture

### Global Shell (`AppShell.tsx`)
- **Container**: `.shell` = `width: min(1180px, calc(100% - 48px))` (`24px` gutters desktop, collapsing at `<=900px`, `<=650px`, `<=480px`), `margin-inline: auto`.
- **Ambient Layer**: `.ambient-top` and `.ambient-bottom` absolutely positioned behind content, plus fixed `body::before` fractal noise overlay (`opacity: 0.045`, `pointer-events: none`).
- **Header (`.site-header`)**: `height: 84px` desktop (`70px` at `<=650px`), `border-bottom: 1px solid rgba(250, 243, 225, 0.14)`, flex `space-between`.
- **Main (`#main-content`)**: `.shell`, `padding: 40px 0`, `min-height: calc(100vh - 180px)`.
- **Footer (`.site-footer`)**: `.shell`, `margin-top: 60px`, `padding: 64px 0 40px`, `border-top: 1px solid rgba(250, 243, 225, 0.14)`. `3`-column desktop grid (`2fr 1fr 1fr`, `gap: 48px`) collapsing to `1fr` (`gap: 32px`) at `<=768px`, plus bottom disclaimer row.

### Screen Breakdown
1. **Landing (`/`)**:
   - **Hero**: Eyebrow + `h1` (`FIND YOUR NEXT MOVE.`) + lede (`max-width: 430px`) + flex CTA row (`gap: 12px`) + `.hero-art` block (intended 2-col `1fr 0.82fr`, `gap: 50px` in `index.css`; single column on live site because `index.css` is unimported).
   - **Starting Point (`01`)**: Section intro + `.starting-cards-grid` (`repeat(3, 1fr)`, `gap: 18px`, `padding-bottom: 120px`; collapses to `1fr` at `<=900px`). Alternates `dark-card` (`#222222`), `linen-card` (`#FAF3E1`), `cotton-card` (`#F5E7C6`).
   - **Starter Paths (`02`)**: Heading row + 3 cards (`featured-card` `#FF6D1F`, `cotton-card` `#F5E7C6`, `natural-card` `#9F886F`; `3`-col in `index.css`, full-width stacked on live site).
   - **Practice Preview (`03`)**: Split linen/dark card (`practice-card` / `question-card` in `index.css`).
   - **Footer CTA**: Centered display heading + primary/quiet CTA pair + synthetic demo disclaimer.
2. **Onboarding (`/onboarding`)**:
   - Centered `max-width: 780px`.
   - Top bar (`Back` link + `Save Draft`) → Header (`eyebrow` + monospace `01/03`, `h1`, description, `ScoreMeter` `6px` bar) → Single `DarkCard` (`padding: 32px`, inner `grid` `gap: 24px–28px`) → Bottom `flex space-between` action bar (`Previous` + `Continue ↗`).
3. **Paths Comparison (`/paths`)**:
   - `max-width: 1120px`.
   - Header (`h1` + description + `Launch Unified Path Builder` CTA) → `Current Context` `DarkCard` (`padding: 24px 28px`, inline expandable editor) → `BranchingPathTree` (centered root node `#101415` with `#FF6D1F` border → `2px` vertical stem → `repeat(auto-fit, minmax(min(100%, 300px), 1fr))` domain columns, `gap: 24px`, role leaf `DarkCard`s → bottom detail `DarkCard` with `border: 1px solid #FF6D1F`) → Bottom `CottonCard` trust boundary note.
4. **Role Detail & Skill Gaps (`/paths/:roleSlug`)**:
   - `max-width: 1000px`.
   - Breadcrumb (`← Back to All Paths`) → Role Header (`eyebrow`, optional `Active Target Role` badge, `h1`, summary, monospace `SourceLabel`) → `LinenCard` Alignment & Coverage Banner (`padding: 32px`, `67%` score left + `65%` `ScoreMeter` right + action footer) → Optional `DarkCard` AI Explanation → `Why this career path fits` `DarkCard` → `First Hands-on Project Deliverable` `CottonCard` → `First Priority Action` gradient-tinted `DarkCard` → Vertical prerequisite gap list (`DarkCard` rows, `gap: 14px`) → 5-Phase Curriculum list → Bottom CTA bar.
5. **Roadmap (`/roadmap`)**:
   - `max-width: 960px`.
   - Split header (`SMALL STEPS. REAL PROOF.` left + `4 WEEKS (ESTIMATE)` / `8 HRS / WEEK` / `Reschedule Plan` right) → Gap Summary `DarkCard` (`auto-fit` 4-metric grid) → 3-column Metric Banner (`Estimated Plan Completion` with `64px` `ScoreRing`, `Competency Verification` `DarkCard`, `Study Budget Pacing` `CottonCard`) → Estimate disclaimer banner → Active milestone pill banner → Weekly `DarkCard` timeline (`gap: 28px`, `4px` colored left border) containing nested `#101415` task cards (`gap: 18px`) with badges, `Why it matters`, deliverable box, resource link, accomplishment capture form, and `Mark Complete` pill button.
6. **Design System (`/design-system`)**:
   - `max-width: 1000px`, vertical flex `gap: 64px`, showcasing button primitives, 4 surface contrast cards, badges/pills/meters, loading/empty/error containers, and accessibility checklist.

---

## 3. Design Tokens

### Color Palette (Verified from Live `/assets/index-Bsp_lhha.css` & `tokens.css`)

| Role | Token | Exact Hex / Value | Usage |
|---|---|---|---|
| **Background (Canvas)** | `--color-void` | `#080B0C` | Primary page canvas (`body` overrides `index.html`'s `bg-[#0d0e12]`) |
| **Surface (Dark Card)** | `--color-black-hole` | `#222222` | `.dark-card`, `.header-button`, `.button-secondary`, `.progress-pill`, mobile drawer |
| **Surface (Dark Recessed)** | `--color-black-soft` | `#101415` | Form inputs, nested task cards, modals (`AuthModal`, `Reschedule`), tree root node |
| **Surface (Light Primary)** | `--color-linen` | `#FAF3E1` | `.linen-card`, primary text on dark, toasts, `.badge-linen` |
| **Surface (Light Warm)** | `--color-cotton` | `#F5E7C6` | `.cotton-card`, `.progress-pill` text, warm sub-labels, `.badge-cotton` |
| **Surface (Warm Earth)** | `--color-natural` | `#9F886F` | `.natural-card` (3rd starter path card) |
| **Primary / Accent CTA** | `--color-tangerine` | `#FF6D1F` | Primary buttons, active nav underline, `/` in brand, progress fill, active borders |
| **Primary Hover** | `--color-tangerine-deep` | `#C94E14` | `.button-primary:hover` background (also `#ff8a49` in unused `index.css`) |
| **Text on Light** | `--color-ink` | `#101111` | Text on `#FAF3E1`, `#F5E7C6`, `#9F886F`, and `#FF6D1F` |
| **Muted Text (on Dark)** | `--color-muted-light` | `#C8C2B4` | Secondary descriptions, nav links, `.eyebrow`, `.source-label`, `.footer-disclaimer` |
| **Muted Text (on Light)** | `--color-muted-dark` | `#68665E` | Secondary text inside Linen/Cotton cards (`.muted-dark`, `.card-footer`) |
| **Border (Dark Surface)** | `--color-line-dark` | `rgba(250, 243, 225, 0.14)` (`#faf3e124`) | Hairline dividers, card borders, input borders |
| **Border (Light Surface)** | `--color-line-light` | `rgba(16, 17, 17, 0.14)` (`#10111124`) | Hairline dividers on light cards (`rgba(0,0,0,0.1)` in `RoleDetail.tsx`) |
| **Success** | `--color-success` | `#A9D69B` | Verified requirements, completed weeks/tasks (`bg: rgba(169, 214, 155, 0.16)`, `border: rgba(169, 214, 155, 0.4)`) |
| **Warning** | `--color-warning` | `#FFC36B` | Assessed gaps / needs evidence (`bg: rgba(255, 195, 107, 0.16)`, `border: rgba(255, 195, 107, 0.4)`) |
| **Danger** | `--color-danger` | `#FF8B7D` | Form errors, `.error-state`, `.badge-danger` (`bg: rgba(255, 139, 125, 0.16)`, `border: rgba(255, 139, 125, 0.4)`) |
| **Focus Ring** | `--color-focus` | `#FFB38A` | Universal `*:focus-visible` `3px solid #FFB38A` outline |

### Gradients & Texture
- **Top Ambient Bloom (`.ambient-top`)**:
  ```css
  background: #be4314;
  opacity: 0.5;
  border-radius: 50%;
  box-shadow: 0 0 180px 100px rgba(255, 109, 31, 0.2);
  filter: blur(10px);
  ```
- **Bottom Ambient Bloom (`.ambient-bottom`)**:
  ```css
  background: #c7b998;
  opacity: 0.25;
  filter: blur(85px);
  border-radius: 50%;
  ```
- **Global Grain Overlay (`body::before`)**:
  ```css
  opacity: 0.045;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.75'/%3E%3C/svg%3E");
  ```
- **Active Week Gradient (`.active-week` / `Roadmap.tsx`)**:
  - `linear-gradient(90deg, rgba(255, 109, 31, 0.08), rgba(26, 29, 30, 0.95) 45%)`
- **Priority / Gap Banner Gradient (`RoleDetail.tsx`, `Roadmap.tsx`)**:
  - `linear-gradient(135deg, rgba(255, 109, 31, 0.12) 0%, var(--color-black-hole) 100%)` (also `0.08` alpha variant)
- **Branching Tree Container (`BranchingPathTree.tsx`)**:
  - `linear-gradient(180deg, rgba(255, 109, 31, 0.04) 0%, var(--color-black-hole) 100%)`
- **Connector Stem**:
  - `linear-gradient(180deg, var(--color-tangerine) 0%, var(--color-line-dark) 100%)`

### Border Radius Scale
- `--radius-lg`: `28px` (all main `.dark-card`, `.linen-card`, `.cotton-card`, `.featured-card`, `.natural-card`, `.bento-card`, modals, `.empty-state`/`.error-state`/`.loading-state`)
- `--radius-md`: `18px` (nested milestone task cards, recommendation sub-cards, academic context boxes)
- `--radius-sm`: `8px` (inputs, textareas, selects, stage/skill selector buttons, deliverable boxes, mobile menu button)
- `--radius-pill`: `999px` (all `.button`, `.header-button`, `.status-badge`, `.progress-pill`, `.mini-meter`, `.toast`, interest chips)

### Shadow & Blur / Glass Scale
- **Hierarchy via Surface Contrast & `1px` Borders**: Standard cards have **no** box-shadow (`box-shadow: none`).
- **Elevated / Interactive Shadows**:
  - `.skip-to-content`: `box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);`
  - `.toast`: `box-shadow: 0 18px 50px rgba(0, 0, 0, 0.45);`
  - `.mobile-nav-drawer`: `box-shadow: -10px 0 40px rgba(0, 0, 0, 0.6);`
  - `AuthModal` card: `box-shadow: 0 24px 48px rgba(0, 0, 0, 0.7);`
  - `Reschedule` modal card: `box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);`
  - `BranchingPathTree` detail card: `box-shadow: 0 8px 30px rgba(0, 0, 0, 0.5);`
  - Active root/leaf node glow: `box-shadow: 0 0 20px rgba(255, 109, 31, 0.15);`
- **Blur / Glass Effects**:
  - `.mobile-nav-backdrop`: `background: rgba(8, 11, 12, 0.82); backdrop-filter: blur(8px);`
  - `AuthModal` backdrop: `background: rgba(8, 11, 12, 0.88); backdrop-filter: blur(4px);`
  - `.ambient`: `filter: blur(10px)` (top) / `filter: blur(85px)` (bottom).
- **Theme Modes**: Single dark-canvas (`#080B0C`) + alternating warm light cards (`#FAF3E1`, `#F5E7C6`) design; `@media print` switches `body` to `#ffffff` / `#111111`.

---

## 4. Typography

- **Loaded From**: Google Fonts `<link>` in `_reference/index.html`:
  `Bebas Neue`, `Oswald` (500, 600, 700), `Manrope` (400, 500, 600, 700, 800), `Cormorant Garamond` (500, 600), `Noto Sans Devanagari` (400–700).
- **Font Stacks**:
  - `--font-display`: `"Bebas Neue", "Oswald", Impact, sans-serif`
  - `--font-body`: `"Manrope", "Noto Sans Devanagari", system-ui, -apple-system, sans-serif`
  - `--font-editorial`: `"Cormorant Garamond", Georgia, serif`
  - `--font-mono`: `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
- **Accessible Font Scale**: Root `html[data-font-size]` supports `default` (`16px`), `comfortable` (`17px`), `large` (`18px`), `extra-large` (`20px`).

| Element / Role | Font Family | Size | Weight | Line Height | Letter Spacing | Notes |
|---|---|---|---|---|---|---|
| `h1` | `--font-display` | `clamp(3.5rem, 8vw, 6.5rem)` (`56px` @375px, `104px` @1440px) | `400` | `0.88` | `0.015em` | Uppercase condensed; `<em>` renders italic in live `globals.css` |
| `h2` | `--font-display` | `clamp(2.4rem, 5vw, 4rem)` (`38.4px` @375px, `64px` @1440px) | `400` | `0.88` | `0.015em` | Section titles (some internal headings override size via inline `style`) |
| `h3` | `--font-editorial` | `1.8rem` (`28.8px`; `.starting-card-title` `2.2rem` / `35.2px`) | `600` | `1.1` (`1.0` card) | normal | Editorial serif contrast against condensed display & geometric body |
| `h4` (state containers) | `--font-body` | `1.15rem` (`18.4px`) | `700` | `1.5` | normal | Used in `.empty-state`, `.error-state`, `.loading-state` |
| `body` | `--font-body` | `1rem` (`16px` default) | `400` | `1.5` | normal | Smooth anti-aliased rendering |
| `small` / `.muted-light` / `.muted-dark` | `--font-body` | `0.88rem` (`14.08px`; footer `0.74rem` / `11.84px`) | `400` | `1.5` | normal | Secondary copy |
| `.eyebrow` | `--font-body` | `0.66rem` (`10.56px`) | `800` | `1.2` | `0.22em` | Uppercase tracked section labels; `margin-bottom: 16px` |
| `.button` / `.header-button` | `--font-body` | `0.8rem` (`12.8px`) | `800` | normal | `-0.01em` | Pill CTA typography |
| `label` (form fields) | `--font-body` | `0.8rem`–`0.86rem` (`12.8px`–`13.76px`) | `700`–`800` | normal | `0.05em`–`0.08em` (section labels) | Clear labels above inputs, never placeholder-only |
| `.brand` | `--font-body` | `1.18rem` (`18.88px`) | `800` | normal | `-0.07em` | Tight wordmark `career/ai` |
| `.progress-pill` / `.source-label` | `--font-mono` | `0.75rem` / `0.68rem` | `400`–`700` | normal | normal | Tabular step counters and provenance timestamps |

---

## 5. Component Inventory

- **Header (`header.site-header`)**: `84px` desktop (`70px` `<=650px`), `1px solid rgba(250, 243, 225, 0.14)` bottom border. Left: `BrandMark` (`career/ai`) + `.fictional-demo-badge` on internal routes. Center: `.top-nav` (`gap: 24px`, `0.82rem`, `font-weight: 600`, `opacity: 0.72`; active link `opacity: 1`, `color: #FF6D1F`, `border-bottom: 2px solid #FF6D1F`). Right: `Sign In` text button + `.header-button` (`#222222` pill, `12px 18px`) + `.mobile-menu-btn` (`<=800px`).
- **Footer (`footer.site-footer`)**: `.shell`, `border-top: 1px solid rgba(250, 243, 225, 0.14)`, `padding: 64px 0 40px`. 3-col grid (`2fr 1fr 1fr`, `gap: 48px`), footer headings `0.8rem` uppercase (`letter-spacing: 0.08em`), link hover `#FF6D1F`, bottom disclaimer row (`0.74rem`, `opacity: 0.85`).
- **Buttons**:
  - **Primary (`.button-primary`)**: `bg: #FF6D1F`, `color: #101111`, `border-radius: 999px`, `padding: 14px 22px`, `min-height: 44px`, `font-weight: 800`, `font-size: 0.8rem`. Hover: `transform: translateY(-2px)`, `bg: #C94E14`, `color: #FAF3E1`. Focus: `3px solid #FFB38A`, `offset: 2px`. Disabled: `opacity: 0.45`, `cursor: not-allowed`, `pointer-events: none`.
  - **Secondary (`.button-secondary`)**: `bg: #222222`, `color: #FAF3E1`, `border: 1px solid rgba(250, 243, 225, 0.14)`, pill. Hover: `border-color: #FAF3E1`, `translateY(-2px)`.
  - **Quiet Outline (`.button-quiet`)**: `bg: transparent`, `color: #C8C2B4`, `border: 1px solid rgba(250, 243, 225, 0.14)`, pill. Hover: `border-color: #FAF3E1`, `color: #FAF3E1`.
  - **Text Link (`.button-text`)**: `bg: transparent`, `border: 0`, `color: #FF6D1F`, `font-weight: 700`, `font-size: 0.82rem`. Hover: `text-decoration: underline`.
- **Inputs, Textareas, Selects**:
  - `bg: #101415` (or `#080B0C` inside nested panels), `border: 1px solid rgba(250, 243, 225, 0.14)` (`1px solid #FF8B7D` on error), `border-radius: 8px`, `padding: 10px 12px` to `12px 16px`, `color: #FAF3E1`, `font-size: 0.88rem`–`0.92rem`. Focus: `3px solid #FFB38A` (`offset: 2px`). Range slider uses `accent-color: #FF6D1F`.
- **Chips & Tags**:
  - Interest chips: `rounded-full` (`999px`), `padding: 6px 12px`, `0.78rem`, `font-weight: 600`; unselected `bg: #101415`, `color: #FAF3E1`, `border: 1px solid rgba(250,243,225,0.14)`; selected `bg: #FF6D1F`, `color: #121415`, `border: 1px solid #FF6D1F` + trailing `Check` icon (`12px`).
  - Skill chips: `border-radius: 8px`, selected `bg: rgba(255, 109, 31, 0.18)`, `color: #FF6D1F`, `border: 1px solid #FF6D1F`.
- **Cards**:
  - `.dark-card` (`#222222` / `#FAF3E1`, `1px solid rgba(250,243,225,0.14)`), `.linen-card` (`#FAF3E1` / `#101111`), `.cotton-card` (`#F5E7C6` / `#101111`), `.natural-card` (`#9F886F` / `#101111`), `.featured-card` (`#FF6D1F` / `#101111`), all `border-radius: 28px`, `padding: 28px`.
- **Stepper & Progress**:
  - `ProgressPill`: `#222222` pill, `border: 1px solid rgba(250,243,225,0.14)`, `#F5E7C6` mono `0.75rem`, `01 / 03` zero-padded format.
  - `ScoreMeter` (`.mini-meter`): `height: 6px`, `border-radius: 999px`, light track `rgba(16,17,17,0.15)` or dark track `rgba(250,243,225,0.15)`, fill `#FF6D1F`.
  - `ScoreRing`: `36px`–`64px` SVG ring (`rotate(-90deg)`), track `--color-line-dark`, progress `--color-tangerine`, `strokeLinecap: "round"`.
- **Badges (`.status-badge`)**:
  - `padding: 5px 12px`, `border-radius: 999px`, `0.68rem`, `font-weight: 800`, `letter-spacing: 0.08em`, uppercase. Variants: `dark`, `linen`, `cotton`, `tangerine` (`rgba(255,109,31,0.16)`), `success` (`rgba(169,214,155,0.16)`), `warning` (`rgba(255,195,107,0.16)`), `danger` (`rgba(255,139,125,0.16)`).
- **Loaders, Empty, Error States**:
  - Dashed `28px`-radius containers (`padding: 48px 32px`, centered `36px` Lucide icon / spinner); `.error-state` uses `border-color: rgba(255, 139, 125, 0.4)` and `background: rgba(255, 139, 125, 0.05)`.
- **Modals & Drawers**:
  - `AuthModal` (`max-width: 460px`, `#101415`, `28px` radius, `blur(4px)` backdrop, focus-trapped, Escape closes).
  - `MobileNavDrawer` (`width: min(320px, 85vw)`, `#222222`, `blur(8px)` backdrop).
- **Toast (`.toast`)**:
  - Fixed bottom-center pill (`#FAF3E1` bg, `#101111` ink, `0.82rem`, `font-weight: 800`, `0 18px 50px rgba(0,0,0,0.45)`), slides via `translate(-50%, 140%)` → `translate(-50%, 0)`.

---

## 6. Animations & Transitions

No external animation library (`framer-motion` etc.) is installed; all motion is pure CSS:
- **Buttons (`.button`, `.header-button`)**: `transition: transform 0.2s ease, background 0.2s ease, color 0.2s ease, border-color 0.2s ease;` (`hover: translateY(-2px)`).
- **Nav Links (`.top-nav a`)**: `transition: opacity 0.2s ease, color 0.2s ease, border-color 0.2s ease;`.
- **Footer Links**: `transition: color 0.15s ease;`.
- **Toast**: `transition: transform 0.25s ease;`.
- **Spinners (`.spin`)**: `@keyframes spin` (`0deg` → `360deg`), `1s linear infinite` (`1.2s` in `LoadingState`).
- **Branching Tree Entrance (defined in `src/index.css`, inactive on live bundle)**: `@keyframes branchFadeDown` (`0.35s–0.45s ease-out`) and `@keyframes branchGrowLine` (`0.3s ease-out 0.15s`), staggered via `--stagger-delay`.
- **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` forces `transition-duration: 0.01ms !important` and `animation-duration: 0.01ms !important` globally.

---

## 7. Iconography & Imagery

- **Icon Library**: `lucide-react` (`^1.49.0`) outline icons at `12px`–`20px` (UI controls) and `28px`–`36px` (empty/error/loading states), all marked `aria-hidden="true"` when decorative.
- **Logo Treatment (`BrandMark`)**: Typographic wordmark `career/ai` (`Manrope` `800`, `-0.07em` tracking, `/` highlighted in `#FF6D1F`); `public/favicon.svg` used in README.
- **Illustrations / Background Decorations**: Zero stock photos; relies on CSS ambient radial glows (`.ambient-top`, `.ambient-bottom`), subtle `feTurbulence` SVG noise (`opacity: 0.045`), and directional Unicode symbols (`→`, `↗`, `↓`, `◇`, `○`).
- **Emoji Usage**: Zero emoji in application UI architecture (`README.md` only).

---

## 8. Copywriting Tone & Real Samples

Calm, direct, transparent, non-judgemental, evidence-first ("no guarantees, no shame"):
1. `"YOUR STARTING POINT / BUILT FOR YOUR GOALS"`
2. `"FIND YOUR NEXT MOVE."`
3. `"A clearer way to choose what to practise next. Start with your goals, interests and current skills."`
4. `"Find my direction →"` / `"See starter paths"` / `"Explore the demo ↗"`
5. `"Not a verdict. A starting point."`
6. `"We show what we know, what we do not know yet, and what to practise next."`
7. `"SMALL STEPS. REAL PROOF."`
8. `"Assessment not completed. Evidence is not available for these requirements yet."`
9. `"AI suggestion — review before using"`
10. `"FICTIONAL DEMO DATA"`
11. `"Estimated Plan Completion"` / `"Based on diagnostic & deliverable evidence only. Not a claim of mastery."`
12. `"CareerAI provides learning and preparation guidance. It does not guarantee admission, employment, salary, placement or ATS screening results."`

---

## 9. Responsive Behavior

- **`<= 900px`**: `.shell` becomes `calc(100% - 32px)`; `.starting-cards-grid` collapses from `repeat(3, 1fr)` to `1fr` (`gap: 16px`).
- **`<= 800px`**: `.top-nav` hides (`display: none`); `.mobile-menu-btn` appears (`display: inline-flex`), opening `.mobile-nav-drawer` (`min(320px, 85vw)`).
- **`<= 768px`**: `.responsive-two-col` and `.footer-main-grid` collapse to `1fr`.
- **`<= 650px`**: `.shell` becomes `calc(100% - 24px)`; `.site-header` shrinks `84px → 70px`.
- **`<= 480px` (covers `375px`)**: `.shell` becomes `calc(100% - 16px)` (`8px` gutters); `.bento-card` padding shrinks `28px → 18px 14px`; `h1` clamps to `3.5rem` (`56px`), `h2` clamps to `2.4rem` (`38.4px`).
- **Observed `375px` Pitfalls in Reference to Fix in SkillBridge**:
  1. On `/` and `/roadmap` at `375px`, keeping `Sign In`, `Find my direction →`, `FICTIONAL DEMO DATA`, `Reset Demo`, `Profile`, and hamburger `≡` all inside the `70px` header crowds/wraps elements (`paths-default-375.png`, `landing-default-375.png`). Keep mobile header minimal (`BrandMark` + compact Demo pill + Reset/Menu).
  2. In `onboarding-step1-375.png`, `DarkCard` (`padding: 32px` inline override) + `minmax(220px, 1fr)` overflows slightly at `375px` because `DarkCard` doesn't get `.bento-card`'s `18px 14px` mobile padding override. Ensure SkillBridge cards use responsive mobile padding (`p-4 sm:p-7`).

---

## 10. "Premium Feel" Checklist (Must Preserve)

1. **Warm Dark-to-Linen Contrast Rhythm**: Deep `#080B0C` void canvas + `#222222` cards punctuated selectively by warm `#FAF3E1` (Linen) and `#F5E7C6` (Cotton) insight cards—never generic SaaS blue/purple dark mode.
2. **Restrained Electric Tangerine (`#FF6D1F`)**: Used strictly as a directional signal (primary CTAs, active tabs, `/` brand accent, progress bars, active week border), never as full-screen wash.
3. **Editorial Display + Geometric Body Pairing**: Uppercase condensed `Bebas Neue` headings (`line-height: 0.88`) paired with clean `Manrope` body copy, tracked uppercase eyebrows (`0.22em`), and `Cormorant Garamond` serif accents.
4. **Atmospheric Subtlety**: Single soft top orange glow (`.ambient-top`) + ultra-low-opacity SVG grain (`0.045`) giving printed architectural-poster depth without visual noise.
5. **Hierarchy Without Heavy Shadows**: Crisp `1px` `rgba(250, 243, 225, 0.14)` borders and `28px` / `18px` / `999px` radii do the structural work; shadows are reserved exclusively for floating modals, drawers, and toasts.
6. **Honest, Non-Judgemental Microcopy**: Evidence-first framing, explicit uncertainty/estimates, and zero fabricated promises.

---

## 11. Mapping to SkillBridge

| SkillBridge Page / Component | Reference Screen / Component | Visual Mapping & Extensions |
|---|---|---|
| **Landing (`/`)** | `Landing.tsx` (`/`) | Use `#080B0C` void canvas, top orange ambient glow + grain, `FIND YOUR NEXT MOVE.` condensed `Bebas Neue` hero (`<em>` styled in `#FF6D1F` normal style so it does not fall back to unstyled italic), `PrimaryButton` (`Start my profile`) + `QuietButton` (`Try demo profile`), 4-step alternating `DarkCard`/`LinenCard`/`CottonCard` flow cards, and 3 starter highlights. |
| **Profile Stepper (`/profile`)** | `Onboarding.tsx` + `LearnerContextIntake.tsx` | `max-w-[780px]`, `Back` + `LEARNER PROFILE / STEP 0X OF 03` + mono `01/03`, `ScoreMeter` (`6px` `#FF6D1F`), single `DarkCard` (`#222222`, `28px` radius) housing `#101415` inputs, pill interest chips (`#FF6D1F` active fill), skill rows with `Beginner / Intermediate / Advanced` toggle (**EXTENDED (new)**), `4 / 8 / 12` week selector + `3–30` hr/wk slider, and `Previous` / `Get role suggestions` bottom bar. |
| **Role Cards (`/roles`)** | `Paths.tsx` + `Landing.tsx` `.path-grid` (`3`-col) | 3-column desktop grid (`1`-col mobile) using `DarkCard` (`#222222`) + top `featured` highlight or alternating accent border, `StatusBadge` (`Strong` `#A9D69B` / `Good` `#FFC36B` / `Stretch` `#FF8B7D`), indicative readiness mono badge, `Why it fits` + `Watch-outs` bullets, and `PrimaryButton` (`Inspect skill gap →`). |
| **Gap View (`/gap/[roleId]`)** | `RoleDetail.tsx` (`/paths/:roleSlug`) | `LinenCard` (`#FAF3E1`, `#101111` ink) top summary showing **"Estimated readiness (indicative)"** in large `Bebas Neue` / mono numerals + `#FF6D1F` `ScoreMeter` + `Have`/`Partial`/`Missing` counts + `Generate roadmap →` CTA, followed by vertical prerequisite-style `DarkCard` skill rows (`Have` `#A9D69B`, `Partial` `#FFC36B`, `Missing` `#FF8B7D` borders & badges). |
| **Roadmap Timeline (`/roadmap/[roleId]`)** | `Roadmap.tsx` (`/roadmap`) | Split header (`SMALL STEPS. REAL PROOF.` + `WEEKS · HRS/WEEK`), 2-card top metric banner (`ScoreRing` task completion + `CottonCard` study budget), Markdown Copy/Download `.md` toolbar (**EXTENDED (new)**), and weekly `DarkCard` timeline (`4px` left border: `#FF6D1F` current/active, `#A9D69B` completed, hairline default) with nested `#101415` interactive task checkbox rows and deliverable callout. |
| **Project Cards** | `RoleDetail.tsx` Deliverable `CottonCard` (**EXTENDED (new)**) | Sidebar/grid of `2–3` portfolio project cards styled as `CottonCard` (`#F5E7C6`) or `DarkCard` (`#222222`) with `StatusBadge` (`beginner` / `intermediate` / `capstone`), skill pills, description, and expected outcome. |
| **Resources List** | `Roadmap.tsx` Curated Resource link (**EXTENDED (new)**) | Compact `DarkCard` list showing `Skill Name`, mono `type` badge (`docs` / `video` / `course` / `practice`), and copyable `searchKeyword` pill (zero URLs). |
| **Header** | `AppShell.tsx` `.site-header` | `84px` desktop (`70px` mobile), `skill/bridge` `BrandMark` (`/` in `#FF6D1F`), compact desktop nav (`Profile`, `Roles`) with active `#FF6D1F` bottom border, `Demo Mode` pill when active, and clean mobile layout without `375px` crowding. |
| **Footer Disclaimer** | `AppShell.tsx` `.site-footer` | Top hairline border on `.shell`, `SkillBridge` brand summary, and mandatory disclaimer text: `"AI-generated guidance. Verify with mentors and official sources. Not a guarantee of jobs or outcomes."` |

---

## 12. `UNKNOWN` List & Proposed Defaults

1. **Runtime `window.getComputedStyle()` Cascade on Live Nodes**: `UNKNOWN` via direct JS execution because `webview_browser` blocks `page.evaluate`. **Proposed Default**: Use the exact resolved values extracted from `/assets/index-Bsp_lhha.css` (identical to `src/styles/globals.css` + `tokens.css`) paired with live `boundingBox()` measurements.
2. **Intended vs. Live `.hero-art` & `.path-grid` Styling**: `UNKNOWN` whether the author intentionally dropped `src/index.css` or accidentally omitted importing it in `main.tsx`. **Proposed Default**: Follow `docs/DESIGN.md` and `src/index.css` intent for `.path-grid` (`3` columns desktop, `1` column mobile) and fix `h1 em` to `#FF6D1F` (`font-style: normal`) rather than replicating the broken unstyled `.hero-art` text dump.
3. **`Landing.tsx` Practice Preview Card Runtime Appearance**: Not visible above fold in `landing-paths-1440.png` and unstyled by `globals.css` on live site. **Proposed Default**: Style any featured split card using `LinenCard` (`#FAF3E1`) wrapping an inner `DarkCard` (`#222222`, `22px` radius) as authored in `src/index.css` lines 681–757.
4. **Live Visual Render of `ConsentDialog` & `Reschedule` Modal**: Not triggered in live capture session. **Proposed Default**: Use `AuthModal`'s verified `#101415` (`--color-black-soft`) `28px`-radius card with `1px solid rgba(250,243,225,0.14)` border and `rgba(8,11,12,0.88)` + `blur(4px)` backdrop.
5. **Exact `ScoreMeter` / `ScoreRing` Animated Width Transition**: No CSS transition property is declared on `.mini-meter span` or `ScoreRing` `<circle>` in `globals.css`. **Proposed Default**: Add subtle `transition: width 300ms ease` (honoring `prefers-reduced-motion`).
6. **Live Contrast of `.source-label` Inside `CottonCard`**: Visually observed in `roadmap-default-1440.png` — `#C8C2B4` (`--color-muted-light`) on `#F5E7C6` (`--color-cotton`) fails contrast. **Proposed Default**: Override secondary metadata text inside light cards (`Linen`/`Cotton`) to `--color-muted-dark` (`#68665E`).
