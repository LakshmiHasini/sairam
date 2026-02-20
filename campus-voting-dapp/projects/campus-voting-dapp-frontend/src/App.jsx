import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Vote from './pages/Vote';
import Results from './pages/Results';
import Audit from './pages/Audit';
import CreatePoll from './pages/CreatePoll';
import Dashboard from './pages/Dashboard';
import { ROUTES } from './utils/constants';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path={ROUTES.HOME} element={<Home />} />
        <Route path={`${ROUTES.VOTE}/:pollId?`} element={<Vote />} />
        <Route path={`${ROUTES.RESULTS}/:pollId?`} element={<Results />} />
        <Route path={`${ROUTES.AUDIT}/:pollId?`} element={<Audit />} />
        <Route path={ROUTES.CREATE} element={<CreatePoll />} />
        <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}
