import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Vote from './pages/Vote';
import Results from './pages/Results';
import Audit from './pages/Audit';
import CreatePoll from './pages/CreatePoll';
import { ROUTES } from './utils/constants';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path={ROUTES.HOME} element={<Home />} />
        <Route path={ROUTES.VOTE} element={<Vote />} />
        <Route path={ROUTES.RESULTS} element={<Results />} />
        <Route path={ROUTES.AUDIT} element={<Audit />} />
        <Route path={ROUTES.CREATE} element={<CreatePoll />} />
      </Routes>
    </BrowserRouter>
  );
}
