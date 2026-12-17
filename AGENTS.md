# Webfuran theme - agent notes

## Never modify FOSSBilling core files

Do not edit files outside `themes/webfuran/` (for example `library/`, `modules/`, `vendor/`, `config.php`, `index.php`, `console.php`, `di.php`, `load.php`). Core files are replaced or overwritten during FOSSBilling updates, so any changes there will be lost and can break the upgrade path. All customizations and fixes must live inside the theme directory.

## Login / Register (guest auth) forms - fixed 2026-12-14

The auth pages (`html/mod_page_login.html.twig`, `html/mod_page_signup.html.twig`, and
`html/mod_page_password-reset.html.twig`) had two problems:

1. The forms used the legacy `class="api-form"` + `method="post"` + `data-api-redirect` /
   `data-api-msg` markup. The legacy handler shipped in `themes/webfuran/assets/js/atrix.js`
   (`bb.apiForm()`) crashes on POST forms (`TypeError: r.serializeJSON is not a function`),
   so no request was ever sent, and its completion handling read `data-api-redirect` /
   `data-api-msg` off the API response instead of the form. Result: the spinner never
   resolved and the page never redirected/navigated.
2. The theme's inline JS added the `loading` class to the submit button on form submit
   and never removed it, so the button spun forever.

Fix (theme-only, matching the current core API):

- Auth forms now use the Twig function `fb_api_form(...)` (e.g.
  `{{ fb_api_form({ redirect: redirect_uri|default('/')|url }) }}` for login/signup and
  `{{ fb_api_form({ message: '...' }) }}` for password reset) which renders the
  `method="post" data-fb-api="{...}"` attributes handled by the current `js/api.js`
  (`API._apiForm`). The `api-form` class was removed from these forms so the broken
  legacy handler is not bound to them.
- Removed the inline submit handlers that added the `loading` class permanently.
- The password-toggle handlers in `mod_page_login.html.twig` now null-guard their
  elements, like the signup template already did.

Other api-form templates in this theme (orderbutton, servicedomain, etc.) still use the
legacy markup and are likely affected by the same `serializeJSON` crash; do not "fix"
them by editing core, only by converting their form tags to `fb_api_form(...)` the same way.

## API error/success notifications (toasts) - fixed 2026-12-14

Symptom: submitting a wrong password showed no message at all (and any
`data-fb-api` action failed silently).

Cause: core `public/assets/js/api.js` shows feedback through `FOSSBilling.ui.notify(...)`,
but that UI object is defined by core `public/assets/js/fossbilling.js`, which this theme's
`html/layout_public.html.twig` never loaded. Additionally, `assets/js/atrix.js` assigned
`globalThis.FOSSBilling = { message: ... }`, *replacing* the object that `api.js` captured
(`api.js` does `var y = window.FOSSBilling = window.FOSSBilling || {}` and later calls
`y.ui.notify`). So `y.ui` was undefined and the error handler threw instead of showing a
toast.

Fix (theme-only):
- `html/layout_public.html.twig` now loads core `js/fossbilling.js` before `js/api.js`
  and `js/atrix.js` (same order as the working `tide-main` theme).
- `assets/js/atrix.js` now merges into the existing global:
  `globalThis.FOSSBilling = Object.assign(globalThis.FOSSBilling || {}, { message: ... })`
  instead of overwriting it (mirrors the `tide-main` atrix.js). This keeps
  `ui`/`ready`/`editor`/`api`/`tools` intact so `notify` reaches the theme's
  Bootstrap toast implementation.

Do not edit `public/assets/js/*.js`; keep these shims in the theme's layout and atrix bundle.

## Notes on testing

The embedded browser may not persist the PHP session cookie for `127.0.0.1`, which makes
CSRF checks fail with `CSRF token invalid (403)` even though the form is correct. Verify API
behavior with curl against the same endpoint/token, or on the real domain.

## Auth page visual notes

