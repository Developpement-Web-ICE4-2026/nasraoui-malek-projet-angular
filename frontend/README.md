# Angular frontend

From this directory use `npm ci` and `npm start`. Run `npm run build` for production, `npm test` for component and service tests, and `npm run e2e` for the three responsive browser checks. Install the Playwright browser with `npx playwright install chromium` or set `$env:PW_CHANNEL='chrome'` to use installed Chrome. Stop the development server before the browser suite so it can own port 4200.

The shell injects the language service and supplies the selection to the reusable language switch. The root route renders the laboratory overview. The three files under `public/` are copies of approved brand assets. [Defense notes](../docs/academic/ANGULAR-CONCEPTS.md)
