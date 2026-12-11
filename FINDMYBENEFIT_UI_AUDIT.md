# FindMyBenefit — Complete UI & Architecture Audit Report

**Audit Date:** 10 December 2026  
**Workspace:** `c:\Users\Admin\OneDrive\Desktop\FINDMYBENEFIT`  
**Scope:** Read-only inspection of all 14 Google Stitch HTML exports and 1 reference screenshot (`Screenshot 2026-12-10 201711.png`). No existing files were modified, renamed, or deleted.

---

## 1. Complete List of Files Inspected

All 15 files in the workspace were inspected in full:

| # | Filename | File Size | Line Count | HTML `<title>` | Screen Group |
|---|----------|-----------|------------|----------------|--------------|
| 1 | `landing_page.html` | 58,709 B | 821 | `FindMyBenefit — Opportunities shouldn't be difficult to find` | Public Marketing |
| 2 | `account_creation.html` | 20,687 B | 363 | `Create Account — FindMyBenefit` | Auth & Onboarding (Entry) |
| 3 | `personal_information.html` | 20,107 B | 352 | `Personal Information — FindMyBenefit Onboarding` | Onboarding Step 1 of 5 |
| 4 | `education_details.html` | 20,307 B | 359 | `Education Details — FindMyBenefit Onboarding` | Onboarding Step 2 of 5 |
| 5 | `financial_background.html` | 18,027 B | 326 | `Financial Background — FindMyBenefit Onboarding` | Onboarding Step 3 of 5 |
| 6 | `skills_and_interests.html` | 22,140 B | 364 | `Skills and Interests — FindMyBenefit Onboarding` | Onboarding Step 4 of 5 |
| 7 | `career_preferences.html` | 21,064 B | 361 | `Career Preferences — FindMyBenefit Onboarding` | Onboarding Step 5 of 5 |
| 8 | `profile_completion.html` | 14,849 B | 285 | `Profile Complete — FindMyBenefit` | Onboarding Complete |
| 9 | `main_user_dashboard.html` | 53,113 B | 774 | `Overview Dashboard — FindMyBenefit` | Authenticated App Shell |
| 10 | `opportunity_discovery_search.html` | 71,121 B | 1,022 | `Discover Opportunities — FindMyBenefit` | Authenticated App Shell |
| 11 | `opportunity_details_ai_eligibility_checker.html` | 54,840 B | 774 | `National STEM Merit & Means Scholarship — FindMyBenefit` | Authenticated App Shell |
| 12 | `saved_opportunities_application_tracker.html` | 65,030 B | 918 | `My Opportunities — FindMyBenefit` | Authenticated App Shell |
| 13 | `findmybenefit_ai_assistant.html` | 44,025 B | 618 | `AI Assistant — FindMyBenefit` | Authenticated App Shell |
| 14 | `admin_dashboard.html` | 55,001 B | 772 | `Admin Dashboard — FindMyBenefit` | Admin Console Shell |
| 15 | `Screenshot 2026-12-10 201711.png` | 94,762 B | — | *(Visual preview of `main_user_dashboard.html`)* | Reference Asset |

---

## 2. Purpose of Each Screen

### 2.1 Public & Onboarding Flow

1. **`landing_page.html` — Public Landing Page**
   - **Intended User:** Unauthenticated Indian students, fresh graduates, and job seekers.
   - **Purpose:** Introduces FindMyBenefit's value proposition, showcases an illustrative hero dashboard preview (`Aarav Sharma • B.Tech CSE (3rd Year)`), explains 3 core benefits (personalized matching, plain-language eligibility, deadline reminders), previews 6 opportunity categories (Scholarships, Paid Internships, Government Schemes, Job Opportunities, Skill Development Programs, Education Benefits), explains the 3-step workflow, offers an interactive 4-persona matching preview (`Education`, `Skills`, `Interests`, `Eligibility`), and provides CTAs to create an account. Includes an independent platform disclaimer in the footer.

2. **`account_creation.html` — Registration / Account Creation**
   - **Intended User:** New users signing up.
   - **Purpose:** Split-screen layout (`lg:grid-cols-12`) with a dark navy (`#101C38`) value-prop panel on the left (5 cols) and a centered registration card on the right (7 cols). Supports "Continue with Google" CTA button and email registration form (`Full Name`, `Email Address`, `Password`, `Confirm Password` with visibility toggles and client-side mismatch validation), plus a "Login" link.

3. **`personal_information.html` — Onboarding Step 1 of 5**
   - **Intended User:** Newly registered users.
   - **Purpose:** Collects user persona (`Student`, `Graduate`, `Job Seeker` radio cards), `Full Name`, `Date of Birth`, `State / Union Territory` (dropdown), `City / District`, optional `Phone Number` (for SMS alerts), and optional `Gender` (for targeted/women-in-STEM scholarships).

4. **`education_details.html` — Onboarding Step 2 of 5**
   - **Intended User:** Onboarding users.
   - **Purpose:** Features an Academic Status segmented toggle (`Current Student` vs. `Graduate / Alumni`) that switches the academic year dropdown (`1st Year`–`Final Year` vs. graduation years `2025`–`2022 or earlier`), plus `Education Level`, `Institution / University`, `Degree / Course`, `Branch / Specialization`, and `Marks / Percentage / CGPA` with a `CGPA` / `% Marks` scale selector.

5. **`financial_background.html` — Onboarding Step 3 of 5**
   - **Intended User:** Onboarding users.
   - **Purpose:** Explicitly marked **"All fields optional"** with a privacy assurance banner explaining that bank details, PAN, Aadhaar, or income certificates are never requested here. Captures `Annual Family Income Range`, `Social / Income Category` (`General`, `EWS`, `OBC-NCL`, `SC`, `ST`), and `Financial Aid & Scholarship Interests` checkboxes (`Merit-cum-Means Scholarships`, `Tuition & Exam Fee Waivers`, `Hostel & Stipend Support`, `Education Loan Interest Subsidy`).

