import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Play } from 'lucide-react';

export default function Start() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gradient-to-b from-slate-50 to-teal-50/30 dark:from-slate-950 dark:to-teal-950/30">
      <div className="max-w-2xl text-center space-y-8">
        <div className="inline-block px-4 py-1.5 bg-teal-100 text-teal-800 rounded-full text-sm font-bold tracking-wide uppercase mb-4">
          Autoatendimento
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight dark:text-slate-50">
          Diversão garantida para os pequenos!
        </h1>
        <p className="text-xl md:text-2xl text-slate-600 font-medium dark:text-slate-300">
          Compre tempo para brincar de forma rápida e segura.
        </p>
        
        <div className="pt-12">
          <Button 
            size="xl" 
            variant="secondary"
            className="shadow-xl shadow-teal-500/20 hover:scale-105 transition-transform duration-300 w-full md:w-auto px-16 group"
            onClick={() => navigate('/totem/register')}
          >
            <span className="flex items-center gap-4">
              Iniciar Agora
              <Play className="group-hover:translate-x-1 transition-transform" fill="currentColor" />
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
