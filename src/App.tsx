import { Route, Routes } from 'react-router-dom'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/sonner'
import { AppShell } from '@/components/layout/app-shell'
import { DataroomsPage } from '@/pages/datarooms-page'
import { ExplorerPage } from '@/pages/explorer-page'

function App() {
  return (
    <TooltipProvider delayDuration={300}>
      <AppShell>
        <Routes>
          <Route path="/" element={<DataroomsPage />} />
          <Route path="/datarooms/:dataroomId" element={<ExplorerPage />} />
        </Routes>
      </AppShell>
      <Toaster theme="dark" />
    </TooltipProvider>
  )
}

export default App
