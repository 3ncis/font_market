# FontEcommerce

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

## Deploy to Vercel

Create a Vercel project with the Root Directory set to `FontEcommerce`.
The included `vercel.json` builds the Vite app and rewrites client-side routes
to `index.html`.

Set these Project Environment Variables for Production (and Preview if needed):

- `VITE_API_BASE_URL`: the deployed backend URL followed by `/api/v1`, for
  example `https://your-api.vercel.app/api/v1`.
- `VITE_API_KEY`: a key included in the backend `API_KEYS` list. This value is
  exposed in browser requests and must not be treated as a secret.
- `VITE_GOOGLE_CLIENT_ID`: Google OAuth web client ID, if Google sign-in is used.

Redeploy after changing environment variables. Add the deployed frontend origin
to the Google OAuth client's authorized JavaScript origins.

### Google Sign-In

Set `VITE_GOOGLE_CLIENT_ID` to the Google OAuth web client ID used by the backend's
`GOOGLE_CLIENT_ID`. Add the frontend origin to that OAuth client's authorized
JavaScript origins. Google sign-in does not require `VITE_API_KEY`; other API
requests continue to use it when configured. Google sign-in exchanges a
short-lived, single-use code for an access token; callback URLs carry the code
in the URL fragment rather than a bearer token in the query string.

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```
