import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './index.css'

class AppBoundary extends React.Component<React.PropsWithChildren> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return <main className="p-8" role="alert">
      <h1 className="text-xl font-bold">Не удалось открыть раздел BIOVERSE</h1>
      <button className="mt-4 rounded-lg bg-aqua p-3 text-ink-950" onClick={() => {
        location.hash = '/'
        location.reload()
      }}>Вернуться на главную</button>
    </main>
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <AppBoundary><App /></AppBoundary>
    </HashRouter>
  </React.StrictMode>,
)

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {
      /* offline-режим не обязателен для базовой работы */
    })
  })
}
