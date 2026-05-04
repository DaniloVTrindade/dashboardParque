import { ShieldCheck, UserCog, UserRound } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';

const users = [
  {
    name: 'Administrador',
    username: 'admin',
    role: 'Administrador',
    permissions: 'Acessa dashboard, relatórios e usuários.',
  },
  {
    name: 'Atendente',
    username: 'atendente',
    role: 'Atendente',
    permissions: 'Cadastra crianças, acompanha tempos e entra em contato com responsáveis.',
  },
];

export default function Users() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Usuários</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">Perfis de acesso usados pela equipe do parque.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {users.map((user) => (
          <Card key={user.username} className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-200">
              {user.role === 'Administrador' ? <ShieldCheck size={24} /> : <UserRound size={24} />}
            </div>
            <div className="flex-1">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">{user.name}</h2>
                <Badge variant="info">{user.role}</Badge>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Usuário: {user.username}</p>
              <p className="mt-3 text-slate-600 dark:text-slate-300">{user.permissions}</p>
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-8 flex items-start gap-4 border-blue-100 bg-blue-50/60 dark:border-blue-900 dark:bg-blue-950/40">
        <UserCog className="mt-1 text-blue-600 dark:text-blue-200" size={24} />
        <div>
          <h2 className="font-bold text-slate-900 dark:text-slate-50">Próximo passo para produção</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Em produção, esses usuários devem vir de um banco de dados com senhas criptografadas e tela para criar, editar e bloquear acessos.
          </p>
        </div>
      </Card>
    </div>
  );
}
