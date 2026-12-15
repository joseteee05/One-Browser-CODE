'use strict'

const { httpURL } = require('./browser-core')

function loginFields(data) {
  const site = typeof data?.site === 'string' && httpURL(data.site.trim())
  const user = typeof data?.user === 'string' ? data.user.trim() : ''
  const password = typeof data?.password === 'string' ? data.password : ''
  if (!site || site.protocol !== 'https:' || !user || user.length > 250 || !password || password.length > 2048) return null
  return { origin: site.origin, user, password }
}

function translatedPageURL(url, target) {
  const site = httpURL(url)
  if (!site || !['es', 'en', 'fr', 'pt', 'it', 'de'].includes(target)) return null
  site.hash = ''
  const params = new URLSearchParams({ sl: 'auto', tl: target, u: site.href })
  return 'https://translate.google.com/translate?' + params
}

function fillLogin(origin, user, password) {
  if (location.origin !== origin) return false
  const passwordFields = [...document.querySelectorAll('input[type="password"]:not([disabled]):not([readonly])')]
    .filter(field => field.getClientRects().length && field.autocomplete !== 'new-password')
  if (passwordFields.length !== 1) return false
  const passwordField = passwordFields[0]
  const root = passwordField.form || document
  const users = [...root.querySelectorAll('input:not([disabled]):not([readonly])')]
    .filter(field => ['text', 'email', 'tel'].includes(field.type) && field.getClientRects().length)
  const userField = users.find(field => field.autocomplete === 'username') ||
    users.filter(field => field.compareDocumentPosition(passwordField) & Node.DOCUMENT_POSITION_FOLLOWING).at(-1)
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
  for (const [field, value] of [[userField, user], [passwordField, password]]) {
    if (!field) continue
    setValue.call(field, value)
    field.dispatchEvent(new Event('input', { bubbles: true }))
    field.dispatchEvent(new Event('change', { bubbles: true }))
  }
  return true
}

module.exports = { loginFields, translatedPageURL, fillLogin }
