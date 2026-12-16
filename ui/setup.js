'use strict';

(() => {
  const dialog = document.getElementById('browser-setup')
  const form = document.getElementById('setup-form')
  const themes = document.getElementById('setup-themes')
  const status = document.getElementById('setup-status')
  const makeDefault = document.getElementById('setup-default')
  const fields = onePreferences.preferenceFields

  function showStatus(message) {
    status.textContent = message || ''
    status.hidden = !message
  }

  async function act(name, value) {
    const buttons = [...form.querySelectorAll('button')].filter(button => !button.disabled)
    for (const button of buttons) button.disabled = true
    showStatus('')
    try {
      const result = await window.one.action(name, value)
      if (dialog.open) showStatus(result?.error || result?.message)
    } catch {
      showStatus('No se pudo completar la operación. Inténtalo de nuevo.')
    } finally {
      for (const button of buttons) if (button !== makeDefault || !isDefault) button.disabled = false
    }
  }

  let isDefault = false
  window.oneSetup = {
    render(state) {
      if (!state.setup) {
        if (dialog.open) dialog.close()
        return
      }
      isDefault = state.defaultBrowser === true
      makeDefault.textContent = isDefault ? 'One Browser es tu navegador predeterminado' : 'Establecer como navegador predeterminado'
      makeDefault.disabled = isDefault
      if (dialog.open) return

      themes.replaceChildren(...fields.theme.choices.map(([value, name]) => {
        const label = document.createElement('label')
        const input = document.createElement('input')
        input.type = 'radio'
        input.name = 'theme'
        input.value = value
        input.checked = value === state.settings.theme
        const sample = document.createElement('span')
        sample.className = 'setup-theme-sample'
        sample.dataset.sample = value
        sample.ariaHidden = 'true'
        label.append(input, sample, name)
        return label
      }))

      for (const key of ['engine', 'startupMode']) {
        const options = fields[key].choices.filter(([value]) => value !== 'website' || state.settings.startupPage)
        form.elements[key].replaceChildren(...options.map(([value, name]) => new Option(name, value)))
        form.elements[key].value = state.settings[key]
      }
      for (const key of ['showShortcuts', 'shielding']) form.elements[key].checked = state.settings[key]
      showStatus('')
      dialog.showModal()
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault()
    const { theme, engine, startupMode, showShortcuts, shielding } = form.elements
    void act('setup-complete', { theme: theme.value, engine: engine.value, startupMode: startupMode.value,
      showShortcuts: showShortcuts.checked, shielding: shielding.checked })
  })
  document.getElementById('setup-skip').addEventListener('click', () => void act('setup-complete', null))
  makeDefault.addEventListener('click', () => void act('default-browser'))
  dialog.addEventListener('cancel', event => {
    event.preventDefault()
    void act('setup-complete', null)
  })
})()
