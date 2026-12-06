# Emtehani QA Report — 2026-11-12

Target: https://emtehani-opal.vercel.app/
Environment: deployed production site, Chrome on Windows, Africa/Cairo.
Scope completed: public landing and auth-entry inspection plus limited browser diagnostics. No source code, deployment settings, or production records were changed. No account was created; no verification or recovery email was sent.

## Executive status

Authenticated E2E testing is blocked by the registration agreement's Privacy Policy reference. The registration UI presents agreement text referring to the platform's Privacy Policy, but no clickable policy link or policy document could be accessed from the registration flow. The user explicitly instructed that the agreement must not be accepted until the actual policy has been reviewed and approved. Both registrations therefore remain unsubmitted. The latest requested QA emails are not repeated in this report; no email was used.

The public landing page and its in-page navigation are accessible. Chrome browser interaction was observed working for normal navigation and UI exploration. The browser console shows a cross-origin failure fetching the public teacher list. Responsive, accessibility, PWA, and form validation checks are incomplete; details below distinguish observations from tests not performed.

## Feature inventory and test case matrix

| Area / case | Status | Evidence / result |
|---|---|---|
| Public landing page | PASS | Landing page loaded at `https://emtehani-opal.vercel.app/`; Arabic RTL content and sections rendered. |
| In-page navigation: Features, Workflow, FAQ | PASS | Hash navigation reached `/#features`, `/#workflow`, and `/#faq`. |
| FAQ disclosures | PASS | Four FAQ disclosures expanded and exposed answer text, including browser support, student exam entry, pause/resume behavior, and manual essay grading. |
| Theme switch | PASS | Light/dark mode control changed theme on the auth view; original dark theme restored. |
| Sign-in view | PASS | Sign-in form opened. No valid credentials were entered. |
| Registration view / role choice | PARTIAL | Registration form opened; teacher and student form variants were inspected. Student is the default role. No form was submitted. |
| Teacher directory in student registration | FAIL | Directory remained empty / unavailable in the UI; DevTools logged a CORS-blocked request to `https://emtehani.runasp.net/api/public/teachers`. |
| Privacy Policy access from agreement | FAIL / BLOCKER | The agreement references a Privacy Policy, but no accessible link/document was exposed. Agreement checkbox was left unchecked. |
| Password recovery | PARTIAL | Recovery screen and its “send reset link if the account exists” behavior were inspected. No request was submitted. |
| PWA install banner | PARTIAL | In-page install banner and native Chrome install affordance were visible. No installation was performed. The browser logged `beforeinstallpromptevent.preventDefault()` without a subsequent `prompt()` call, so Chrome did not show the install prompt during observation. |
| PWA close/dismiss control | NOT TESTED | No reliable dismissal result recorded. |
| Empty/invalid public form validation | NOT TESTED | Inputs and role variants were inspected, but no validation submit was performed. |
| Public contact email link | OBSERVED | `mailto:` contact links are present; no email was opened or sent. |
| Desktop layout | PARTIAL | Landing page observed in a wide desktop Chrome window; navigation and major page sections rendered. |
| Narrow viewport / tablet | PARTIAL | A restored narrow browser window was observed at about 808 px wide; page content rendered. No systematic overflow or interaction sweep was completed. |
| Mobile viewport | NOT TESTED | Device emulation did not produce a verified mobile viewport observation. |
| Accessibility / semantics | PARTIAL | Accessibility tree exposed headings, navigation links, buttons, and FAQ disclosure controls. No keyboard-only, contrast, screen-reader, or automated WCAG audit was completed. |
| Browser console | FAIL | CORS error and subsequent failed resource load for `/api/public/teachers`; Chrome install-prompt warning noted above. |
| Network requests / performance | PARTIAL | Network panel showed cached fonts/assets (304). On one page reload, DevTools reported DOMContentLoaded 486 ms, Load 987 ms, Finish 1.30 s, approximately 1.84 MB resources. These are single-run observations, not a benchmark. |

## Authenticated E2E requests

All cases below are BLOCKED because no QA accounts were created:

| Requested test | Status |
|---|---|
| Teacher registration, role assignment, login, and dashboard | BLOCKED — policy unavailable for review/approval |
| Student registration, teacher association, login, and dashboard | BLOCKED — policy unavailable for review/approval; teacher directory also fails to load |
| Exam creation and MCQ / True-False / essay question setup | BLOCKED — requires authenticated teacher |
| Duration and availability windows | BLOCKED — requires authenticated teacher |
| Publish and student join/code workflow | BLOCKED — requires teacher and student accounts |
| Answering, autosave, refresh persistence, submission, duplicate submission, and timers | BLOCKED — requires a published exam and student account |
| Automatic grading and essay review/manual grading | BLOCKED — requires a submitted attempt and teacher account |
| Final score and student results | BLOCKED — requires a graded attempt |
| Permissions, unauthorized access, and data isolation | BLOCKED — requires authenticated roles and synthetic records |
| Edge cases / invalid inputs / availability boundaries | BLOCKED — require authenticated exam records |

## Confirmed issues and risks

1. **Privacy Policy is not accessible from the registration agreement (confirmed UI defect).** Registration asks the user to agree to the Privacy Policy but does not expose the policy text or an accessible link in the inspected flow. This blocks informed review and consent; no agreement was accepted.
2. **Public teacher list fails due to CORS (confirmed browser diagnostic).** The request to `https://emtehani.runasp.net/api/public/teachers` was blocked because the response lacked `Access-Control-Allow-Origin`; the corresponding resource load failed. Student onboarding may be unable to select a teacher as a result.
3. **PWA prompt flow may be incomplete (potential defect).** Chrome reported that the page prevented `beforeinstallprompt` and did not call `.prompt()`. The native install prompt was not shown in the observed session. No install was performed.

## Remaining work / user input needed

- Provide an accessible copy or URL for the actual Privacy Policy and review/approve its use in the registration agreement. Until that condition is met, no account creation or authenticated testing can proceed.
- After policy review/approval, use the two QA addresses most recently specified by the user. If email verification is required, request verification codes from the user; do not access inboxes or send additional messages.
- Re-run responsive checks at verified tablet and mobile viewport sizes; perform keyboard and contrast checks; test safe empty/invalid validation states; inspect the PWA interaction without accepting installation; capture local screenshots and repeatable evidence.
- Once accounts and any verification codes are available, execute the teacher/student exam, grading, permission, persistence, timer, and edge-case matrix above.

## Evidence handling

Browser observations were made interactively in Chrome. No screenshots or Playwright artifacts were saved as local files in this report. No credentials exist to report because registration was not submitted.
