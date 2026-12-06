# Agent Instructions

## Visible browser QA with OpenCode Browse

Use OpenCode Browse for interactive browser testing in this repository. Do not substitute headless Playwright for a Browse run unless the user explicitly asks for it.

### Preflight (every run)

1. Call `browse.status`. Require:
   - `connected: true`
   - the paired browser `chrome-this-computer`
   - a compatible extension protocol
   If any of these fail, stop and report it. Do not silently fall back to another browser tool.
2. Read `browse.settings`. Require `window: separate` and `humanInput: on`.
   If either differs, stop and ask the user. Do not change global settings on your own.
3. Start one flow at a time. Open a **fresh agent tab** in the dedicated window:

   ```js
   await tools.browse.tabs({
     action: "new",
     id: "qa-<flow>",
     url: "<start-url>",
     group: "qa-visible",
     keepVisible: true,
     keepOpen: true,
     browser: "chrome-this-computer"
   });
   ```

   Reuse that same tab for the whole flow (`navigate` with `tab`, then click/fill/etc.).
   Close it before starting a different flow. This keeps the tab being driven as the
   visible tab in the dedicated window.

### Visibility rules

- The dedicated Browse window is a real Chrome window, but Browse opens it **unfocused**
  and never raises it over the user's work. That is by design, not a bug.
- Ask the user to keep that window unobscured for the duration of the test.
- Never run a test in a background tab, a minimized window, or a tab the user lent you.
- Never drive the user's lent tabs (for example Google Meet or the live site) unless the
  user explicitly asks for that tab.
- If the agent window is closed or minimized, stop and ask. Do not continue in the user's
  current Chrome window.

### Input rules

- Use `click`, `hover`, `type`, `press`, `select`, `scroll`, and `drag`, not `eval`, for
  user-visible actions.
- Prefer `type` over `fill` for fields a person would type. Pass `delay: 40` to `90`
  (milliseconds between keys) in addition to the global human-input setting.
- Human-like input is already enabled. It produces curved pointer paths, eased movement,
  sub-pixel tremor, occasional overshoot, and paced key presses.
- Browse synthesizes input at the browser (CDP) level. Do **not** claim that the physical
  Windows mouse cursor moves. Only state that if the OS pointer was independently verified.

### Screenshot evidence (mandatory)

Take a screenshot after **every major action**:

- every navigation
- every click that changes state
- every fill/type and submit
- every dialog, menu, and modal change
- every handoff, both before and after
- every action whose result you are about to report

Use `browse.screenshot` inline first and inspect it before the next action. For durable
evidence, save a copy with `path` (inside Browse's file roots) and then copy it into
`_shots/browse-qa/<run>/` with the shell. Name files `NN-short-description.png`.

If the saved copy cannot be written, report the actual temporary path rather than claiming
a project-relative file exists.

### Handoffs and failures

- Logins, 2FA, passkeys, CAPTCHAs, and payments go to `browse.handoff`. Never solve a
  CAPTCHA yourself.
- If a screenshot, navigation, or input call fails, stop the flow and report the real error
  with the last successful screenshot. Do not report a test as passed.
- Do not change Windows settings, display settings, power settings, registry values, or
  mouse settings.
