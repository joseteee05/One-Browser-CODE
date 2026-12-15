'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { test } = require('node:test')
const { localProfiles } = require('../browser-profiles')

test('a profile can be created, opened separately, edited and removed when closed', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'one-profiles-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))

  function application() {
    const paths = { userData: root }
    return {
      getPath: key => paths[key],
      setPath: (key, value) => { paths[key] = value }
    }
  }

  const personal = localProfiles(application(), ['--one-profile=default'])
  const work = personal.save({ name: 'Trabajo', color: 'teal' })
  assert.throws(() => personal.save({ name: 'trabajo', color: 'blue' }), /existe/)
  const workApp = application()
  const opened = localProfiles(workApp, ['--one-profile=' + work.id])
  assert.equal(opened.current, work.id)
  assert.equal(workApp.getPath('userData'), path.join(root, 'Profiles', work.id))
  assert.equal(workApp.getPath('sessionData'), workApp.getPath('userData'))
  assert.ok(opened.claim())
  personal.save({ id: work.id, name: 'Estudio', color: 'blue' })
  assert.equal(opened.name, 'Estudio')
  assert.throws(() => personal.remove(work.id), /Cierra todas/)
  opened.release()
  const archived = personal.remove(work.id)
  assert.ok(fs.existsSync(archived))
  assert.deepEqual(personal.items.map(profile => profile.id), ['default'])
  assert.throws(() => personal.remove('default'), /perfil principal/)
})
