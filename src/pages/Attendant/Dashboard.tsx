import { useState, useEffect } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useStore } from '../../store/useStore';
import type { Session, ToyType } from '../../store/useStore';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { differenceInSeconds } from 'date-fns';
import { Plus, Clock, CheckCircle2, AlertCircle, Timer, UserPlus, X, Tent } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

import { formatPhone } from '../../lib/utils';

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

function SessionCard({ session }: { session: Session }) {
  const { addTime, endSession } = useStore();
  const [timeLeft, setTimeLeft] = useState(differenceInSeconds(session.endTime, new Date()));

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = differenceInSeconds(session.endTime, new Date());
      setTimeLeft(remaining);
    }, 1000);
    return () => clearInterval(interval);
  }, [session.endTime]);

  const isWarning = timeLeft > 0 && timeLeft <= 300; // 5 minutes
  const isDanger = timeLeft <= 0;

  let timeColorClass = 'text-green-600 bg-green-50 border-green-200';
  let icon = <CheckCircle2 className="text-green-600" size={20} />;
  
  if (isDanger) {
    timeColorClass = 'text-red-600 bg-red-50 border-red-200 animate-pulse';
    icon = <AlertCircle className="text-red-600" size={20} />;
  } else if (isWarning) {
    timeColorClass = 'text-yellow-600 bg-yellow-50 border-yellow-200';
    icon = <Timer className="text-yellow-600" size={20} />;
  }

  return (
    <Card className="flex flex-col h-full border-2 border-transparent hover:border-slate-200 transition-colors dark:hover:border-slate-700">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">{session.childName}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">{session.parentPhone}</p>
          {session.toyType && (
            <div className="flex items-center gap-1 mt-1 text-xs text-blue-600 bg-blue-50 w-fit px-2 py-0.5 rounded-full dark:bg-blue-950 dark:text-blue-200">
              <Tent size={12} />
              {toyTypeLabels[session.toyType]}
            </div>
          )}
        </div>
      </div>

      <div className={`flex items-center justify-center gap-2 py-4 rounded-xl border ${timeColorClass} mb-6`}>
        {icon}
        <span className="text-3xl font-mono font-bold tracking-tight">
          {formatTime(timeLeft)}
        </span>
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => addTime(session.id, 15, 15)}
          className="flex items-center gap-2"
        >
          <Plus size={16} /> 15 min
        </Button>
        <Button 
          variant="danger" 
          size="sm"
          onClick={() => endSession(session.id)}
        >
          Finalizar
        </Button>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const sessions = useStore((state) => state.sessions);
  const addSession = useStore((state) => state.addSession);
  const loadSessions = useStore((state) => state.loadSessions);
  const error = useStore((state) => state.error);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Modal State
  const [childName, setChildName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [duration, setDuration] = useState(15);
  const [toyType, setToyType] = useState<ToyType>('cama-elastica');

  const handlePhoneChange = (e: ChangeEvent<HTMLInputElement>) => {
    setParentPhone(formatPhone(e.target.value));
  };

  useEffect(() => {
    loadSessions();
    const interval = setInterval(loadSessions, 5000);
    return () => clearInterval(interval);
  }, [loadSessions]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!childName || parentPhone.length < 14) {
      alert("Por favor, preencha o nome e um celular válido no formato (**) *****-****");
      return;
    }
    const amount = (duration / 15) * 15; // R$15 per 15 min
    const session = await addSession(childName, parentPhone, duration, amount, 'paid', undefined, toyType);
    if (!session) return;
    setIsModalOpen(false);
    setChildName('');
    setParentPhone('');
    setDuration(15);
    setToyType('cama-elastica');
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Dashboard</h1>
          <p className="text-slate-500 mt-1 dark:text-slate-400">Gerencie o tempo das crianças no parque</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2">
          <UserPlus size={20} />
          Adicionar Criança
        </Button>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          {error}
        </div>
      )}

      {sessions.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 border-dashed dark:border-slate-800 dark:bg-slate-900">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400 dark:bg-slate-800">
            <Clock size={32} />
          </div>
          <h3 className="text-lg font-medium text-slate-900 dark:text-slate-50">Nenhuma criança no momento</h3>
          <p className="text-slate-500 mt-1 dark:text-slate-400">Clique em "Adicionar Criança" para iniciar um tempo.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {sessions.map((session) => (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                layout
              >
                <SessionCard session={session} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden dark:bg-slate-900"
            >
              <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">Nova Entrada</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleAdd} className="p-6 space-y-4">
                <Input 
                  label="Nome da Criança" 
                  placeholder="Ex: João Silva"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  autoFocus
                />
                <Input 
                  label="Celular do Responsável" 
                  placeholder="(00) 00000-0000"
                  value={parentPhone}
                  onChange={handlePhoneChange}
                  maxLength={15}
                  required
                />
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2 dark:text-slate-200">Tempo Inicial</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[15, 30, 60].map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setDuration(mins)}
                        className={`py-2 rounded-xl text-sm font-medium border ${
                          duration === mins 
                            ? 'bg-blue-50 border-blue-600 text-blue-700 dark:bg-blue-950 dark:text-blue-200' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-slate-500'
                        }`}
                      >
                        {mins} min
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2 dark:text-slate-200">Brinquedo</label>
                  <select
                    value={toyType}
                    onChange={(e) => setToyType(e.target.value as ToyType)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    {Object.entries(toyTypeLabels).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>

                <div className="pt-4 mt-6 border-t border-slate-100 flex justify-end gap-3 dark:border-slate-800">
                  <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit">
                    Iniciar Tempo
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
