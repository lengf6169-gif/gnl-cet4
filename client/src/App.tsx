import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import PlanView from './pages/PlanView';
import DailyDetail from './pages/DailyDetail';
import Timer from './pages/Timer';
import ResourceList from './pages/ResourceList';
import ResourceDetail from './pages/ResourceDetail';
import MockResults from './pages/MockResults';
import MockForm from './pages/MockForm';
import Vocabulary from './pages/Vocabulary';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/plan" element={<PlanView />} />
        <Route path="/plan/:day" element={<DailyDetail />} />
        <Route path="/checkin" element={<DailyDetail />} />
        <Route path="/timer" element={<Timer />} />
        <Route path="/timer/:taskId" element={<Timer />} />
        <Route path="/resources" element={<ResourceList />} />
        <Route path="/resources/:module" element={<ResourceList />} />
        <Route path="/resources/:module/:id" element={<ResourceDetail />} />
        <Route path="/mock" element={<MockResults />} />
        <Route path="/mock/new" element={<MockForm />} />
        <Route path="/vocabulary" element={<Vocabulary />} />
      </Route>
    </Routes>
  );
}
