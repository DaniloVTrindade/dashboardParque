import { FormEvent, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Lock, LogIn, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { useAuth } from '../store/useAuth';

export default function Login() {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (user) return <Navigate to="/attendant" replace />;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const ok = login(username, password);
    if (!ok) {
      setError('Usuário ou senha inválidos.');
      return;
    }
    navigate('/attendant');
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 transition-colors dark:bg-slate-950">
      <div className="flex justify-end">
        <ThemeToggle />
      </div>

      <div className="mx-auto flex min-h-[calc(100vh-72px)] max-w-md flex-col justify-center">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Acesso Gerencial</h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">Entre para controlar crianças, tempos e pagamentos.</p>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Usuário"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="admin ou atendente"
              autoFocus
              required
            />
            <Input
              label="Senha"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Digite sua senha"
              required
            />

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
                {error}
              </div>
            )}

            <Button type="submit" size="lg" fullWidth className="gap-2">
              <LogIn size={20} />
              Entrar
            </Button>
          </form>

          <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">
            <div className="mb-2 flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
              <Lock size={16} />
              Acessos de teste
            </div>
            <p>Administrador: admin / admin123</p>
            <p>Atendente: atendente / atendente123</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
