import { Outlet, Link, useLocation } from 'react-router-dom';
import { Tent, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeToggle } from '../../components/ui/ThemeToggle';

export default function TotemLayout() {
  const location = useLocation();
  const isStart = location.pathname === '/totem';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col transition-colors dark:bg-slate-950">
      {/* Header */}
      <header className="bg-white px-8 py-6 flex items-center justify-between shadow-sm relative z-10 dark:bg-slate-900 dark:shadow-none">
        {!isStart ? (
          <Link to="/totem" className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors font-medium dark:text-slate-300 dark:hover:text-slate-50">
            <ArrowLeft size={24} />
            Início
          </Link>
        ) : (
          <div className="w-24"></div> // Spacer
        )}
        
        <div className="flex items-center gap-3 absolute left-1/2 -translate-x-1/2">
          <div className="bg-teal-500 text-white p-2.5 rounded-2xl shadow-sm">
            <Tent size={32} />
          </div>
          <span className="text-3xl font-extrabold text-slate-900 tracking-tight dark:text-slate-50">PlayPark</span>
        </div>
        
        <div className="w-24 flex items-center justify-end gap-3">
          <ThemeToggle />
          <Link to="/" className="text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">Sair</Link>
        </div>
      </header>

      {/* Main Content with Animation */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
