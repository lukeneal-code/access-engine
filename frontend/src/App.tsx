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
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <nav className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="p-4 border-b border-gray-800">
          <h1 className="text-xl font-bold">Access Engine</h1>
          <p className="text-sm text-gray-400">IAM Management</p>
        </div>
        <ul className="flex-1 py-4">
          {navItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 hover:bg-gray-800 transition-colors ${
                    isActive ? 'bg-gray-800 border-l-4 border-blue-500' : ''
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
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
