import { Route, Routes } from 'react-router'
import { SiteLayout } from './components/site-layout'
import { AdminPage } from './pages/admin'
import { HomePage } from './pages/home'
import { NotFoundPage } from './pages/not-found'
import { TrackPage } from './pages/track'

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="track" element={<TrackPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="admin" element={<AdminPage />} />
    </Routes>
  )
}
