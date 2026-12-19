import { existsSync } from 'node:fs'
import { createServer } from 'node:http'
import sirv from 'sirv'

const port = Number(process.env.PORT || 10000)
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535')
}

// Some hosting configurations install dependencies without running the build.
if (!existsSync('dist/index.html')) {
  const { build } = await import('vite')
  await build()
}

const files = sirv('dist', { etag: true, maxAge: 0 })
createServer(files).listen(port, '0.0.0.0', () => {
  console.log(`Serving Evara on 0.0.0.0:${port}`)
})
