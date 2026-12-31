import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { TextbookPage } from './pages/TextbookPage'
import { MapPage } from './pages/MapPage'
import { PracticePage } from './pages/PracticePage'
import { ExamPage } from './pages/ExamPage'
import { LabsPage } from './pages/LabsPage'
import { ProgressPage } from './pages/ProgressPage'
import { SearchPage } from './pages/SearchPage'
import { FlashcardsPage } from './pages/FlashcardsPage'
import { AssistPage } from './pages/AssistPage'
import { ProfilePage } from './pages/ProfilePage'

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
        <Route path="/search" element={<SearchPage />} />
        <Route path="/flashcards" element={<FlashcardsPage />} />
        <Route path="/assist" element={<AssistPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Layout>
  )
}
