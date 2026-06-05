import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux';
import { store } from './app/store'; 
import './index.css'
import App from './App.tsx'
import { ThemeInit } from '../.flowbite-react/init.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
    <ThemeInit />
    <App />
    </Provider>
  </StrictMode>,
)
