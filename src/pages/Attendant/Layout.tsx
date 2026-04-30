import { Outlet, NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, BarChart3, LogOut, Tent } from 'lucide-react';
import { ThemeToggle } from '../../components/ui/ThemeToggle';

export default function AttendantLayout() {
  return (
    <div className="min-h-screen bg-slate-50 flex transition-colors dark:bg-slate-950">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col dark:border-slate-800 dark:bg-slate-900">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-blue-600 text-white p-2 rounded-xl">
            <Tent size={24} />
          </div>
          <span className="text-xl font-bold text-slate-900 dark:text-slate-50">PlayPark</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <NavLink
            to="/attendant"
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50'
              }`
            }
          >
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>
          <NavLink
            to="/attendant/reports"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50'
              }`
            }
          >
            <BarChart3 size={20} />
            Relatórios
          </NavLink>
        </nav>

        <div className="p-4 space-y-3">
          <ThemeToggle />
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors w-full dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50"
          >
            <LogOut size={20} />
            Sair
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
