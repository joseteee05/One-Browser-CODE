'use strict'

const assert = require('node:assert/strict')
const { execFileSync, spawn } = require('node:child_process')
const fs = require('node:fs/promises')
const http = require('node:http')
const net = require('node:net')
const os = require('node:os')
const path = require('node:path')
const { setTimeout: delay } = require('node:timers/promises')

const platform = process.platform
const project = path.resolve(__dirname, '..')
const executable = process.env.ONE_ELECTRON || require('electron')
const output = path.resolve(process.env.ONE_PHOTOS || path.join(project, 'dist', 'capturas-' + platform))
const secondary = '2b52f65e-1ae1-4d01-a8aa-ea6c587a3b15'

async function listen(server) {
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  return server.address().port
}

async function until(get, name) {
  let last
  for (let attempt = 0; attempt < 95; attempt++) {
    try {
      last = await get()
      if (last) return last
    } catch (error) { last = error.message }
    await delay(165)
  }
  throw Error('Tiempo agotado esperando ' + name + ' (' + String(last) + ')')
}

async function connect(target) {
  const socket = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    socket.onopen = resolve
    socket.onerror = () => reject(Error('CDP WebSocket unavailable'))
  })
  let index = 0
  const queue = new Map()
  socket.addEventListener('message', event => {
    const response = JSON.parse(event.data)
    queue.get(response.id)?.(response)
  })
  async function send(method, params = {}) {
    const id = ++index
    const response = await Promise.race([
      new Promise(resolve => {
        queue.set(id, resolve)
        socket.send(JSON.stringify({ id, method, params }))
      }),
      delay(9000, undefined, { ref: false }).then(() => { throw Error('CDP timeout ' + method) })
    ]).finally(() => queue.delete(id))
    if (response.error) throw Error(response.error.message)
    return response.result
  }
  return {
    close: () => socket.close(),
    send,
    async eval(expression) {
      const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
      if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || expression)
      return result.result.value
    }
  }
}

