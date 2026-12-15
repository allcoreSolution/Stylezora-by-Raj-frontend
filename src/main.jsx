import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import PortalPage from './pages/PortalPage'
import './styles.css'

const path = window.location.pathname
const renderRoot = () => {
  if (path.startsWith('/admin')) return <PortalPage portalMode="admin" />
  if (path.startsWith('/vendor')) return <PortalPage portalMode="vendor" />
  if (path.startsWith('/delivery')) return <PortalPage portalMode="delivery" />
  if (path.startsWith('/portal')) return <PortalPage portalMode="all" />
  return <App />
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>{renderRoot()}</BrowserRouter>
  </React.StrictMode>
)
