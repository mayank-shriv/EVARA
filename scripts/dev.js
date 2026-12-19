// The existing Render Web Service starts with "npm run dev".
if (process.env.RENDER === 'true') {
  await import('./serve.js')
} else {
  // Use Vite's CLI locally, including any flags passed through npm.
  await import(new URL('./bin/vite.js', import.meta.resolve('vite/package.json')))
}
