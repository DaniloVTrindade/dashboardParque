import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { PartyPopper } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Success() {
  const navigate = useNavigate();
  const childName = sessionStorage.getItem('totem_childName') || 'Criança';
  const duration = sessionStorage.getItem('totem_duration') || '15';

  useEffect(() => {
    // Auto return to start after 10 seconds
    const timer = setTimeout(() => {
      sessionStorage.clear();
      navigate('/totem');
    }, 10000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-teal-500">
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.5 }}
        className="max-w-md w-full bg-white rounded-3xl p-10 text-center shadow-2xl dark:bg-slate-900"
      >
        <div className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-8">
          <PartyPopper size={48} />
        </div>
        
        <h1 className="text-3xl font-bold text-slate-900 mb-4 dark:text-slate-50">Tudo pronto!</h1>
        
        <div className="text-lg text-slate-600 mb-8 space-y-2 dark:text-slate-300">
          <p><strong>{childName}</strong> já pode entrar no parque.</p>
          <p>O tempo de <strong>{duration} minutos</strong> começou a contar.</p>
          <p className="text-sm mt-4 text-slate-400 dark:text-slate-500">
            Mostre esta tela para o atendente.
          </p>
        </div>

        <Button 
          size="lg" 
          variant="secondary"
          fullWidth
          onClick={() => {
            sessionStorage.clear();
            navigate('/totem');
          }}
        >
          Finalizar
        </Button>
      </motion.div>
    </div>
  );
}
