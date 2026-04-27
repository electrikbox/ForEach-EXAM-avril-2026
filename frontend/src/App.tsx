import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/Home';


function AppRoutes() {
  return (
    <Routes>
        {/* Public */}
        <Route path="/home" element={<HomePage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
