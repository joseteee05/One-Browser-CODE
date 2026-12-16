'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { randomUUID } = require('node:crypto')

const profileId = /^(?:default|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/
const defaults = { current: 'default', items: [{ id: 'default', name: 'Personal', color: 'violet' }] }
const colors = new Set(['violet', 'blue', 'teal', 'amber', 'rose'])

function readJSON(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) }
  catch (error) {
    if (error.code === 'ENOENT') return fallback
    throw error
  }
}

function alive(pid) {
  if (!Number.isSafeInteger(pid) || pid <= 0) return false
  try { process.kill(pid, 0); return true }
  catch (error) { return error.code !== 'ESRCH' }
}

function atomicWrite(file, value) {
  const temp = file + '.' + randomUUID()
  try {
    fs.writeFileSync(temp, Buffer.isBuffer(value) ? value : JSON.stringify(value), { mode: 0o600 })
    fs.renameSync(temp, file)
  } finally { fs.rmSync(temp, { force: true }) }
}

function localProfiles(app, args = process.argv) {
  const root = app.getPath('userData')
  const file = path.join(root, 'local-profiles.json')
  const lock = path.join(root, '.profile-catalog.lock')
  const runtime = id => path.join(root, '.profile-running-' + id)
  const directory = id => id === 'default' ? root : path.join(root, 'Profiles', id)
  const photoFile = id => path.join(directory(id), 'avatar.jpg')
  function read() {
    const saved = readJSON(file, defaults)
    const seen = new Set()
    const items = (Array.isArray(saved.items) ? saved.items : []).filter(item => {
      if (!profileId.test(item?.id) || typeof item.name !== 'string' || !item.name.trim() ||
          item.name.length > 49 || seen.has(item.id)) return false
      seen.add(item.id)
      return true
    }).slice(0, 12).map(({ id, name, color }) => ({ id, name, color: colors.has(color) ? color : 'violet' }))
    if (!items.some(item => item.id === 'default')) items.unshift(defaults.items[0])
    return { current: items.some(item => item.id === saved.current) ? saved.current : 'default', items }
  }

  function transaction(operation) {
    fs.mkdirSync(root, { recursive: true, mode: 0o700 })
    let fd
    try { fd = fs.openSync(lock, 'wx', 0o600) }
    catch (error) {
      if (error.code !== 'EEXIST') throw error
      const pid = Number(fs.readFileSync(lock, 'utf8'))
      if (!pid || alive(pid)) throw Error('Los perfiles están ocupados. Inténtalo otra vez.')
      try { fs.unlinkSync(lock) }
      catch (removeError) { if (removeError.code !== 'ENOENT') throw removeError }
      fd = fs.openSync(lock, 'wx', 0o600)
    }
    try {
      fs.writeFileSync(fd, String(process.pid))
      return operation(read())
    } finally {
      fs.closeSync(fd)
      fs.unlinkSync(lock)
    }
  }

  const initial = read()
  const requested = args.find(arg => arg.startsWith('--one-profile='))?.slice(14)
  const valid = !requested || initial.items.some(item => item.id === requested)
  const current = requested && valid ? requested : initial.current
  const destination = directory(current)
  fs.mkdirSync(destination, { recursive: true, mode: 0o700 })
  if (current !== 'default') app.setPath('userData', destination)
  app.setPath('sessionData', destination)

  return {
    root, current, valid,
    get items() {
      return read().items.map(item => {
        const photo = fs.statSync(photoFile(item.id), { throwIfNoEntry: false })
        return photo?.isFile() ? { ...item, photo: photo.mtimeMs + '-' + photo.size } : item
      })
    },
    get name() { return read().items.find(item => item.id === current)?.name || 'Personal' },
    photo(id) {
      if (!profileId.test(id)) return null
      try { return fs.readFileSync(photoFile(id)) }
      catch (error) { if (error.code === 'ENOENT') return null; throw error }
    },
    setPhoto(id, image) {
      return transaction(registry => {
        if (!registry.items.some(item => item.id === id)) throw Error('El perfil ya no existe.')
        if (!image) fs.rmSync(photoFile(id), { force: true })
        else {
          fs.mkdirSync(directory(id), { recursive: true, mode: 0o700 })
          atomicWrite(photoFile(id), image)
        }
      })
    },
    claim() {
      return transaction(registry => {
        if (!registry.items.some(item => item.id === current)) return false
        atomicWrite(runtime(current), { pid: process.pid })
        return true
      })
    },
    release() {
      if (readJSON(runtime(current), {})?.pid === process.pid) fs.rmSync(runtime(current), { force: true })
    },
    save({ id, name, color }) {
      return transaction(registry => {
        const label = typeof name === 'string' ? name.trim() : ''
        if (!label || label.length > 48 || !colors.has(color)) throw Error('Indica un nombre y un color para el perfil.')
        if (registry.items.some(item => item.id !== id && item.name.toLowerCase() === label.toLowerCase())) {
          throw Error('Ese nombre de perfil ya existe.')
        }
        if (id && !registry.items.some(item => item.id === id)) throw Error('El perfil ya no existe.')
        if (!id && registry.items.length >= 12) throw Error('Puedes tener hasta 12 perfiles locales.')
        const entry = { id: id || randomUUID(), name: label, color }
        const items = id ? registry.items.map(item => item.id === id ? entry : item) : [...registry.items, entry]
        atomicWrite(file, { ...registry, items })
        return entry
      })
    },
    select(id) {
      return transaction(registry => {
        if (!registry.items.some(item => item.id === id)) throw Error('El perfil ya no existe.')
        atomicWrite(file, { ...registry, current: id })
      })
    },
    remove(id) {
      return transaction(registry => {
        if (id === 'default') throw Error('El perfil principal conserva los datos de las versiones anteriores.')
        if (id === current || !profileId.test(id)) throw Error('Abre otro perfil para poder borrarlo.')
        if (!registry.items.some(item => item.id === id)) throw Error('El perfil ya no existe.')
        if (alive(readJSON(runtime(id), {})?.pid)) throw Error('Cierra todas las ventanas de ese perfil antes de borrarlo.')
        const original = directory(id)
        const removed = path.join(root, 'Profiles', '.removed-' + randomUUID())
        const populated = fs.existsSync(original)
        if (populated) fs.renameSync(original, removed)
        try {
          atomicWrite(file, { current: registry.current === id ? 'default' : registry.current,
            items: registry.items.filter(item => item.id !== id) })
        } catch (error) {
          if (populated) fs.renameSync(removed, original)
          throw error
        }
        return populated ? removed : null
      })
    }
  }
}

module.exports = { localProfiles }
