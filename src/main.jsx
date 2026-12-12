import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import PortalPage from './pages/PortalPage'
import './styles.css'
const Root = window.location.pathname.startsWith('/portal') ? PortalPage : App
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode><BrowserRouter><Root /></BrowserRouter></React.StrictMode>
)
