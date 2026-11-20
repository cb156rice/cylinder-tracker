import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { StoreProvider } from './store/context'
import { makeStore, watchForRejectedToken } from './store/connection'

// Live GitHub data if this browser has a saved token, otherwise the demo.
const store = makeStore()
watchForRejectedToken()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider store={store}>
      <App />
    </StoreProvider>
  </StrictMode>,
)