6. **`skills_and_interests.html` — Onboarding Step 4 of 5**
   - **Intended User:** Onboarding users.
   - **Purpose:** Interactive multi-select chip picker for `Technical Skills` (10 presets) and `Non-Technical & Professional Skills` (6 presets), a live selected counter badge (`6 selected`), and a custom skill input (`Add another skill or domain`) that appends new selectable pill chips.

7. **`career_preferences.html` — Onboarding Step 5 of 5**
   - **Intended User:** Onboarding users completing setup.
   - **Purpose:** Captures `Opportunity Types` (6 icon-tile checkboxes: Scholarships, Paid Internships, Full-time Jobs, Government Jobs, Skill Development, Government Schemes), `Preferred Work Mode` (`Remote`, `Hybrid`, `On-site`), `Preferred Cities / Regions`, optional `Minimum Stipend / Salary`, and optional `Career Goals` textarea.

8. **`profile_completion.html` — Onboarding Confirmation**
   - **Intended User:** Users who finished Step 5.
   - **Purpose:** Displays a `100% Complete` badge, `Profile Strength` progress bar (`100% Ready`), a 4-card summary grid (`Profile`, `Education`, `Skills`, `Looking For`), a primary `Discover My Opportunities` CTA, and a `Review Profile Details` link back to Step 1.

### 2.2 Authenticated User Application

9. **`main_user_dashboard.html` — Main User Dashboard (`Overview`)**
   - **Intended User:** Signed-in student/job seeker (`Arpan (Demo)`).
   - **Purpose:** Home workspace featuring a greeting banner, 4 KPI cards (`Applications Submitted: 4`, `Under Review: 2`, `Upcoming Deadlines: 3`, `Saved Opportunities: 7`), the centerpiece `Opportunities selected for you` feed with an Eligibility Confidence Legend (Confirmed / Preliminary / Unlisted), 6 category filter pills, 4 sample opportunity cards with bookmark toggles, an inline dark-navy `Need help finding the right opportunity?` AI query widget, and a right-hand rail containing `Profile Completion (85%)` checklist, `Upcoming Deadlines` timeline, and `Personalized Insights`.

10. **`opportunity_discovery_search.html` — Opportunity Discovery & Search**
    - **Intended User:** Signed-in user actively searching/filtering opportunities.
    - **Purpose:** Full catalog search experience featuring a prominent `Search with AI` bar, 6 category tabs with item counts (`All Opportunities 18`, `Scholarships 5`, `Paid Internships 4`, `Jobs 4`, `Government Schemes 3`, `Skill Development 2`), an `AI Matching Insight Panel` explaining why listings match and what info is missing, a left 3-column `Filters` sidebar (Opportunity Type, Education Level, Field of Study, Location, Work Mode, Compensation, Minimum Stipend, Application Deadline, Eligibility Status), a results toolbar (with `Results` / `Empty` / `Loading` state preview switcher, Sort dropdown, and Grid/List view toggle), 6 sample opportunity cards, plus hidden Empty State and Loading Skeleton templates.

11. **`opportunity_details_ai_eligibility_checker.html` — Opportunity Details & AI Eligibility Checker**
    - **Intended User:** Signed-in user evaluating a specific opportunity (`National STEM Merit & Means Scholarship`).
    - **Purpose:** Shows breadcrumb back navigation, header card (logo placeholder, category/org, location, benefit, deadline, `Official Source (Demo)`, Save/Share/`Apply on Official Website` buttons, and an `Independent Guidance Notice`), a violet-bordered `Check Your Eligibility with AI` panel (evaluated profile attributes, interactive 3-state assessment previewer `Likely Eligible` / `More Info Needed` / `Likely Not Eligible`, 5-row `Requirement-by-Requirement Breakdown` table, and 4-card `Why does this opportunity match you?` summary), jump-link section tabs (`Overview`, `Eligibility Criteria`, `Required Documents`, `Application Process`), and a right-side `Application Checklist` + `Set Deadline Reminder` card.

12. **`saved_opportunities_application_tracker.html` — Saved Opportunities & Application Tracker (`My Opportunities`)**
    - **Intended User:** Signed-in user managing bookmarks and active applications.
    - **Purpose:** Header with 4 summary KPIs (`Total Saved: 7`, `Applications In Progress: 4`, `Deadlines Approaching: 3`, `Applications Completed: 2`), two primary tabs (`Saved Opportunities` and `My Applications`) plus a `Preview Empty State` toggle. Tab 1 provides search + category pills + 4 saved cards (with `View Details`, `Apply Now`, and delete buttons). Tab 2 provides 4 stage summary cards, a `Tracked Applications` table with 9-stage status `<select>` dropdowns, and an `Expanded Application View` panel with dates, document checklist checkboxes, and an interactive `Personal Notes` list. Right rail shows color-coded `Upcoming Deadlines` (Overdue red, Approaching amber, Upcoming/Planned neutral).

13. **`findmybenefit_ai_assistant.html` — Conversational AI Assistant**
    - **Intended User:** Signed-in user seeking conversational guidance.
    - **Purpose:** Dedicated AI chat workspace with a welcome header + `New Conversation` button, 6 clickable `Suggested questions` prompt chips, a chat thread displaying user messages (`#101C38` bubbles) and structured AI response cards (with embedded opportunity cards, 4 follow-up prompt chips, and a `Source Reference & Verification Status` trust box), a bottom `chat-composer` with attachment link and textarea, and a right-hand rail containing `Conversations` history (with rename/delete buttons) and `Document Assistance` upload tiles (`Resume`, `Marksheets`, `Income Cert.`, `Other Docs`) + privacy notice.

### 2.3 Administrative Console

