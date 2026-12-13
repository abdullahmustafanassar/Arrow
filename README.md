# Arrow Solutions

Together we can.

A static, portfolio-led agency website. The portfolio case studies describe publicly visible site features, with locally hosted captures and original Arrow Solutions design assets. No third-party credentials, trackers, or portfolio metrics are included.

## Run locally

Use Node.js 20 or newer. No dependencies are needed.

```sh
node build.mjs
python -m http.server 8000 --directory dist
```

Open http://localhost:8000. Deploy `dist/` to a static host that supports directory index files. Each route has its own HTML document. The default preview uses noindex, and canonical links are configured for the private preview; review domain, robots policy and client portfolio permissions before a public launch.

## Content

- `src/cases.json`: project details, source websites and screenshot descriptions.
- `src/content.json`: services and original articles.
- `build.mjs`: builds navigation and HTML routes.
- `dist/assets`: styles, scripts, licensed fonts, logo and WebP screenshots.
- `src/appearance.mjs`: shared Apex diamond emblem, continuous circuit canvas and theme controls.

The site defaults to the dark theme. The icon next to the flag saves a light/dark choice in this browser, shared by both languages. An uninterrupted dot-matrix and lilac circuit canvas runs behind every page, including the footer. Decorative motion finishes automatically within 4.4 seconds. Afterward, the dots only respond to direct mouse movement, without zooming. Reduced motion disables both effects.

The contact page creates local copy/download project briefs. It does not submit them to a server. Connect Arrow Solutions’ official inbox or form service before accepting public inquiries.

The public pages suppress mouse right-click on non-editable page content as a casual deterrent. Standard menus remain available in form controls and by keyboard. This is not access control: browsers still receive the HTML, scripts, and public media. Keep genuinely private assets behind authenticated, server-side access.