- The `.form-eyebrow` on login/password-reset reads `{{ company.name }} · Client Portal`
  with no `//` prefix.
- `.left-tagline` ("Designed for performance") is a rectangle with slightly curved corners
  (`border-radius: 6px`) and has no dot/pulse element before the text. The old
  `.left-tagline-dot` / `@keyframes blink` styling was removed from login, signup, and
  password-reset templates.

## Support forms (contact, open ticket, ticket reply/close) - fixed 2026-12-14

Symptom: guests could not submit the contact form and clients could not open a new
ticket or reply to / close an existing ticket; the buttons just did nothing.

Cause: the support templates still relied on the deprecated API path:

- `html/mod_support_contact_us.html.twig` used `class="api-form"` +
  `data-api-jsonp="onTicketCreate"` (legacy `bb.apiForm`).
- `html/mod_support_tickets.html.twig` and `html/mod_support_ticket.html.twig`
  called `API.client.post(...)` / `API.guest.post(...)` and
  `new FormData(form).serializeObject()`. `window.API` does not exist in the current
  core (only `FOSSBilling.api`), and `FormData` has no `serializeObject()`, so each
  handler threw a `ReferenceError`/`TypeError` and never called the backend.
- `html/mod_support_ticket.html.twig` also wrapped the whole conversation in
  `{% if client %}`, so guest tickets rendered an empty page.

Fix (theme-only):

- Contact form now uses
  `{{ fb_api_form({ callback: 'onTicketCreate' }) }}` with
  `action="{{ 'api/guest/support/ticket_create'|url }}"`. The message field was renamed
  `message` -> `content` (`message` is deprecated in the Support API).
- "Open new ticket" modal now uses `{{ fb_api_form({ callback: 'onTicketCreate' }) }}`
  with `action="{{ 'api/client/support/ticket_create'|url }}"`; the legacy inline
  submit handler was removed.
- Ticket page (`html/mod_support_ticket.html.twig`):
  - sets `is_guest_ticket` from `ticket.author.role` and `can_reply`, like the core
    `modules/Support/templates/client/mod_support_ticket.html.twig` template;
  - renders for guests too (removed the `{% if client %}` wrapper);
  - reply form posts `hash` for guest tickets and `id` for client tickets;
  - its JS now uses `FOSSBilling.api.guest|client.post(...)` and
    `FOSSBilling.tools.serializeFormDataToObject(new FormData(form))`.
- `html/mod_support_contact_us_conversation.html.twig` (legacy/dead template, the
  controller redirects `/support/contact-us/conversation/:hash` to
  `/support/ticket/:hash`) was converted to `fb_api_form` / `fb_api_link` and its
  `API.guest.post(...)` handler removed.
- `html/layout_default.html.twig` now loads core `js/fossbilling.js` before `js/api.js`
  (it was only loaded by `layout_public.html.twig` before). Without it,
  `FOSSBilling.ui.notify` is undefined, so API errors on authenticated pages
  (support forms included) were thrown instead of shown as toasts.

Verification: `/support/contact-us` renders a bound `data-fb-api` form and submitting it
creates a guest ticket and redirects to the conversation; the guest reply form posts and
shows the "Posted reply" toast; `/support` and `/support/ticket/<id>` render for a
logged-in client with the correct endpoints/JS and the reply/close API calls succeed.

## Recurring rule: use the fb_api_form / FOSSBilling.api path

For any form or action in this theme, use the current core JS API:
`{{ fb_api_form({...}) }}` / `{{ fb_api_link({...}) }}` on the markup, or
`FOSSBilling.api.{guest|client|admin}.post(...)` with
`FOSSBilling.tools.serializeFormDataToObject(new FormData(form))` from JS.
Never use the legacy `api-form` class, `data-api-*` attributes, global `API`, or
`FormData.serializeObject()`/`serializeJSON()` - those are gone/broken in this version.

