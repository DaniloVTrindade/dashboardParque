import { useEffect, useMemo, useState } from 'react';
import { format, isAfter, isBefore, isSameDay, startOfDay, endOfDay } from 'date-fns';
import { CalendarDays, Clock, CreditCard, DollarSign, Tent, Users } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../store/useAuth';
import { useStore } from '../../store/useStore';
import type { PaymentMethod, PaymentStatus, Session, ToyType } from '../../store/useStore';

const toyTypeLabels: Record<ToyType, string> = {
  'cama-elastica': 'Cama Elastica',
  'pula-pula-inflavel': 'Pula Pula Inflavel',
};

const paymentMethodLabels: Record<PaymentMethod, string> = {
  pix: 'PIX',
  credit: 'Credito',
  debit: 'Debito',
  cash: 'Especie',
  boleto: 'Boleto',
};

const paymentStatusLabels: Record<PaymentStatus, string> = {
  paid: 'Pago',
  pending: 'Pendente',
};

function toInputDate(date: Date) {
  return format(date, 'yyyy-MM-dd');
}

function PaymentEditor({ session }: { session: Session }) {
  const updatePayment = useStore((state) => state.updatePayment);

  return (
    <div className="grid min-w-52 gap-2">
      <div className="flex items-center gap-2">
        <Badge variant={session.paymentStatus === 'paid' ? 'success' : 'warning'}>
          {paymentStatusLabels[session.paymentStatus]}
        </Badge>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {session.paymentMethod ? paymentMethodLabels[session.paymentMethod] : 'Sem metodo'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <select
          value={session.paymentStatus}
          onChange={(event) =>
            updatePayment(session.id, event.target.value as PaymentStatus, session.paymentMethod || 'pix')
          }
          className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          aria-label="Alterar status de pagamento"
        >
          {Object.entries(paymentStatusLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={session.paymentMethod || 'pix'}
          onChange={(event) =>
            updatePayment(session.id, session.paymentStatus, event.target.value as PaymentMethod)
          }
          className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          aria-label="Alterar forma de pagamento"
        >
          {Object.entries(paymentMethodLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default function Reports() {
  const user = useAuth((state) => state.user);
  const history = useStore((state) => state.history);
  const sessions = useStore((state) => state.sessions);
  const loadSessions = useStore((state) => state.loadSessions);
  const today = toInputDate(new Date());
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);

  useEffect(() => {
    loadSessions();
    const interval = setInterval(loadSessions, 10000);
    return () => clearInterval(interval);
  }, [loadSessions]);

  const filteredHistory = useMemo(() => {
    const start = startOfDay(new Date(`${startDate}T00:00:00`));
    const end = endOfDay(new Date(`${endDate}T00:00:00`));

    return history.filter((session) => {
      const date = session.startTime;
      return (isSameDay(date, start) || isAfter(date, start)) && (isSameDay(date, end) || isBefore(date, end));
    });
  }, [endDate, history, startDate]);

  const totalAttendances = filteredHistory.length;
  const totalRevenue = filteredHistory
    .filter((session) => session.paymentStatus === 'paid')
    .reduce((acc, curr) => acc + curr.totalPaid, 0);
  const pendingPayments = filteredHistory.filter((session) => session.paymentStatus === 'pending').length;
  const activePending = sessions.filter((session) => session.paymentStatus === 'pending').length;
  const totalTime = filteredHistory.reduce((acc, curr) => {
    return acc + (curr.endTime.getTime() - curr.startTime.getTime()) / 1000 / 60;
  }, 0);
  const avgTime = totalAttendances > 0 ? Math.round(totalTime / totalAttendances) : 0;

  const toyCounts = filteredHistory.reduce<Record<ToyType, number>>(
    (acc, session) => {
      if (session.toyType) acc[session.toyType] += 1;
      return acc;
    },
    { 'cama-elastica': 0, 'pula-pula-inflavel': 0 }
  );

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Relatorios</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">
            {user?.role === 'admin'
              ? 'Acompanhe pagamentos, periodos, usuarios e informacoes gerais do sistema.'
              : 'Acompanhe pagamentos, historico de atendimentos e uso por brinquedo.'}
          </p>
        </div>

        <div className="grid w-full grid-cols-1 gap-3 md:w-auto md:grid-cols-2">
          <Input label="Data inicial" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
          <Input label="Data final" type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
        </div>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-5">
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Atendimentos</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">{totalAttendances}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Tempo Medio</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">{avgTime} min</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Recebido</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">R$ {totalRevenue.toFixed(2)}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-50 text-yellow-600">
            <CalendarDays size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Pendentes</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">{pendingPayments}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <CreditCard size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Ativos pendentes</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">{activePending}</p>
          </div>
        </Card>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {Object.entries(toyCounts).map(([toy, count]) => (
          <Card key={toy} className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-200">
                <Tent size={24} />
              </div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-slate-50">{toyTypeLabels[toy as ToyType]}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Quantidade de criancas</p>
              </div>
            </div>
            <span className="text-3xl font-bold text-slate-900 dark:text-slate-50">{count}</span>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-slate-50">Historico do Periodo</h2>
        {filteredHistory.length === 0 ? (
          <p className="py-8 text-center text-slate-500 dark:text-slate-400">Nenhum atendimento encontrado para o periodo.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400">Data</th>
                  <th className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400">Crianca</th>
                  <th className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400">Responsavel</th>
                  <th className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400">Brinquedo</th>
                  <th className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400">Inicio</th>
                  <th className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400">Fim</th>
                  <th className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400">Pagamento</th>
                  <th className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400">Valor</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.slice().reverse().map((session) => (
                  <tr key={session.id} className="border-b border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60">
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{format(session.startTime, 'dd/MM/yyyy')}</td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-50">{session.childName}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{session.parentPhone}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{session.toyType ? toyTypeLabels[session.toyType] : '-'}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{format(session.startTime, 'HH:mm')}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{format(session.endTime, 'HH:mm')}</td>
                    <td className="px-4 py-3">
                      <PaymentEditor session={session} />
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-50">R$ {session.totalPaid.toFixed(2)}</td>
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