14. **`admin_dashboard.html` — Admin Dashboard**
    - **Intended User:** Platform administrators / content verifiers (`Priya Nair (Admin)`).
    - **Purpose:** Dedicated dark-navy sidebar console for platform operations: 6 KPI cards (`Total Registered Users: 1,240`, `Active Users: 418`, `Published Opportunities: 64`, `Pending Verification: 9`, `Applications Tracked: 892`, `Expiring Opportunities: 5`), `Opportunity Management` table (title, org, category, source URL, publication status, verification status, deadline, updated, actions), `Source Verification Center` (human-in-the-loop review card with `Mark as Verified` / `Request Correction` / `Reject Source`), `Add New Opportunity` form (starts as Draft/Unverified), `Analytics & Insights` (CSS bar chart + category progress bars), `AI Matching Monitor` (check counts, errors, helpfulness rating `4.6 / 5.0`), `User Management` table, `System Notifications & Alerts`, and `Security & Permissions` (admin roles, 2FA/RBAC indicator, audit log).

---

## 3. Design System Extracted from the Files

All 14 HTML files share an **identical** Tailwind CSS configuration block (`<script id="tailwind-config">`, verified identical across all 14 files).

### 3.1 Color Palette

**Core Brand Tokens**
- `brand-navy`: `#101C38` (Primary headings, dark panels, user chat bubbles, admin sidebar, primary text in light mode)
- `brand-violet`: `#7566F5` (Focus rings, active borders, notification dot, hover accents)
- `brand-white`: `#FFFFFF`

**Primary Scale & Light Surface / Semantic Tokens (Active across all screens)**
- `light-primary`: `#5543D3` (Primary buttons, active pills, progress bars, links)
- `light-on-primary`: `#FFFFFF`
- `light-primary-container`: `#6E5FEE` | `light-on-primary-container`: `#FFFBFF`
- `primary-10`: `#160066` | `primary-30`: `#3F28BE` | `primary-40`: `#5746D6` | `primary-50`: `#7161F0` | `primary-80`: `#C6BFFF` | `primary-90`: `#E4DFFF` | `primary-95`: `#F3EEFF`
- `secondary-10`: `#0E1A36` | `secondary-20`: `#24304D` | `secondary-30`: `#3B4664` | `secondary-90`: `#DAE2FF` | `secondary-95`: `#EEF0FF`
- `light-secondary`: `#525E7D` | `light-secondary-container`: `#CED9FE` | `light-on-secondary-container`: `#535E7E`
- `light-tertiary`: `#8B4C00` | `light-tertiary-container`: `#AF6100`

**Surfaces & Neutrals (Light Mode)**
- `light-background` / `light-surface` / `light-surface-bright`: `#FCF8FF`
- `light-surface-container-lowest`: `#FFFFFF` (Cards, sidebars, headers, inputs)
- `light-surface-container-low`: `#F6F2FE` (Subtle callouts, filter pills, inset cards)
- `light-surface-container`: `#F0ECF8`
- `light-surface-container-high`: `#EBE6F3` (Progress track background, skeleton bars)
- `light-surface-container-highest`: `#E5E0ED`
- `light-surface-dim`: `#DCD8E4` | `light-surface-variant`: `#E5E0F3`
- `light-on-background` / `light-on-surface`: `#1C1B23`
- `light-on-surface-variant`: `#474554`
- `light-outline`: `#787586` | `light-outline-variant`: `#C8C4D7` (1px borders & dividers)

**Status & Feedback Tokens**
- **Success:** `light-success` (`#006C49`), `light-on-success` (`#FFFFFF`), `light-success-container` (`#6FFBBE`), `light-on-success-container` (`#002113`)
- **Warning:** `light-warning` (`#855300`), `light-on-warning` (`#FFFFFF`), `light-warning-container` (`#FFDDB8`), `light-on-warning-container` (`#2A1700`)
- **Error:** `light-error` (`#BA1A1A`), `light-on-error` (`#FFFFFF`), `light-error-container` (`#FFDAD6`), `light-on-error-container` (`#93000A`)

*(Note: A complete `dark-*` token set is defined in `tailwind.config`—e.g. `dark-background: #13121B`, `dark-primary: #C6BFFF`, `dark-success: #4EDEA3`—and `darkMode: 'class'` is enabled, though no screen implements a theme toggle or `dark:` utility classes yet.)*

### 3.2 Typography & Font Families

**Font Families**
- `display` / `headline`: `"Red Hat Display", sans-serif` (weights 600, 700)
- `title` / `body` / `label`: `"Instrument Sans", sans-serif` (weights 400, 500, 600, 700)
- `mono`: `"Source Code Pro", monospace` (weights 500, 600; paired with `tabular-nums` on numbers/dates)

**Type Scale**
| Token | Size / Line Height | Letter Spacing | Weight | Usage |
|-------|--------------------|----------------|--------|-------|
| `display-lg` | `56px` / `64px` | `-1.2px` | `700` | Landing hero `h1` (desktop) |
| `display-lg-mobile` | `32px` / `40px` | `-0.5px` | `700` | Landing hero `h1` (mobile) |
| `display-md` | `40px` / `48px` | `-0.8px` | `700` | Landing section headings, profile complete `h1` |
| `display-md-mobile` | `28px` / `36px` | `-0.4px` | `700` | Mobile equivalents |
| `headline-lg` | `32px` / `40px` | `-0.5px` | `700` | App page `h1` titles |
| `headline-md` | `24px` / `32px` | `-0.25px` | `600` | Section headers, KPI numbers |
| `headline-sm` | `20px` / `28px` | `-0.1px` | `600` | Brand wordmark, card headers |
| `title-md` | `18px` / `26px` | `0px` | `600` | Opportunity card titles, icon sizing |
| `body-lg` | `18px` / `28px` | `0px` | `400` | Hero & CTA lead paragraphs |
| `body-md` | `16px` / `24px` | `0px` | `400` | Standard body prose & form inputs |
| `body-sm` | `14px` / `20px` | `0px` | `400` | Card descriptions, table cells, search inputs |
| `label-lg` | `15px` / `20px` | `0px` | `600` | Primary/secondary button text, nav links |
| `label-md` | `13px` / `18px` | `0.1px` | `600` | Form labels, sidebar links, sub-buttons |
| `label-sm` | `12px` / `16px` | `0.2px` | `500` | Badges, helper text, metadata labels |
| `mono-sm` | `12px` / `16px` | `0.2px` | `600` | Match % badges, step counters, timestamps, counts |

