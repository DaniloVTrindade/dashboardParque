import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Tablet, MonitorSmartphone } from 'lucide-react';
import { useAuth } from './store/useAuth';

import AttendantLayout from './pages/Attendant/Layout';
import Dashboard from './pages/Attendant/Dashboard';
import Reports from './pages/Attendant/Reports';
import Users from './pages/Attendant/Users';
import Login from './pages/Login';

import TotemLayout from './pages/Totem/Layout';
import Start from './pages/Totem/Start';
import Register from './pages/Totem/Register';
import Summary from './pages/Totem/Summary';
import Payment from './pages/Totem/Payments';
import Success from './pages/Totem/Success';
import { ThemeToggle } from './components/ui/ThemeToggle';

function Home() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 transition-colors dark:bg-slate-950">
      <div className="absolute right-6 top-6">
        <ThemeToggle />
      </div>
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-slate-900 mb-4 dark:text-slate-50">Playground Manager</h1>
        <p className="text-slate-600 text-lg dark:text-slate-300">Selecione a interface para testar o protótipo</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl w-full">
        <Link 
          to="/login"
          className="group bg-white rounded-3xl p-8 shadow-sm border border-slate-100 hover:shadow-md hover:border-blue-200 transition-all flex flex-col items-center text-center dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700"
        >
          <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Tablet size={40} />
          </div>
          <h2 className="text-2xl font-semibold text-slate-900 mb-2 dark:text-slate-50">Interface Gerencial</h2>
          <p className="text-slate-500 dark:text-slate-400">Dashboard para tablet. Controle de tempo e gestão de crianças.</p>
        </Link>

        <Link 
          to="/totem"
          className="group bg-white rounded-3xl p-8 shadow-sm border border-slate-100 hover:shadow-md hover:border-teal-200 transition-all flex flex-col items-center text-center dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-700"
        >
          <div className="w-20 h-20 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <MonitorSmartphone size={40} />
          </div>
          <h2 className="text-2xl font-semibold text-slate-900 mb-2 dark:text-slate-50">Auto Atendimento</h2>
          <p className="text-slate-500 dark:text-slate-400">Fluxo passo a passo para pais. Cadastro, pagamento e início.</p>
        </Link>
      </div>
    </div>
  );
}

function App() {
  const user = useAuth((state) => state.user);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        
        {/* Attendant Routes */}
        <Route path="/attendant" element={user ? <AttendantLayout /> : <Navigate to="/login" replace />}>
          <Route index element={<Dashboard />} />
          <Route path="reports" element={<Reports />} />
          <Route path="users" element={user?.role === 'admin' ? <Users /> : <Navigate to="/attendant" replace />} />
        </Route>

        {/* Totem Routes */}
        <Route path="/totem" element={<TotemLayout />}>
          <Route index element={<Start />} />
          <Route path="register" element={<Register />} />
          <Route path="summary" element={<Summary />} />
          <Route path="payment" element={<Payment />} />
          <Route path="success" element={<Success />} />
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
