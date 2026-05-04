import { Outlet, NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, BarChart3, LogOut, Tent, UserCog, UserRound } from 'lucide-react';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import { useAuth } from '../../store/useAuth';

export default function AttendantLayout() {
  const { user, logout } = useAuth();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 font-medium transition-colors ${
      isActive
        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200'
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50'
    }`;

  return (
    <div className="flex min-h-screen bg-slate-50 transition-colors dark:bg-slate-950">
      <aside className="flex w-64 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 p-6">
          <div className="rounded-xl bg-blue-600 p-2 text-white">
            <Tent size={24} />
          </div>
          <span className="text-xl font-bold text-slate-900 dark:text-slate-50">PlayPark</span>
        </div>

        <div className="mx-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-50">
            <UserRound size={18} />
            {user?.name}
          </div>
          <p className="mt-1 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {user?.role === 'admin' ? 'Administrador' : 'Atendente'}
          </p>
        </div>

        <nav className="flex-1 space-y-2 px-4 py-6">
          <NavLink to="/attendant" end className={navClass}>
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>

          <NavLink to="/attendant/reports" className={navClass}>
            <BarChart3 size={20} />
            Relatorios
          </NavLink>

          {user?.role === 'admin' && (
            <NavLink to="/attendant/users" className={navClass}>
              <UserCog size={20} />
              Usuarios
            </NavLink>
          )}
        </nav>

        <div className="space-y-3 p-4">
          <ThemeToggle />
          <Link
            to="/"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50"
          >
            <LogOut size={20} />
            Sair
          </Link>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="mx-auto max-w-7xl p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
