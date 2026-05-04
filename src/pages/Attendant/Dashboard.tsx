import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { differenceInSeconds } from 'date-fns';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  MessageCircle,
  Plus,
  Tent,
  Timer,
  UserPlus,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { PixPaymentBox } from '../../components/PixPaymentBox';
import { formatPhone } from '../../lib/utils';
import { useStore } from '../../store/useStore';
import type { PaymentMethod, PaymentStatus, Session, ToyType } from '../../store/useStore';

const paymentMethodLabels: Record<PaymentMethod, string> = {
  pix: 'PIX',
  credit: 'Crédito',
  debit: 'Débito',
  cash: 'Espécie',
  boleto: 'Boleto',
};

const paymentStatusLabels: Record<PaymentStatus, string> = {
  paid: 'Pago',
  pending: 'Pendente',
};

const toyTypeLabels: Record<ToyType, string> = {
  'cama-elastica': 'Cama Elástica',
  'pula-pula-inflavel': 'Pula Pula Inflável',
};

function formatTime(seconds: number) {
  const isNegative = seconds < 0;
  const absSeconds = Math.abs(seconds);
  const m = Math.floor(absSeconds / 60);
  const s = absSeconds % 60;
  const timeString = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return isNegative ? `-${timeString}` : timeString;
}

function whatsappLink(phone: string, childName: string) {
  const digits = phone.replace(/\D/g, '');
  const number = digits.startsWith('55') ? digits : `55${digits}`;
  const message = encodeURIComponent(`Olá! Estamos entrando em contato sobre o tempo de brincadeira de ${childName}.`);
  return `https://wa.me/${number}?text=${message}`;
}

function getProgress(session: Session, timeLeft: number) {
  const totalSeconds = Math.max(1, differenceInSeconds(session.endTime, session.startTime));
  const elapsed = totalSeconds - Math.max(0, timeLeft);
  return Math.min(100, Math.max(0, Math.round((elapsed / totalSeconds) * 100)));
}

function SessionCard({ session, onDetails }: { session: Session; onDetails: (session: Session) => void }) {
  const { addTime, endSession, updatePayment } = useStore();
  const [timeLeft, setTimeLeft] = useState(differenceInSeconds(session.endTime, new Date()));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(differenceInSeconds(session.endTime, new Date()));
    }, 1000);
    return () => clearInterval(interval);
  }, [session.endTime]);

  const isWarning = timeLeft > 0 && timeLeft <= 300;
  const isDanger = timeLeft <= 0;
  const progress = getProgress(session, timeLeft);

  let timeColorClass = 'text-green-600 bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-900 dark:text-green-300';
  let progressClass = 'bg-green-500';
  let icon = <CheckCircle2 size={22} />;

  if (isDanger) {
    timeColorClass = 'text-red-600 bg-red-50 border-red-200 animate-pulse dark:bg-red-950 dark:border-red-900 dark:text-red-300';
    progressClass = 'bg-red-500';
    icon = <AlertCircle size={22} />;
  } else if (isWarning) {
    timeColorClass = 'text-yellow-600 bg-yellow-50 border-yellow-200 dark:bg-yellow-950 dark:border-yellow-900 dark:text-yellow-300';
    progressClass = 'bg-yellow-500';
    icon = <Timer size={22} />;
  }

  return (
    <Card className="flex h-full flex-col border-2 border-transparent transition-colors hover:border-slate-200 dark:hover:border-slate-700">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50">{session.childName}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">{session.parentPhone}</p>
          {session.toyType && (
            <div className="mt-2 flex w-fit items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-600 dark:bg-blue-950 dark:text-blue-200">
              <Tent size={12} />
              {toyTypeLabels[session.toyType]}
            </div>
          )}
        </div>
        <Badge variant={session.paymentStatus === 'paid' ? 'success' : 'warning'}>
          {paymentStatusLabels[session.paymentStatus]}
        </Badge>
      </div>

      <div className={`mb-4 flex items-center justify-center gap-2 rounded-xl border py-5 ${timeColorClass}`}>
        {icon}
        <span className="text-4xl font-bold tracking-tight">{formatTime(timeLeft)}</span>
      </div>

      <div className="mb-5 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div className={`h-full ${progressClass}`} style={{ width: `${progress}%` }} />
      </div>

      <div className="mb-5 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
          <p className="text-slate-500 dark:text-slate-400">Pagamento</p>
          <p className="font-semibold text-slate-900 dark:text-slate-50">
            {session.paymentMethod ? paymentMethodLabels[session.paymentMethod] : 'Não definido'}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
          <p className="text-slate-500 dark:text-slate-400">Valor</p>
          <p className="font-semibold text-slate-900 dark:text-slate-50">R$ {session.totalPaid.toFixed(2)}</p>
        </div>
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" onClick={() => addTime(session.id, 15, 15)} className="gap-2">
          <Plus size={16} /> 15 min
        </Button>
        <Button variant="outline" size="sm" onClick={() => onDetails(session)} className="gap-2">
          <Eye size={16} /> Detalhes
        </Button>
        <a href={whatsappLink(session.parentPhone, session.childName)} target="_blank" rel="noreferrer" className="col-span-1">
          <Button variant="secondary" size="sm" fullWidth className="gap-2">
            <MessageCircle size={16} /> WhatsApp
          </Button>
        </a>
        <Button variant="danger" size="sm" onClick={() => endSession(session.id)}>
          Finalizar
        </Button>
      </div>

      {session.paymentStatus === 'pending' && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-3 gap-2"
          onClick={() => updatePayment(session.id, 'paid', session.paymentMethod || 'pix')}
        >
          <CreditCard size={16} />
          Marcar como pago
        </Button>
      )}
    </Card>
  );
}

