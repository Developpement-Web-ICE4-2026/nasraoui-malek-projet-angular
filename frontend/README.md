# Angular frontend

From this directory use `npm ci` and `npm start`. Run `npm run build` for production, `npm test` for component and service tests, and `npm run e2e` for the three responsive browser checks. Install the Playwright browser with `npx playwright install chromium` or set `$env:PW_CHANNEL='chrome'` to use installed Chrome. The browser suite starts its own server on port 4210.

The shell injects the language service and supplies the selection to the reusable language switch. The root route renders the laboratory overview. The three files under `public/` are copies of approved brand assets. [Defense notes](../docs/academic/ANGULAR-CONCEPTS.md)
