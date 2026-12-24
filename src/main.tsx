import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'
import './styles/foundation.css'
import './styles/shell.css'
import { installCompatibleNavigation } from './motion/compatibleNavigation'

installCompatibleNavigation()

const root = document.getElementById('root')!
const initialHomePainted = !!root.querySelector('[data-home-first-paint]')

createRoot(root).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <App initialHomePainted={initialHomePainted} />
  </BrowserRouter>,
)
