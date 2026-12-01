import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' : l'app fonctionne quel que soit l'hébergement (racine ou sous-dossier).
export default defineConfig({
  base: './',
  plugins: [react()],
})
