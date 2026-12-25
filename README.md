# Muhammad Huzaifa | Portfolio

A one-page developer portfolio with an interactive LOCALIS booking simulation. Built with Next.js, TypeScript, React, Tailwind CSS and GSAP. No backend, account or API key is needed. Fonts and artwork are bundled.

## Run on Windows

1. Install Node.js 24 with npm and VS Code. Unzip the folder before opening it.
2. Open the folder containing package.json in VS Code. Choose Terminal > New Terminal.
3. Run the commands below, one at a time. The .cmd suffix works even when PowerShell blocks npm.ps1.

~~~powershell
node --version
npm.cmd ci
npm.cmd start
~~~

Open http://localhost:3000 in Chrome. Use Ctrl+C to stop the server. This project's start script runs the development server. The production output is static.

## First editing exercise

1. Open app/page.tsx and find the paragraph above "View my work". Change one sentence and save. The browser will refresh.
2. Open app/profile.ts and check your email address, GitHub profile, LinkedIn profile and LOCALIS URL. The resume PDF is a separate file. Replace public/Muhammad-Huzaifa.pdf with your approved one-page PDF before going public.
3. Find --purple in app/style.css and try a different colour. Restore it if contrast gets worse.
4. To add your next project, create a component in app, import it into page.tsx and render it after <Localis/>. Include results only when you have measured them.

## How it works

* app/layout.tsx sets the document title, icons and local font imports.
* app/page.tsx builds the single page, responsive menu and contact actions.
* app/Stack.tsx animates three offline-rendered Blender layers with GSAP timing and Three.js vector maths. It pauses off screen and respects reduced motion. No WebGL context is required. The optional source artwork/render.py was used with Blender 4.3 on Linux. For example, blender -b -P artwork/render.py -- top 88 48 writes /tmp/top.png. Use middle or bottom for the other layers. The WebP images are already included.
* app/Localis.tsx stores connection state, booked seats and unsynced reservations in React. The demo is intentionally local to one page. It simulates reconnecting and clears on refresh. A production system would require persistent storage, server reconciliation, access control and tests with concurrent counters.
* app/style.css controls layout, responsive breakpoints and keyboard focus.

## Test and publish

~~~powershell
npm.cmd run build
npm.cmd run check
node tests/export.mjs
~~~

The static checks verify local links and resources, the PDF header and initial seat availability. For manual testing, book A1 and A3 offline. A4 should be unavailable. Reconnect and verify that A1 and A3 stay booked, A4 becomes available and pending drops to zero. Reset and repeat with the keyboard. Test the menu on a phone and check the PDF and email link.

For a public release, review the contact address, availability, resume, and demo permissions first. Use a new repository or branch to preserve the earlier portfolio. A static host should run npm run build and serve the out folder from the domain root. Do not open out/index.html with a file URL. The downloadable archive on the private preview is a delivery convenience and is excluded from this source bundle.