## Order/service manage page support forms - fixed 2026-12-14

`html/mod_order_manage.html.twig` had four support forms and a renew button using the
broken legacy JS (`API.client.post(...)` + `new FormData(form).serializeObject()`):

- "Need Help? / Contact" (`#ticket-form`)
- "Hire an Expert / Get Started" (`#expert-form`)
- Cancellation request (`#cancel-form`)
- Upgrade request (`#upgrade-form`)
- "Renew" (`#renew-btn`, calls `invoice/renewal_invoice`)

They were converted to the current API:

```js
FOSSBilling.api.client.post('support/ticket_create',
    FOSSBilling.tools.serializeFormDataToObject(new FormData(form)),
    onSuccess,
    (res) => FOSSBilling.message(`${res.message} (${res.code})`, 'error'));
```

The upgrade modal's `mf.selectbox(...)` call also passed a CSS string as its 5th
argument; in this theme's macro the 5th argument is the empty-option *label*, so it
rendered a garbage `<option value="">style="..."</option>`. The bogus argument was
removed (same fix as the `/support` helpdesk selector below).

All four forms use `support_helpdesk_id=1` (the "General" helpdesk) for now - including
"Hire an Expert", which previously pointed at helpdesk `3`. If a dedicated
"Expert" helpdesk is created later, give it a stable ID and update the hidden field at
`html/mod_order_manage.html.twig` line ~248.

## `/support` helpdesk selector - fixed 2026-12-14

`html/mod_support_tickets.html.twig` passed a CSS style string as the 5th argument to
`mf.selectbox('support_helpdesk_id', ...)`. The macro signature is
`selectbox(name, options, selected, required, nullOption)`, so the style text became the
first `<option>` ("garbage raw HTML"), followed by the real "General" helpdesk. The
5th argument was removed; the select now only contains the real helpdesk options.

## Header search - fixed 2026-12-14

`html/layout_default.html.twig`'s header search used the removed global `API`
(`API.client.get` / `API.guest.get`), so typing in the search box threw and returned
nothing. It now uses `FOSSBilling.api.client` / `FOSSBilling.api.guest`. Its
`escapeHtml()` helper was also replacing characters with themselves; it now emits
proper HTML entities (`&amp;`, `&lt;`, `&gt;`, `&quot;`, `&#039;`).

## Theme settings: Community URL and custom JavaScript - fixed 2026-12-14

The Webfuran theme settings now include:

- `community_url`: controls the sidebar Community link and the Help link on login,
  signup, and password-reset pages. It defaults to `https://webfuran.com/community`.
- `inject_javascript`: custom JavaScript for the footer, rendered before `</body>` on
  both `layout_default.html.twig` and `layout_public.html.twig`, allowing the same code
  to run in the client area and public authentication pages.
- `inject_head`: existing head injection remains available and is clearly labeled in
  the settings UI for meta tags, styles, or head scripts.

The custom JavaScript setting is intentionally rendered as raw administrator-provided
markup so it can contain either JavaScript code or a complete `<script>` tag. Only
administrators with theme-management permissions can edit these values. The shipped
preset also keeps the Webfuran logo URL populated, so saving custom JavaScript does not
make the login logo disappear when a preset is initialized.

## Third-party libs and release zip - 2026-12-14

`assets/libs/` is generated from npm. Versions are pinned in `package.json`;
`npm install` (or `npm run libs`) runs `scripts/sync-libs.mjs`, which copies each
package from `node_modules` into `assets/libs/<name>` and skips `src/`, tests, demos,
docs, coverage and build configs. Do not hand-edit files in `assets/libs/`; to update a
library, bump its version in `package.json` and run `npm install`.

`npm run release` builds `build/webfuran-<version>.zip` (version from `manifest.json`)
with the theme files at the zip root. It excludes `preview/`, `node_modules/`,
`build/`, `scripts/`, `package*.json`, `AGENTS.md` and `.git`.
