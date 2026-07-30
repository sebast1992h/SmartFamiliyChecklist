import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Home from './pages/Home';
import Persons from './pages/Persons';
import Settings from './pages/Settings';
import VacationCategories from './pages/VacationCategories';
import VacationCategoryAssignments from './pages/VacationCategoryAssignments';
import MasterList from './pages/MasterList';
import NewChecklist from './pages/NewChecklist';
import Checklists from './pages/Checklists';
import AppShell from './components/AppShell';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={
          <AppShell>
            <Home />
          </AppShell>
        } />
        <Route path="/persons" element={
          <AppShell>
            <Persons />
          </AppShell>
        } />
        <Route path="/settings" element={
          <AppShell>
            <Settings />
          </AppShell>
        } />
        <Route path="/vacation-categories" element={
          <AppShell>
            <VacationCategories />
          </AppShell>
        } />
        <Route path="/vacation-categories/:id/items" element={
          <AppShell>
            <VacationCategoryAssignments />
          </AppShell>
        } />
        <Route path="/master-list" element={
          <AppShell>
            <MasterList />
          </AppShell>
        } />
        <Route path="/checklists/new" element={
          <AppShell>
            <NewChecklist />
          </AppShell>
        } />
        <Route path="/checklists" element={
          <AppShell>
            <Checklists />
          </AppShell>
        } />
        {/* Weitere Seiten können hier ergänzt werden */}
      </Routes>
    </Router>
  );
}

export default App;
