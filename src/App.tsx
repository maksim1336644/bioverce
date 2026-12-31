import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { TextbookPage } from './pages/TextbookPage'
import { MapPage } from './pages/MapPage'
import { PracticePage } from './pages/PracticePage'
import { ExamPage } from './pages/ExamPage'
import { LabsPage } from './pages/LabsPage'
import { ProgressPage } from './pages/ProgressPage'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/textbook" element={<TextbookPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/practice" element={<PracticePage />} />
        <Route path="/exam" element={<ExamPage />} />
        <Route path="/labs" element={<LabsPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Layout>
  )
}