### 3.3 Border Radii, Shadows, Spacing & Motion

- **Border Radii:** `sm: 6px`, `DEFAULT: 10px` (buttons, inputs, sidebar links), `md: 12px` (nested cards, icon boxes), `lg: 16px` (opportunity cards, inset banners), `xl: 24px` (major page cards & sections), `full: 9999px` (pills, avatars, status badges).
- **Shadows:** Flat-border-first design (`border border-light-outline-variant`) paired with subtle elevation: `shadow-sm` (cards & primary buttons), `shadow-md` (interactive hover cards, completion card, live preview), `shadow-lg` (landing hero dashboard preview window).
- **Spacing Tokens:** `gutter-xs: 4px`, `gutter-sm: 8px`, `gutter-md: 16px`, `gutter-lg: 24px`, `gutter-xl: 32px`, `section-sm: 48px`, `section-lg: 80px`, `page-margin: 24px`.
- **Transitions:** `state-change: 150ms ease-out`, `surface-enter: 250ms cubic-bezier(0.2, 0, 0, 1)`, `surface-exit: 150ms cubic-bezier(0.3, 0, 1, 1)`.

### 3.4 Button, Card, Input & Navigation Styles

- **Buttons (annotated with `data-component-id` in several files):**
  - *Primary (`button-primary`):* `bg-light-primary text-light-on-primary hover:bg-primary-40 active:bg-primary-30 rounded-DEFAULT shadow-sm`
  - *Primary with Icon (`button-with-icon`):* Same as primary with leading/trailing `material-symbols-outlined`
  - *Secondary (`button-secondary`):* `bg-light-surface-container-lowest text-brand-navy border border-light-outline-variant hover:bg-primary-95 hover:border-brand-violet rounded-DEFAULT`
  - *Tertiary (`button-tertiary`):* `text-brand-navy hover:bg-primary-95 hover:text-light-primary rounded-DEFAULT`
  - *Icon Button (`button-icon`):* `w-9 h-9` or `w-10 h-10 rounded-DEFAULT border border-light-outline-variant`
  - *Inverted CTA (on navy backgrounds):* `bg-brand-white text-brand-navy hover:bg-primary-95`
- **Cards:**
  - *Standard Section Card:* `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg shadow-sm`
  - *Interactive / Opportunity Card:* `border border-light-outline-variant rounded-lg` or `rounded-xl hover:border-brand-violet transition-colors`
  - *AI Highlighted Card:* `border-2 border-brand-violet` (Detail eligibility checker) or `bg-brand-navy text-brand-white` (Dashboard AI widget)
- **Form Inputs:** `rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest` (or `bg-light-surface` inside white cards), `focus:border-brand-violet focus:ring-2 focus:ring-primary-90` (or `focus-visible:ring-brand-violet`) `focus:outline-none`. Uses `@tailwindcss/forms` plugin.
- **Navigation Shell:**
  - *Landing Header:* Sticky `h-16 md:h-20`, `max-w-7xl`, centered links + right auth actions, mobile hamburger drawer.
  - *Onboarding Header:* `h-16`, `max-w-4xl`, Brand Logo left, `Step X of 5` + `Save & Exit` right, followed by a 5-segment progress bar (`max-w-3xl`).
  - *User App Shell:* Fixed `w-64` collapsible white sidebar on desktop (`lg:static lg:translate-x-0`), slide-over drawer with `bg-brand-navy/40` backdrop on `< lg`, sticky `h-16` top bar with global search, notifications bell (violet unread dot), help icon, and user pill (`AR` / `Arpan`).
  - *Admin App Shell:* Same `w-64` layout, but sidebar uses `bg-brand-navy text-brand-white` with `ADMIN CONSOLE` mono subtitle, orange `9` badge on `Source Verification`, and a `Back to User Dashboard` footer button.

### 3.5 Responsive Breakpoints & Icons

- **Breakpoints Used:** Standard Tailwind `sm` (`640px`), `md` (`768px`), `lg` (`1024px`, primary sidebar collapse threshold), `xl` (`1280px`, 12-column main/aside split `xl:col-span-8` + `xl:col-span-4`).
- **Icons:** Google `Material Symbols Outlined` font (`wght,FILL@100..700,0..1`), sized via `.material-symbols-outlined` helper CSS (`1em × 1em`). Filled state uses inline `style="font-variation-settings: 'FILL' 1;"`. No custom illustrations or photography exist anywhere in the design.

---

## 4. Shared Components Identified

1. **Brand Logo Lockup** (`auto_awesome` icon inside `w-8 h-8` or `w-9 h-9` `bg-brand-navy` square + `FindMyBenefit` wordmark). Appears on all 14 screens.
2. **Authenticated App Shell (`AppSidebar` + `TopHeader`)** — Shared identically across `main_user_dashboard.html`, `opportunity_discovery_search.html`, `opportunity_details_ai_eligibility_checker.html`, `saved_opportunities_application_tracker.html`, and `findmybenefit_ai_assistant.html` (and dark-themed variant in `admin_dashboard.html`).
3. **Onboarding Header & 5-Step Progress Indicator** — Shared across `personal_information.html`, `education_details.html`, `financial_background.html`, `skills_and_interests.html`, and `career_preferences.html`.
4. **Opportunity Card** — Appears in `landing_page.html` (compact preview), `main_user_dashboard.html`, `opportunity_discovery_search.html`, `saved_opportunities_application_tracker.html`, and `findmybenefit_ai_assistant.html` (AI response variant). Contains category pill, match/eligibility status badge, title, org, benefit/stipend, deadline, location, `View Details` CTA, and Bookmark toggle.
5. **Eligibility Confidence / Status Badges** — Green (`Confirmed` / `Matched` / `Likely Eligible`), Violet (`Preliminary` / `Information Missing` / `More Info Needed`), Amber (`Closing Soon` / `Needs Verification` / `Pending Review`), Red (`Overdue` / `Rejected` / `Likely Not Eligible`), Neutral (`Eligibility Unknown` / `Not Available`).
6. **KPI Stat Card** — Compact metric card with label, `headline-md` `tabular-nums` value, and status subtitle. Used in User Dashboard (4), Saved/Tracker (4 + 4 stage cards), and Admin Dashboard (6 + 4 AI monitor tiles).
7. **Empty State Card & Loading Skeleton Card** — Defined in `opportunity_discovery_search.html` and `saved_opportunities_application_tracker.html`.
8. **AI Disclaimer / Trust Banner** — Appears on `landing_page.html`, `opportunity_details_ai_eligibility_checker.html`, `findmybenefit_ai_assistant.html`, and `admin_dashboard.html`.