async function main() {
  const profile = await fs.mkdtemp(path.join(os.tmpdir(), 'one-smoke-'))
  await fs.mkdir(output, { recursive: true })
  const fixture = http.createServer((request, response) => {
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    response.end('<!doctype html><title>Cuaderno de viaje</title><h1>Cuaderno de viaje</h1><label>Nota <input id="note"></label>')
  })
  const site = 'http://127.0.0.1:' + await listen(fixture)
  const children = []
  const sockets = []
  const attach = async target => {
    const client = await connect(target)
    sockets.push(client)
    return client
  }
  async function launch(id) {
    const reservation = net.createServer()
    const port = await listen(reservation)
    await new Promise(resolve => reservation.close(resolve))
    const args = ['--remote-debugging-port=' + port, '--user-data-dir=' + profile, '--one-profile=' + id]
    if (process.env.ONE_NO_SANDBOX === '1') args.push('--no-sandbox')
    if (process.env.ONE_PACKAGED !== '1') args.push(project)
    const processHandle = spawn(executable, args, { stdio: ['ignore', 'ignore', 'pipe'] })
    children.push(processHandle)
    processHandle.stderr.on('data', chunk => {
      if (/uncaught|javascript error|failed to load|not found/i.test(chunk)) process.stderr.write(chunk)
    })
    let startError
    processHandle.once('error', error => { startError = error })
    return async () => {
      if (startError) throw startError
      const result = await fetch('http://127.0.0.1:' + port + '/json/list', { signal: AbortSignal.timeout(1000) })
      return result.json()
    }
  }

  const isShell = item => /\/ui\/index\.html$/.test(item.url)
  const action = (client, name, data) => client.eval('window.one.action(' + JSON.stringify(name) + ',' + (JSON.stringify(data) || 'null') + ')')
  async function capture(client, name) {
    if (process.env.ONE_PREVIEW) {
      await client.eval('document.body.dataset.platform = ' + JSON.stringify(process.env.ONE_PREVIEW))
    }
    await delay(330)
    const shot = await client.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, fromSurface: true })
    await fs.writeFile(path.join(output, name + '.png'), Buffer.from(shot.data, 'base64'))
  }

  try {
    await fs.writeFile(path.join(profile, 'local-profiles.json'), JSON.stringify({ current: 'default', items: [
      { id: 'default', name: 'Personal', color: 'violet' },
      { id: secondary, name: 'Trabajo', color: 'teal' }
    ] }))
    await fs.copyFile(path.join(project, 'ui', 'alpine.jpg'), path.join(profile, 'avatar.jpg'))
    const list = await launch('default')
    const first = await until(async () => (await list()).find(isShell), 'Inicio')
    const shell = await attach(first)
    await until(() => shell.eval('document.querySelector("#browser-setup").open'), 'asistente inicial')
    await capture(shell, '00-asistente')
    await shell.eval(`document.querySelector('#setup-form [name="engine"]').value = 'Google';
      document.querySelector('#setup-form [name="startupMode"]').value = 'home';
      document.querySelector('#setup-start').click()`)
    await until(() => shell.eval('!document.querySelector("#browser-setup").open'), 'configuración guardada')
    assert.equal(await shell.eval('state.settings.engine'), 'Google')
    assert.equal(await shell.eval('state.settings.startupMode'), 'home')
    await until(() => shell.eval('!!document.querySelector("#home-query")'), 'contenido de Inicio')
    const width = await shell.eval('innerWidth')
    const rect = "JSON.stringify(document.querySelector('#location').getBoundingClientRect().toJSON())"
    const home = "JSON.stringify(document.querySelector('.home-search').getBoundingClientRect().toJSON())"
    const original = JSON.parse(await shell.eval(rect))
    const search = JSON.parse(await shell.eval(home))
    assert.equal(await shell.eval('document.querySelectorAll(".shortcuts-grid > *").length'), 8)
    await until(() => shell.eval('document.querySelector(".toolbar-profile .profile-photo")?.naturalWidth > 0'), 'foto del perfil en la barra')
    await capture(shell, '01-inicio')
    assert.ok(await shell.eval('document.querySelector(".home-masthead #home-query")?.getBoundingClientRect().width > 0'))
    await action(shell, 'settings', { key: 'theme', value: 'light' })
    await until(() => shell.eval('document.documentElement.dataset.theme === "light"'), 'tema claro del inicio')
    await capture(shell, '07-inicio-claro')
    await action(shell, 'settings', { key: 'theme', value: 'dark' })
    await until(() => shell.eval('document.documentElement.dataset.theme === "dark"'), 'tema negro del inicio')

    await until(() => shell.eval('!!document.querySelector("#news-title")'), 'sección de noticias en Inicio')
    await until(() => shell.eval('!state.news?.pending'), 'consulta de los titulares completada')
    if (await shell.eval('document.querySelector(".headline-card") !== null')) {
      await shell.eval('document.querySelector(".home-news").scrollIntoView({ block: "start", behavior: "instant" })')
      await capture(shell, '09-noticias')
      await shell.eval('document.querySelector("#desktop").scrollTop = 0')
    }
    await action(shell, 'settings', { key: 'showNews', value: false })
    await until(() => shell.eval('document.querySelector("#news-title") === null'), 'ocultar noticias en Inicio')
    await action(shell, 'settings', { key: 'showNews', value: true })
    await until(() => shell.eval('!!document.querySelector("#news-title")'), 'volver a mostrar noticias')
    await shell.eval('document.querySelector(".home-news [data-value=news]").click()')
    await until(() => shell.eval('document.querySelector("#news-page-title")?.textContent === "Noticias"'), 'página de noticias')
    await until(() => shell.eval('!state.news?.pending'), 'titulares de la página de noticias')
    await capture(shell, '10-centro-noticias')
    await action(shell, 'home')
    await until(() => shell.eval('!!document.querySelector("#home-query")'), 'volver al Inicio')

    if (platform === 'darwin') {
      await action(shell, 'fullscreen')
      await until(() => shell.eval('state.compact && !document.querySelector("#fullscreen-controls").hidden'), 'pantalla completa de macOS')
      const positions = await shell.eval(`Array.from(document.querySelectorAll('#fullscreen-controls button, #strip-brand'), node =>
        ({ action: node.dataset.action, left: node.getBoundingClientRect().left }))
        .sort((a, b) => a.left - b.left).map(node => node.action)`)
      assert.deepEqual(positions, ['window-close', 'window-minimize', 'fullscreen', 'home'])
      assert.equal(await shell.eval('document.querySelector("#window-chrome").getBoundingClientRect().top'), 0)
      await capture(shell, '06-pantalla-completa')
      await shell.eval('document.querySelector("#fullscreen-controls [data-action=fullscreen]").click()')
      await until(() => shell.eval('!state.compact && document.querySelector("#fullscreen-controls").hidden'), 'salida de pantalla completa')
      await until(async () => await shell.eval('innerWidth') === width, 'geometría de la ventana restaurada')
    }

    await action(shell, 'new-window')
    const second = await until(async () => (await list()).find(item => item.id !== first.id && isShell(item)), 'ventana independiente')
    const newShell = await attach(second)
    await until(() => newShell.eval('!!document.querySelector("#home-query")'), 'Inicio de la segunda ventana')
    assert.equal(await newShell.eval('document.querySelector("#browser-setup").open'), false)
    assert.equal(await newShell.eval('innerWidth'), width)
    assert.equal(await shell.eval(rect), JSON.stringify(original))
    assert.equal(await shell.eval(home), JSON.stringify(search))
    if (platform === 'linux' && process.env.ONE_CAPTURE_WINDOWS === '1') {
      await delay(350)
      execFileSync('import', ['-window', 'root', path.join(output, '02-ventanas.png')])
    }
    const next = JSON.parse(await newShell.eval(rect))
    assert.ok(Math.abs(next.x - original.x) <= 1 && Math.abs(next.width - original.width) <= 1)
    const nextSearch = JSON.parse(await newShell.eval(home))
    assert.ok(Math.abs(nextSearch.x - search.x) <= 1 && Math.abs(nextSearch.y - search.y) <= 1)
    await action(newShell, 'navigate', site + '/nota')
    const page = await until(async () => (await list()).find(item => item.url === site + '/nota'), 'pestaña de prueba')
    const content = await attach(page)
    await until(() => content.eval("!!document.querySelector('#note')"), 'formulario de prueba')
    await content.eval("document.querySelector('#note').value = 'Nota conservada'; document.cookie = 'one_profile_test=personal; Path=/'")
    const tabId = await newShell.eval('state.active')
    assert.ok(tabId)
    await action(newShell, 'detach-tab', tabId)
    await until(async () => (await list()).filter(isShell).length === 3, 'pestaña extraída a una tercera ventana')
    assert.equal(await content.eval("document.querySelector('#note').value"), 'Nota conservada')

    await action(shell, 'new-tab')
    await action(shell, 'new-tab')
    await action(shell, 'overview')
    if (!(platform === 'linux' && process.env.ONE_CAPTURE_WINDOWS === '1')) await capture(shell, '02-pestanas')
    await action(shell, 'overview')

    const isolatedList = await launch(secondary)
    const isolatedTarget = await until(async () => (await isolatedList()).find(isShell), 'perfil Trabajo')
    const isolated = await attach(isolatedTarget)
    await until(() => isolated.eval('document.querySelector("#browser-setup").open'), 'asistente de perfil nuevo')
    await isolated.eval('document.querySelector("#setup-skip").click()')
    await until(() => isolated.eval('!document.querySelector("#browser-setup").open'), 'asistente omitido')
    await until(() => isolated.eval('!!document.querySelector("#home-query")'), 'Inicio del perfil Trabajo')
    assert.equal(await isolated.eval('document.querySelector(".toolbar-profile .profile-photo")'), null)
    await action(isolated, 'navigate', site + '/nota')
    const isolatedPage = await attach(await until(async () => (await isolatedList()).find(item => item.url === site + '/nota'), 'página del segundo perfil'))
    await until(() => isolatedPage.eval("!!document.querySelector('#note')"), 'formulario del segundo perfil')
    assert.equal(await isolatedPage.eval('document.cookie.includes("one_profile_test=")'), false)
    const renamed = await action(shell, 'profiles-rename', { id: secondary, name: 'Estudio', color: 'teal' })
    assert.equal(renamed.message, 'Perfil actualizado.')
    await action(shell, 'panel', 'profile')
    await until(() => shell.eval('document.querySelector("#panel").textContent.includes("Estudio")'), 'panel de perfiles')
    await until(() => shell.eval('document.querySelector("#panel .profile-photo")?.naturalWidth > 0'), 'foto en el panel de perfiles')
    await capture(shell, '03-perfiles')
    await shell.eval('document.querySelector("#panel [data-action=profile-photo-remove]").click()')
    await until(() => shell.eval('!document.querySelector(".toolbar-profile .profile-photo")'), 'foto quitada')
    await action(shell, 'panel', 'profile')

    await action(shell, 'route', 'downloads')
    await capture(shell, '04-descargas')
    await action(shell, 'route', 'settings')
    await capture(shell, '05-ajustes')
    await shell.eval('document.querySelector("[data-action=setup-open]").click()')
    await until(() => shell.eval('document.querySelector("#browser-setup").open'), 'asistente desde Configuración')
    assert.equal(await shell.eval('document.querySelector("#setup-form [name=engine]").value'), 'Google')
    console.log(platform + ': dos ventanas con las mismas barras, pestaña extraída sin perder datos y cookies aisladas.')
  } finally {
    for (const socket of sockets) socket.close()
    await Promise.all(children.map(child => new Promise(resolve => {
      if (child.exitCode != null || child.signalCode != null) return resolve()
      child.once('close', resolve)
      child.kill()
      setTimeout(resolve, 3000).unref()
    })))
    fixture.closeAllConnections()
    fixture.close()
    await fs.rm(profile, { recursive: true, force: true, maxRetries: 3 }).catch(() => {})
  }
}

main().catch(error => { console.error(error); process.exitCode = 1 })
