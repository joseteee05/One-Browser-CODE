'use strict'

const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')

async function pack() {
  const { createPackage } = await import('@electron/asar')
  const project = path.resolve(__dirname, '..')
  const target = path.resolve(process.argv[2])
  const staging = await fs.mkdtemp(path.join(os.tmpdir(), 'one-asar-'))
  try {
    for (const item of ['package.json', 'main.js', 'preload.js', 'browser-core.js', 'browser-profiles.js',
      'browser-toolbox.js', 'browser-tools.js', 'browser-workspace.js', 'browser-news.js', 'ui']) {
      await fs.cp(path.join(project, item), path.join(staging, item), { recursive: true })
    }
    await createPackage(staging, target)
  } finally { await fs.rm(staging, { recursive: true, force: true }) }
}

pack().catch(error => { console.error(error); process.exitCode = 1 })
