import { useStore } from '../../store/useStore';
import type { ToyType } from '../../store/useStore';
import { Card } from '../../components/ui/Card';
import { format } from 'date-fns';
import { Users, Clock, DollarSign } from 'lucide-react';
import { useEffect } from 'react';

const toyTypeLabels: Record<ToyType, string> = {
  'cama-elastica': 'Cama Elástica',
  'pula-pula-inflavel': 'Pula Pula Inflável',
};

export default function Reports() {
  const history = useStore((state) => state.history);
  const loadSessions = useStore((state) => state.loadSessions);

  useEffect(() => {
    loadSessions();
    const interval = setInterval(loadSessions, 10000);
    return () => clearInterval(interval);
  }, [loadSessions]);

  const totalAttendances = history.length;
  const totalRevenue = history.reduce((acc, curr) => acc + curr.totalPaid, 0);
  
  // Calculate average time in minutes
  const totalTime = history.reduce((acc, curr) => {
    return acc + (curr.endTime.getTime() - curr.startTime.getTime()) / 1000 / 60;
  }, 0);
  const avgTime = totalAttendances > 0 ? Math.round(totalTime / totalAttendances) : 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Relatórios</h1>
        <p className="text-slate-500 mt-1 dark:text-slate-400">Visão geral do dia</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Atendimentos</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">{totalAttendances}</p>
          </div>
        </Card>
        
        <Card className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Tempo Médio</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">{avgTime} min</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Receita Total</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">R$ {totalRevenue.toFixed(2)}</p>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="text-lg font-bold text-slate-900 mb-4 dark:text-slate-50">Histórico Recente</h2>
        {history.length === 0 ? (
          <p className="text-slate-500 text-center py-8 dark:text-slate-400">Nenhum atendimento finalizado ainda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">Criança</th>
                  <th className="py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">Responsável</th>
                  <th className="py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">Brinquedo</th>
                  <th className="py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">Início</th>
                  <th className="py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">Fim</th>
                  <th className="py-3 px-4 text-sm font-medium text-slate-500 dark:text-slate-400">Valor</th>
                </tr>
              </thead>
              <tbody>
                {history.slice().reverse().map((session) => (
                  <tr key={session.id} className="border-b border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60">
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-50">{session.childName}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{session.parentPhone}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{session.toyType ? toyTypeLabels[session.toyType] : '-'}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {format(session.startTime, 'HH:mm')}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {format(session.endTime, 'HH:mm')}
                    </td>
                    <td className="py-3 px-4 text-slate-900 font-medium dark:text-slate-50">
                      R$ {session.totalPaid.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
