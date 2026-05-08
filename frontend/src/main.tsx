import React from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import router from './router'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import './index.css'

/**
 * Application Entry Point
 * 
 * The app uses React Router for navigation.
 * All routes are defined in src/router.tsx
 * 
 * Providers:
 * - TooltipProvider: Enables tooltips across the app
 * - Toaster: Enables toast notifications via sonner
 */

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HelmetProvider>
      <TooltipProvider>
        <RouterProvider router={router} />
        <Toaster />
      </TooltipProvider>
    </HelmetProvider>
  </React.StrictMode>,
)
