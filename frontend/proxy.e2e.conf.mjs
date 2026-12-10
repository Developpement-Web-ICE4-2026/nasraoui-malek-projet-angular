// Proxy for Playwright runs; the API port follows E2E_API_PORT (default 5100).
export default {
  '/api/**': { target: `http://127.0.0.1:${process.env.E2E_API_PORT ?? '5100'}`, secure: false },
};
