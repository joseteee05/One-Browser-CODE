'use strict'

const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('one', {
  action: (name, data) => ipcRenderer.invoke('one:action', name, data),
  onState: listener => ipcRenderer.on('one:state', (_event, state) => listener(state)),
  onFind: listener => ipcRenderer.on('one:find', (_event, result) => listener(result)),
  onFocus: listener => ipcRenderer.on('one:focus', (_event, id) => listener(id)),
  onContext: listener => ipcRenderer.on('one:context', (_event, model) => listener(model)),
  onAddressPopup: listener => ipcRenderer.on('one:address-popup', (_event, model) => listener(model)),
  onAddressClosed: listener => ipcRenderer.on('one:address-closed', () => listener()),
  pickAddressPopup: data => ipcRenderer.invoke('one:popup-pick', data),
})