---

## 5. Navigation & User Journey Analysis

### 5.1 Intended User Flow

```
landing_page.html
  ├──► account_creation.html (Register / Google Auth)
  │       └──► personal_information.html (Step 1/5)
  │              └──► education_details.html (Step 2/5)
  │                     └──► financial_background.html (Step 3/5)
  │                            └──► skills_and_interests.html (Step 4/5)
  │                                   └──► career_preferences.html (Step 5/5)
  │                                          └──► profile_completion.html (100% Ready)
  │                                                 └──► main_user_dashboard.html
  │
  └──► Authenticated App Shell (Sidebar Navigation):
          ├── Overview ──────────────────────► main_user_dashboard.html
          ├── Discover Opportunities (+4 cat) ► opportunity_discovery_search.html
          │      └── View Details ───────────► opportunity_details_ai_eligibility_checker.html
          ├── Saved Opportunities / Apps ────► saved_opportunities_application_tracker.html
          ├── AI Assistant ──────────────────► findmybenefit_ai_assistant.html
          ├── My Profile ────────────────────► (Profile Editor / Onboarding)
          └── (Admin Role) ──────────────────► admin_dashboard.html
```

### 5.2 Broken Links & Routing Bugs Found in the Exported HTML

Because the files were exported individually from Google Stitch, internal links use mismatched folder paths (e.g., `../user-dashboard/MainDashboard.html`) and several targets are wrong or hash-only:

1. **Relative Folder Path Mismatch:** All inter-screen `href` attributes point to non-existent Stitch subfolder paths (`../findmybenefit-landing/FindMyBenefitLanding.html`, `../onboarding-account-creation/AccountCreation.html`, etc.) instead of the root filenames.
2. **Landing Page Dead-Ends (`landing_page.html`):**
   - Header `Login` and `Get Started` buttons point to `#cta`.
   - Category cards and `Browse all categories` link to `#cta`.
   - Final `#cta` button (`Create Your Free Account`) loops back to `#home` instead of `account_creation.html`.
3. **Profile Completion Redirect Bug (`profile_completion.html`):**
   - `Discover My Opportunities` (line 271) links to `../findmybenefit-landing/FindMyBenefitLanding.html#explore` instead of the User Dashboard or Opportunity Discovery page.
4. **Sidebar & Card Navigation Gaps:**
   - `main_user_dashboard.html` sidebar links (`Discover Opportunities`, `Scholarships`, `Internships`, `Jobs`, `Government Schemes`, `Saved Opportunities`, `My Applications`, `AI Assistant`) all use local `#` anchors (`#matches`, `#applications`, `#ai-assistant`) instead of routing to the dedicated pages.
   - `opportunity_discovery_search.html` and `opportunity_details_ai_eligibility_checker.html` sidebar `Saved Opportunities` / `My Applications` / `AI Assistant` links use `#saved`, `#applications`, `#ai-assistant`, `#ai-checker` rather than `saved_opportunities_application_tracker.html` and `findmybenefit_ai_assistant.html`.
   - `saved_opportunities_application_tracker.html` sidebar `AI Assistant` links to `../user-dashboard/MainDashboard.html#ai-assistant` instead of `findmybenefit_ai_assistant.html`.
   - `View Details` buttons in `main_user_dashboard.html` and `opportunity_discovery_search.html` are `<button type="button">` elements with no click handler or link to `opportunity_details_ai_eligibility_checker.html`.
   - `My Profile` in every sidebar links back to Onboarding Step 1 (`PersonalInformation.html`) rather than a profile overview/edit screen.
   - `Settings` in every sidebar links to `#settings` (no screen exists).

---

## 6. Existing Interactions vs. Visual-Only Elements

