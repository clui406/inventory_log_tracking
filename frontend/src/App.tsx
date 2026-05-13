import { Routes, Route, NavLink } from 'react-router-dom';
import SettingsPage from './pages/SettingsPage';
import PrintFormPage from './pages/PrintFormPage';
import EntryPage from './pages/EntryPage';

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-slate-800 text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-3 flex gap-6">
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? 'font-semibold underline' : 'hover:underline'
            }
          >
            Settings
          </NavLink>
          <NavLink
            to="/print"
            className={({ isActive }) =>
              isActive ? 'font-semibold underline' : 'hover:underline'
            }
          >
            Print Form
          </NavLink>
          <NavLink
            to="/entry"
            className={({ isActive }) =>
              isActive ? 'font-semibold underline' : 'hover:underline'
            }
          >
            Product Entry
          </NavLink>
        </div>
      </nav>
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<SettingsPage />} />
          <Route path="/print" element={<PrintFormPage />} />
          <Route path="/entry" element={<EntryPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