export default function Dashboard() {
  const sessions = useStore((state) => state.sessions);
  const addSession = useStore((state) => state.addSession);
  const loadSessions = useStore((state) => state.loadSessions);
  const updatePayment = useStore((state) => state.updatePayment);
  const error = useStore((state) => state.error);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | undefined>();
  const [childName, setChildName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [duration, setDuration] = useState(15);
  const [toyType, setToyType] = useState<ToyType>('cama-elastica');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('pending');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');

  useEffect(() => {
    loadSessions();
    const interval = setInterval(loadSessions, 5000);
    return () => clearInterval(interval);
  }, [loadSessions]);

  const stats = useMemo(() => {
    const paid = sessions.filter((session) => session.paymentStatus === 'paid').length;
    const pending = sessions.length - paid;
    const now = new Date();
    const expiring = sessions.filter((session) => {
      const seconds = differenceInSeconds(session.endTime, now);
      return seconds > 0 && seconds <= 300;
    }).length;
    const overdue = sessions.filter((session) => differenceInSeconds(session.endTime, now) <= 0).length;
    const activeRevenue = sessions
      .filter((session) => session.paymentStatus === 'paid')
      .reduce((acc, session) => acc + session.totalPaid, 0);
    return { paid, pending, expiring, overdue, activeRevenue };
  }, [sessions]);

  const nextContacts = useMemo(() => {
    return sessions
      .slice()
      .sort((first, second) => first.endTime.getTime() - second.endTime.getTime())
      .slice(0, 4);
  }, [sessions]);

  const handlePhoneChange = (event: ChangeEvent<HTMLInputElement>) => {
    setParentPhone(formatPhone(event.target.value));
  };

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault();
    if (!childName || parentPhone.length < 14) {
      alert('Por favor, preencha o nome e um celular válido no formato (**) *****-****');
      return;
    }

    const amount = (duration / 15) * 15;
    const session = await addSession(childName, parentPhone, duration, amount, paymentStatus, paymentMethod, toyType);
    if (!session) return;

    setIsModalOpen(false);
    setChildName('');
    setParentPhone('');
    setDuration(15);
    setToyType('cama-elastica');
    setPaymentStatus('pending');
    setPaymentMethod('pix');
  };

  const registrationAmount = (duration / 15) * 15;

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Dashboard</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Controle crianças, tempos, pagamentos e contatos.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} size="lg" className="gap-2">
          <UserPlus size={20} />
          Adicionar Criança
        </Button>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-5">
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Crianças no parque</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">{sessions.length}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Pagos</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">{stats.paid}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-50 text-yellow-600">
            <CreditCard size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Pendentes</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">{stats.pending}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
            <Timer size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">A vencer</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">{stats.expiring}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <AlertCircle size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Contato agora</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">{stats.overdue}</p>
          </div>
        </Card>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">Fila do atendente</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Cadastro, tempo, pagamento e contato em um unico painel.</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500 dark:text-slate-400">Recebido ativo</p>
              <p className="text-lg font-bold text-slate-900 dark:text-slate-50">R$ {stats.activeRevenue.toFixed(2)}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
              <p className="text-sm text-slate-500 dark:text-slate-400">Cadastrar crianca</p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-50">Nome, responsavel, brinquedo e pagamento</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
              <p className="text-sm text-slate-500 dark:text-slate-400">Acompanhar uso</p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-50">Timer, progresso e alertas de vencimento</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
              <p className="text-sm text-slate-500 dark:text-slate-400">Resolver atendimento</p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-50">Adicionar tempo, cobrar e chamar responsavel</p>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-slate-50">Proximos contatos</h2>
          {nextContacts.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">Sem criancas ativas agora.</p>
          ) : (
            <div className="space-y-3">
              {nextContacts.map((session) => (
                <div key={session.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900 dark:text-slate-50">{session.childName}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Fim previsto: {session.endTime.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <a href={whatsappLink(session.parentPhone, session.childName)} target="_blank" rel="noreferrer">
                    <Button variant="secondary" size="sm" className="gap-2">
                      <MessageCircle size={16} />
                      Chamar
                    </Button>
                  </a>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          {error}
        </div>
      )}

      {sessions.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-20 text-center dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 text-slate-400 dark:bg-slate-800">
            <Clock size={32} />
          </div>
          <h3 className="text-lg font-medium text-slate-900 dark:text-slate-50">Nenhuma criança no momento</h3>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Clique em "Adicionar Criança" para iniciar um tempo.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence>
            {sessions.map((session) => (
              <motion.div key={session.id} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} layout>
                <SessionCard session={session} onDetails={setSelectedSession} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 py-6 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="flex max-h-[calc(100vh-3rem)] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-xl dark:bg-slate-900">
              <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-6 dark:border-slate-800">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">Cadastro da Criança</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleAdd} className="space-y-4 overflow-y-auto p-6">
                <Input label="Nome da criança" placeholder="Ex: João Silva" value={childName} onChange={(event) => setChildName(event.target.value)} autoFocus required />
                <Input label="Telefone do responsável" placeholder="(00) 00000-0000" value={parentPhone} onChange={handlePhoneChange} maxLength={15} required />

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Brinquedo</label>
                  <select value={toyType} onChange={(event) => setToyType(event.target.value as ToyType)} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                    {Object.entries(toyTypeLabels).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Tempo inicial</label>
                  <div className="grid grid-cols-1 gap-2">
                    {[15].map((mins) => (
                      <button key={mins} type="button" onClick={() => setDuration(mins)} className={`rounded-xl border py-3 text-sm font-medium ${duration === mins ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'}`}>
                        {mins} min
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Status de pagamento</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['pending', 'paid'] as PaymentStatus[]).map((status) => (
                      <button key={status} type="button" onClick={() => setPaymentStatus(status)} className={`rounded-xl border py-3 text-sm font-medium ${paymentStatus === status ? 'border-green-600 bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-200' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'}`}>
                        {paymentStatusLabels[status]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Forma de pagamento</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(paymentMethodLabels).map(([key, label]) => (
                      <button key={key} type="button" onClick={() => setPaymentMethod(key as PaymentMethod)} className={`rounded-xl border px-2 py-3 text-xs font-medium ${paymentMethod === key ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'}`}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {paymentMethod === 'pix' && (
                  <PixPaymentBox amount={registrationAmount.toFixed(2)} compact />
                )}

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                  <Button type="submit">Iniciar Tempo</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedSession && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl dark:bg-slate-900">
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50">{selectedSession.childName}</h2>
                  <p className="text-slate-500 dark:text-slate-400">{selectedSession.parentPhone}</p>
                </div>
                <button onClick={() => setSelectedSession(undefined)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  <X size={24} />
                </button>
              </div>

              <div className="grid gap-3 text-sm">
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
                  <p className="text-slate-500 dark:text-slate-400">Brinquedo</p>
                  <p className="font-semibold text-slate-900 dark:text-slate-50">{selectedSession.toyType ? toyTypeLabels[selectedSession.toyType] : '-'}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
                  <p className="text-slate-500 dark:text-slate-400">Pagamento</p>
                  <p className="font-semibold text-slate-900 dark:text-slate-50">
                    {paymentStatusLabels[selectedSession.paymentStatus]} - {selectedSession.paymentMethod ? paymentMethodLabels[selectedSession.paymentMethod] : 'Não definido'}
                  </p>
                </div>
              </div>

              {selectedSession.paymentMethod === 'pix' && (
                <div className="mt-4">
                  <PixPaymentBox amount={selectedSession.totalPaid.toFixed(2)} compact />
                </div>
              )}

              <div className="mt-6 grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => useStore.getState().addTime(selectedSession.id, 15, 15)} className="gap-2">
                  <Plus size={18} />
                  Adicionar 15 min
                </Button>
                <Button variant="outline" onClick={() => updatePayment(selectedSession.id, selectedSession.paymentStatus === 'paid' ? 'pending' : 'paid', selectedSession.paymentMethod || 'pix')} className="gap-2">
                  <CreditCard size={18} />
                  Alterar pagamento
                </Button>
                <a href={whatsappLink(selectedSession.parentPhone, selectedSession.childName)} target="_blank" rel="noreferrer" className="col-span-2">
                  <Button variant="secondary" fullWidth className="gap-2">
                    <MessageCircle size={18} />
                    Entrar em contato via WhatsApp
                  </Button>
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