| Screen | Working Client-Side JS Interactions | Visual-Only / Non-Functional Elements |
|--------|--------------------------------------|---------------------------------------|
| `landing_page.html` | Mobile menu drawer toggle; 4-button `Personalization` persona switcher updating title, tags, and preview card dynamically. | All `Login`, `Get Started`, `Find My Benefits`, `Explore Opportunities`, category cards, and footer links (`Contact`, `Privacy Policy`, `Terms`, `Disclaimer`) are anchor jumps. |
| `account_creation.html` | Password/Confirm Password visibility toggles; client-side password mismatch error (`#pw-feedback`) on submit. | `Continue with Google`, `Create Account` submission (prevents default, no redirect/API), `Login` link (`#login`). |
| `personal_information.html` | None (zero `<script>` tags). Native HTML inputs/radios only. | `Save & Exit`, `Back`, `Continue` (plain links), form validation/persistence. |
| `education_details.html` | `Academic Status` toggle (`Current Student` vs. `Graduate / Alumni`) dynamically updates `#year-label` and `#edu-year` `<option>` list. | Form submission, persistence, `Save & Exit`. |
| `financial_background.html` | None (zero `<script>` tags). | Form submission, persistence. |
| `skills_and_interests.html` | Clicking `.skill-chip` toggles selected styling & `✓` label and updates `#skill-count`; custom skill input + `Add Skill` (or `Enter`) appends a new interactive chip. | Duplicate skill check, chip removal for custom skills (only toggles unselected), form persistence. |
| `career_preferences.html` | None (zero `<script>` tags). | Form submission, persistence. |
| `profile_completion.html` | None (zero `<script>` tags). | Profile summary values are hardcoded (`Ananya Deshmukh`). |
| `main_user_dashboard.html` | Mobile sidebar drawer; 6 `.filter-pill` buttons filter `.opp-card` elements by `data-category`; `.bookmark-btn` icon toggle; `#ai-widget-form` displays a hardcoded canned paragraph in `#ai-response-box`. | Top search bar, notifications bell, help button, profile dropdown, `View Details` buttons, KPI counts (don't update on bookmark toggle), `Profile Completion`, `Upcoming Deadlines`, `Settings`. |
| `opportunity_discovery_search.html` | Mobile sidebar drawer; 6 `.cat-tab` category tabs + sidebar `Apply Filters` (`#f-type` & `#f-elig` only) + `Clear All` / `Reset Filters`; Grid/List view toggle; `Results` / `Empty` / `Loading` state preview switcher; `.save-btn` bookmark toggle. | `#ai-search-form` (`Search with AI`), global search input, sidebar filters (`Education Level`, `Field of Study`, `Location`, `Work Mode`, `Compensation`, `Minimum Stipend`, `Application Deadline` are ignored by JS), `#sort-select`, `View Details` buttons, notifications/profile menu. |
| `opportunity_details_ai_eligibility_checker.html` | Mobile sidebar drawer; `#save-opp-btn` toggle (`Save` ↔ `Saved`); 3 `.elig-state-btn` preview buttons dynamically restyle `#ai-status-card` (`Likely Eligible` / `More Info Needed` / `Likely Not Eligible`). | `Check My Eligibility` button (`#run-ai-check-btn` has no listener), `Share` button, `Apply on Official Website` (scrolls to `#application-process` / `#official-source`), `Set Deadline Reminder (28 Dec)` button, section jump tabs (active highlight doesn't update on click). |
| `saved_opportunities_application_tracker.html` | Mobile sidebar drawer; `Saved Opportunities` / `My Applications` tab switcher; `Preview Empty State` toggle; `.saved-cat-btn` category filter pills; `Add Note` appends new `<p>` to `#notes-list`. | `#saved-search` input, `.remove-saved-btn` delete buttons, clicking table rows to change `#app-detail-panel` (panel is hardcoded to `Software Engineering Summer Intern`), row status `<select>` change events, `Update Status` button, KPI counters. |
| `findmybenefit_ai_assistant.html` | Mobile sidebar drawer; clicking `.prompt-chip` populates `#chat-input`; submitting `#chat-composer` appends a user message bubble to `#chat-thread`. | AI reply generation (no assistant response is appended on submit), `New Conversation` / `+ New`, conversation history switching/rename/delete, `Document Assistance` upload buttons, `attach_file` button, embedded card bookmark buttons. |
| `admin_dashboard.html` | Mobile sidebar drawer only. | Date range selector, `Add New Opportunity` form buttons (`Save as Draft`, `Submit for Verification`), `Source Verification Center` buttons (`Mark as Verified`, `Request Correction`, `Reject Source`), table row actions (`View • Edit • Archive • Verify • Publish`), `User Management` search/status filter, notifications bell. |

---

## 7. External Dependencies & Assets

### 7.1 External CDN Dependencies (Identical in all 14 HTML files)
1. **Tailwind CSS Play CDN + Plugins:** `https://cdn.tailwindcss.com?plugins=forms,container-queries` (with inline `tailwind.config` script).
2. **Google Fonts — Typefaces:** `https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Red+Hat+Display:wght@600;700&family=Source+Code+Pro:wght@500;600&display=swap`
3. **Google Fonts — Icons:** `https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block`

### 7.2 Inline / Local Assets
- **SVG:** Only 1 inline `<svg>` exists across the entire project—the 4-color Google "G" icon inside `account_creation.html` (lines 259–264).
- **Images (`<img>`):** Zero `<img>` tags exist in any HTML file. `Screenshot 2026-12-10 201711.png` is an external workspace screenshot of `main_user_dashboard.html`.

---

## 8. Missing Information, Inconsistencies & Potential Implementation Issues

### 8.1 Missing Screens & Features Referenced by the UI
1. **Login / Sign-In Screen & Forgot Password Flow:** `landing_page.html` and `account_creation.html` both reference `Login`, but no login HTML screen exists.
2. **Profile Management & Settings Screens:** Every authenticated screen has `My Profile` (currently pointing back to Onboarding Step 1) and `Settings` (`#settings`, including SMS alert preferences, notification toggles, password/account management, and dark-mode toggle if the `dark-*` palette is activated).
3. **Notifications Drawer / Feed:** Every authenticated and admin header has a bell button with an unread indicator dot, with no popover/drawer UI designed.
4. **Profile Menu Dropdown:** Header user pill (`AR Arpan v`) has a chevron (`expand_more`) for account switching / profile / logout, with no dropdown menu designed.
5. **Legal & Informational Pages:** Footer links on `landing_page.html` (`About`, `Contact`, `Privacy Policy`, `Terms`, `Disclaimer`) have no target pages/modals.
6. **Admin Sub-Views / Modals:** Admin sidebar lists 10 sections (`Opportunity Management`, `Source Verification`, `User Management`, `Application Analytics`, `AI Matching Monitor`, `Reports & Insights`, `Notifications`, `Admin Settings`), all currently stacked on one long page, with no edit/detail modal for `View • Edit • Archive • Verify • Publish` row actions.

### 8.2 Data & Persona Inconsistencies Across Screens
1. **Conflicting Demo Personas:**
   - `landing_page.html` uses **Aarav Sharma** (Bengaluru, Karnataka).
   - `account_creation.html` through `profile_completion.html` use **Ananya Deshmukh** (IIT Bombay / Pune, Maharashtra, 3rd Year, 8.7 CGPA).
   - Authenticated screens use **Arpan (Demo)** (Pune, Maharashtra, 3rd Year, 8.7 CGPA, Age 22, 85% profile completion).
   - `findmybenefit_ai_assistant.html` user bubble states *"I'm a second-year B.Tech CSE student"* while the profile/opportunity context uses 3rd Year.
2. **Inconsistent Category Taxonomies:**
   - `landing_page.html`: *Scholarships, Paid Internships, Government Schemes, Job Opportunities, Skill Development Programs, Education Benefits*.
   - `career_preferences.html`: *Scholarships, Paid Internships, Full-time Jobs, Government Jobs, Skill Development, Government Schemes*.
   - `main_user_dashboard.html` filter pills: *All Opportunities, Scholarships, Paid Internships, Government Jobs, Private Jobs, Skill Development* (missing Government Schemes in the quick-filter bar even though it's in the sidebar!).
   - `opportunity_discovery_search.html`: *All Opportunities, Scholarships, Paid Internships, Jobs, Government Schemes, Skill Development*.
3. **Count Mismatches in Mock Data:**
   - `opportunity_discovery_search.html` tab badges show `18` total (`5 + 4 + 4 + 3 + 2`), while only **6** opportunity cards exist in the DOM (1 Scholarship, 2 Paid Internships, 1 Job, 1 Govt Scheme, 1 Skill Dev).
   - `saved_opportunities_application_tracker.html` KPIs show `Total Saved: 7`, `Applications In Progress: 4`, `Applications Completed: 2`, while the DOM renders **4** saved cards and **3** application rows.
4. **Onboarding Step 4 vs. Step 5 Order:**
   - All onboarding headers correctly follow `1. Personal → 2. Education → 3. Financial → 4. Skills → 5. Preferences`, which matches the file links. However, the user prompt lists `career_preferences.html` before `financial_background.html`—implementation should preserve the HTML step order (`Personal → Education → Financial → Skills → Preferences → Complete`).

### 8.3 Technical / Implementation Considerations
1. **`data-stitch-vh` Attribute:** All screens use `min-h-[1024px]` with `data-stitch-vh="min-h-[1024px]===min-h-screen"`. In React, replace `min-h-[1024px]` with `min-h-screen` so short viewports (768px–900px laptops) don't get forced vertical scrollbars.
2. **Tailwind CDN vs. Build-Time Tailwind:** Production React should migrate the exact `tailwind.config` object (colors, radii, spacing, fonts, font sizes, transitions) into `tailwind.config.js` / `@theme` CSS rather than loading `cdn.tailwindcss.com` at runtime.
3. **AI & Document Privacy Boundaries:** Financial info, Aadhaar/income certificates, and AI eligibility checks carry clear Indian-student trust notices in the UI; backend/AI integration must never expose sensitive documents in admin views and must always label AI eligibility output as preliminary guidance with source URLs.

---

## 9. Recommended React Application Architecture

### 9.1 Tech Stack Recommendation
- **Framework:** React 19 + TypeScript + Vite (or Next.js App Router if SSR/SEO for `landing_page` and opportunity pages is desired).
- **Routing:** `react-router-dom` v7 (or Next.js routes).
- **Styling:** Tailwind CSS configured with the exact extracted Stitch `tailwind.config` design tokens (`#101C38`, `#5543D3`, `#7566F5`, `#FCF8FF`, `Red Hat Display`, `Instrument Sans`, `Source Code Pro`, custom spacing/radii).
- **Icons:** `@fontsource` / Google `Material Symbols Outlined` (or wrapped `<Icon name="..." filled />` component preserving exact Stitch glyphs).
- **State & Data Fetching:** TanStack Query (server/API state) + React Context / Zustand (auth session, onboarding draft, UI shell state like mobile sidebar and notifications).

### 9.2 Proposed Directory Structure

```text
src/
├── styles/
│   └── tokens.css                  # Extracted Stitch fonts, Material Symbols helper, base rules
├── config/
│   └── taxonomy.ts                 # Unified category enum, eligibility statuses, application stages
├── types/
│   ├── user.ts                     # User, OnboardingProfile, ProfileCompletion
│   ├── opportunity.ts              # Opportunity, EligibilityBreakdown, MatchResult
│   ├── application.ts              # SavedOpportunity, TrackedApplication, ChecklistItem, Note
│   └── assistant.ts                # Conversation, Message, DocumentAttachment
├── data/
│   └── mockSeed.ts                 # Normalized seed data reconciling Stitch demo inconsistencies
├── context/
│   ├── AuthContext.tsx             # Session, role (student | admin), login/register/logout
│   └── OnboardingContext.tsx       # Multi-step form state with localStorage draft persistence
├── components/
│   ├── ui/                         # Button, Card, Badge, Input, Select, ProgressBar, EmptyState, Skeleton
│   ├── layout/
│   │   ├── PublicHeader.tsx
│   │   ├── OnboardingLayout.tsx    # Top bar + 5-step progress indicator
│   │   ├── AppShell.tsx            # Collapsible w-64 sidebar + sticky TopHeader + NotificationDrawer
│   │   └── AdminShell.tsx          # Dark-navy admin sidebar + admin TopHeader
│   └── domain/
│       ├── OpportunityCard.tsx
│       ├── EligibilityBadge.tsx
│       ├── EligibilityBreakdownTable.tsx
│       ├── KpiCard.tsx
│       └── DisclaimerBanner.tsx
├── pages/
│   ├── public/
│   │   ├── LandingPage.tsx
│   │   ├── LoginPage.tsx           # (New — gap identified in audit)
│   │   └── RegisterPage.tsx        # (From account_creation.html)
│   ├── onboarding/
│   │   ├── PersonalInfoStep.tsx
│   │   ├── EducationStep.tsx
│   │   ├── FinancialStep.tsx
│   │   ├── SkillsStep.tsx
│   │   ├── PreferencesStep.tsx
│   │   └── ProfileCompletePage.tsx
│   ├── app/
│   │   ├── DashboardPage.tsx       # (From main_user_dashboard.html)
│   │   ├── DiscoverPage.tsx        # (From opportunity_discovery_search.html)
│   │   ├── OpportunityDetailPage.tsx # (From opportunity_details_ai_eligibility_checker.html)
│   │   ├── MyOpportunitiesPage.tsx # (From saved_opportunities_application_tracker.html)
│   │   ├── AiAssistantPage.tsx     # (From findmybenefit_ai_assistant.html)
│   │   ├── ProfilePage.tsx         # (New — gap identified in audit)
│   │   └── SettingsPage.tsx        # (New — gap identified in audit)
│   └── admin/
│       └── AdminDashboardPage.tsx  # (From admin_dashboard.html, with modal/drawer CRUD)
└── routes/
    └── AppRouter.tsx               # Route guards (Public, Onboarding, Authenticated, Admin)
```

### 9.3 Route Map

| Route | Source Stitch File | Access Guard |
|-------|--------------------|--------------|
| `/` | `landing_page.html` | Public |
| `/login` | *(Missing — to build)* | Public (redirect if authed) |
| `/register` | `account_creation.html` | Public (redirect if authed) |
| `/onboarding/personal` | `personal_information.html` | Authenticated |
| `/onboarding/education` | `education_details.html` | Authenticated |
| `/onboarding/financial` | `financial_background.html` | Authenticated |
| `/onboarding/skills` | `skills_and_interests.html` | Authenticated |
| `/onboarding/preferences` | `career_preferences.html` | Authenticated |
| `/onboarding/complete` | `profile_completion.html` | Authenticated |
| `/dashboard` | `main_user_dashboard.html` | Authenticated |
| `/discover` (supports `?category=...&q=...`) | `opportunity_discovery_search.html` | Authenticated |
| `/opportunities/:id` | `opportunity_details_ai_eligibility_checker.html` | Authenticated |
| `/my-opportunities` (supports `?tab=saved\|applications`) | `saved_opportunities_application_tracker.html` | Authenticated |
| `/assistant` (supports `?conversationId=...`) | `findmybenefit_ai_assistant.html` | Authenticated |
| `/profile` & `/settings` | *(Missing — to build)* | Authenticated |
| `/admin` | `admin_dashboard.html` | Role: `admin` |

---

## 10. Phased Implementation Plan

### Phase 1: Complete UI Inspection *(Current Phase — Complete)*
- Inspect all 14 HTML exports + reference PNG.
- Document design tokens, components, routes, interactions, and gaps in `FINDMYBENEFIT_UI_AUDIT.md`.
- **Gate:** Await user approval before creating application files.

### Phase 2: Design System & React Foundation
- Scaffold Vite + React + TypeScript + Tailwind CSS project with the exact Stitch `tailwind.config` tokens, Google Fonts (`Red Hat Display`, `Instrument Sans`, `Source Code Pro`), and `Material Symbols Outlined`.
- Build core UI primitives (`Button`, `Card`, `Badge`, `Input`, `Select`, `Checkbox`, `ProgressBar`, `EmptyState`, `LoadingSkeleton`) and layout shells (`PublicHeader`, `OnboardingLayout`, `AppShell`, `AdminShell`).
- Define unified TypeScript models and normalized seed dataset reconciling category names, demo user profiles, and counts.

### Phase 3: Public Landing, Auth & 5-Step Onboarding Flow
- Implement `LandingPage` (including interactive `Personalization` switcher and mobile drawer).
- Implement `RegisterPage` (`account_creation.html`), new `LoginPage` matching the exact split-screen visual grammar, and `OnboardingContext` with step persistence.
- Implement all 5 onboarding steps (`Personal`, `Education` with Student/Graduate toggle, `Financial`, `Skills` with interactive/custom chips, `Preferences`) and `ProfileCompletePage` wiring directly to `/dashboard` and `/discover`.

### Phase 4: Core User Workspace (Dashboard, Discovery, Details, Tracker)
- Implement `DashboardPage` with live KPIs computed from state, category filter pills, bookmark toggles, inline AI prompt box, and right-hand profile/deadline/insights cards.
- Implement `DiscoverPage` with full working search + all 9 sidebar filters + sorting + grid/list toggle + URL query-param synchronization (so sidebar category links work!).
- Implement `OpportunityDetailPage` with dynamic opportunity loading by `:id`, interactive AI Eligibility Checker evaluation against the user's actual onboarding profile, checklist persistence, and deadline reminders.
- Implement `MyOpportunitiesPage` with live Saved removal, interactive row selection updating the Expanded Application panel, persistent status updates, document checklists, and Personal Notes.

### Phase 5: AI Assistant, Missing User Screens & Admin Console
- Implement `AiAssistantPage` with multi-conversation state, prompt chips, simulated/API streaming AI responses embedding real opportunity cards, and document attachment metadata UI.
- Implement missing `ProfilePage`, `SettingsPage`, `NotificationsDrawer`, `ProfileMenu`, and legal info modals using the existing design tokens.
- Implement `AdminDashboardPage` with interactive Opportunity CRUD (`Add New Opportunity` -> table), `Source Verification Center` status transitions + audit log updates, user search/filter, and dynamic analytics charts.

### Phase 6: Backend / AI Integration & Verification
- Replace mock services with backend API endpoints (Auth, Profile, Opportunities, Applications, Admin Verification, AI Eligibility & Chat endpoints).
- Verify responsive layouts (`375px`, `768px`, `1024px`, `1440px`), keyboard accessibility, color contrast, and visual parity against the 14 Stitch HTML reference files.
