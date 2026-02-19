import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Polyfill Buffer for browser (required by algosdk, @perawallet/connect)
import { Buffer } from 'buffer'
window.Buffer = window.Buffer || Buffer
globalThis.Buffer = globalThis.Buffer || Buffer

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
