import { Routes, Route, NavLink } from 'react-router-dom';
import {
  ShieldCheckIcon,
  KeyIcon,
  UsersIcon,
  MapPinIcon,
  ClipboardDocumentListIcon,
  TableCellsIcon,
} from '@heroicons/react/24/outline';
import RolesPage from './pages/RolesPage';
import PermissionsPage from './pages/PermissionsPage';
import UsersPage from './pages/UsersPage';
import LocationsPage from './pages/LocationsPage';
import AuditPage from './pages/AuditPage';
import RoleDetailPage from './pages/RoleDetailPage';
import MatrixPage from './pages/MatrixPage';

const navItems = [
  { to: '/roles', label: 'Roles', icon: ShieldCheckIcon },
  { to: '/permissions', label: 'Permissions', icon: KeyIcon },
  { to: '/matrix', label: 'Matrix', icon: TableCellsIcon },
  { to: '/users', label: 'Users', icon: UsersIcon },
  { to: '/locations', label: 'Locations', icon: MapPinIcon },
  { to: '/audit', label: 'Audit Log', icon: ClipboardDocumentListIcon },
];

function App() {
  return (
    <div className="min-h-screen flex bg-neu-bg">
      {/* Sidebar */}
      <nav className="w-72 bg-neu-bg flex flex-col shadow-neu-flat">
        {/* Logo */}
        <div className="p-6">
          <div className="rounded-neu p-5 bg-neu-bg shadow-neu-flat">
            <h1 className="text-2xl font-extrabold bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
              Access Engine
            </h1>
            <p className="text-sm text-gray-500 mt-1">IAM Management Console</p>
          </div>
        </div>

        {/* Navigation */}
        <ul className="flex-1 px-4 py-2 space-y-3">
          {navItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `
                    flex items-center gap-4 px-5 py-4 rounded-neu
                    transition-all duration-200 font-semibold
                    ${isActive
                      ? 'bg-gradient-to-br from-indigo-400 to-indigo-600 text-white shadow-[4px_4px_10px_#b8bec7,-4px_-4px_10px_#ffffff] [text-shadow:_0_1px_2px_rgba(0,0,0,0.2)]'
                      : 'bg-neu-bg text-gray-700 shadow-neu-flat hover:shadow-[8px_8px_16px_#b8bec7,-8px_-8px_16px_#ffffff] hover:translate-x-1'
                    }
                  `
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`
                      w-10 h-10 rounded-neu-sm flex items-center justify-center
                      ${isActive
                        ? 'bg-white/20 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.3)]'
                        : 'bg-neu-bg-dark text-gray-600 shadow-neu-sm-pressed'
                      }
                    `}>
                      <Icon className="w-5 h-5" />
                    </span>
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Footer */}
        <div className="p-6">
          <div className="rounded-neu-sm bg-neu-bg p-4 shadow-neu-pressed">
            <p className="text-xs text-gray-500 text-center">
              Built for IAM Architects
            </p>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="flex-1 overflow-auto p-8">
        <Routes>
          <Route path="/" element={<RolesPage />} />
          <Route path="/roles" element={<RolesPage />} />
          <Route path="/roles/:id" element={<RoleDetailPage />} />
          <Route path="/permissions" element={<PermissionsPage />} />
          <Route path="/matrix" element={<MatrixPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/locations" element={<LocationsPage />} />
          <Route path="/audit" element={<AuditPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
