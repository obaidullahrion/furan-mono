<h1 align="center">
  <br>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://dash.webfuran.com/white_logo.svg" width="160">
    <img alt="Webfuran — Furan Mono" src="https://dash.webfuran.com/white_logo.svg" height="100">
  </picture>
  <br>
  <b>Webfuran Theme for FOSSBilling</b>
</h1>

<p align="center">
  Clean, modern client area theme built by <b>Furan Mono</b> from <b>webfuran.com</b>.
</p>

<div align="center">
  <a href="https://www.webfuran.com">
    <img src="https://img.shields.io/badge/Website-webfuran.com-000000?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Website"/>
  </a>
  <a href="https://www.facebook.com/p/Webfuran-61579641807572/">
    <img src="https://img.shields.io/badge/Facebook-Webfuran-1877F2?style=for-the-badge&logo=facebook&logoColor=white" alt="Facebook"/>
  </a>
  <a href="https://www.instagram.com/webfuran/">
    <img src="https://img.shields.io/badge/Instagram-webfuran-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="Instagram"/>
  </a>
</div>

---

## About

**Webfuran** is a free, open-source client-area theme for [FOSSBilling](https://fossbilling.org/). It gives your billing portal a polished, responsive look with a custom sidebar, support forms, order management, and theme settings for your community link and custom footer JavaScript.

Built and maintained by **Furan Mono** — <https://www.webfuran.com>.

## Preview

<table>
  <tr>
    <td><img src="preview/Screenshot_2026-12-14_22-20-36.png" alt="Dashboard" width="100%"></td>
    <td><img src="preview/Screenshot_2026-12-14_22-21-34.png" alt="Services" width="100%"></td>
  </tr>
  <tr>
    <td><img src="preview/Screenshot_2026-12-14_22-21-49.png" alt="Orders" width="100%"></td>
    <td><img src="preview/Screenshot_2026-12-14_22-21-55.png" alt="Order manage" width="100%"></td>
  </tr>
  <tr>
    <td><img src="preview/Screenshot_2026-12-14_22-22-03.png" alt="Support" width="100%"></td>
    <td><img src="preview/Screenshot_2026-12-14_22-22-11.png" alt="Ticket" width="100%"></td>
  </tr>
  <tr>
    <td><img src="preview/Screenshot_2026-12-14_22-22-21.png" alt="Tickets" width="100%"></td>
    <td><img src="preview/Screenshot_2026-12-14_22-22-34.png" alt="Profile" width="100%"></td>
  </tr>
  <tr>
    <td><img src="preview/Screenshot_2026-12-14_22-22-52.png" alt="Settings" width="100%"></td>
    <td><img src="preview/Screenshot_2026-12-14_22-22-58.png" alt="Login" width="100%"></td>
  </tr>
</table>

## Features

- Responsive client-area layout with sidebar navigation
- Community link and help links driven by theme settings
- Custom JavaScript and custom HTML head injection
- Modern support forms (contact, tickets, replies, cancellations)
- Order / service management with renew and panel login
- Clean badge and card components powered by Tabler UI

## Installing

1. **Download or clone** this repository.
2. Copy the `themes/webfuran/` folder into your FOSSBilling installation at:
   ```
   themes/webfuran/
   ```
3. Log in to your FOSSBilling admin area.
4. Go to **Extensions → Themes**.
5. Find **Webfuran** in the list and click **Activate**.
6. (Optional) Visit the theme settings page to set your:
   - Community URL
   - Custom head HTML
   - Custom footer JavaScript

That's it — refresh your client area and the new theme is live.

## Give credit

This theme is free and open source. If you use it, a little credit goes a long way:

- Keep the theme attribution visible where possible.
- **Star** the repository on GitHub so others can find it.
- **Follow** Furan Mono on [Facebook](https://www.facebook.com/p/Webfuran-61579641807572/) and [Instagram](https://www.instagram.com/webfuran/).

Thanks for using Webfuran. :) 

## Top contributors

Shoutouts to the people who helped build this theme.

_(Empty for now — be the first to contribute!)_

---

<p align="center">
  Made with ❤️ by <b>Furan Mono</b> · <a href="https://www.webfuran.com">webfuran.com</a> · <a href="https://www.facebook.com/p/Webfuran-61579641807572/">Facebook</a> · <a href="https://www.instagram.com/webfuran/">Instagram</a>
</p>

## Development

Third-party libraries in `assets/libs/` come from npm:

```sh
npm install        # installs the pinned libs and copies their dist files into assets/libs
npm run release    # builds build/webfuran-<version>.zip (without preview/ and dev files)
```
