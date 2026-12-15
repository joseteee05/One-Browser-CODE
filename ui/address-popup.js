'use strict'

const results = document.getElementById('results')
let revision = 0

window.one.onAddressPopup(model => {
  document.documentElement.dataset.theme = model.theme
  revision = model.revision
  results.replaceChildren(...model.rows.map((row, index) => {
    const item = document.createElement('button')
    item.type = 'button'
    item.setAttribute('role', 'option')
    item.setAttribute('aria-selected', String(index === model.selected))
    const title = document.createElement('strong')
    title.textContent = row.title
    const details = document.createElement('small')
    details.textContent = row.details
    item.append(title, details)
    item.addEventListener('pointerdown', event => {
      if (event.button !== 0) return
      event.preventDefault()
      void window.one.pickAddressPopup({ index, revision })
    })
    item.addEventListener('click', event => {
      if (event.detail === 0) void window.one.pickAddressPopup({ index, revision })
    })
    return item
  }))
})
