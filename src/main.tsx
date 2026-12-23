import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'
import './styles/foundation.css'
import './styles/shell.css'
import { installCompatibleNavigation } from './motion/compatibleNavigation'

installCompatibleNavigation()

createRoot(document.getElementById('root')!).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <App />
  </BrowserRouter>,
)
