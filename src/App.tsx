import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import DiagnosticTest from './pages/DiagnosticTest';
import QuestLog from './pages/QuestLog';
import ReflectiveJournal from './pages/ReflectiveJournal';
import Achievements from './pages/Achievements';
import GisQuiz from './pages/GisQuiz';
import PomodoroTimer from './pages/PomodoroTimer';
import CoopMode from './pages/CoopMode';
import DuoChallenges from './pages/DuoChallenges';
import CourseModule from './pages/CourseModule';
import AboutProject from './pages/AboutProject';

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="diagnostic" element={<DiagnosticTest />} />
          <Route path="quests" element={<QuestLog />} />
          <Route path="journal" element={<ReflectiveJournal />} />
          <Route path="achievements" element={<Achievements />} />
          <Route path="quiz" element={<GisQuiz />} />
          <Route path="pomodoro" element={<PomodoroTimer />} />
          <Route path="coop" element={<CoopMode />} />
          <Route path="duo" element={<DuoChallenges />} />
          <Route path="course" element={<CourseModule />} />
          <Route path="about" element={<AboutProject />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;


