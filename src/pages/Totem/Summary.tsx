import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Clock, Check, Tent } from 'lucide-react';
import type { ToyType } from '../../store/useStore';

export default function Summary() {
  const navigate = useNavigate();
  const [selectedTime, setSelectedTime] = useState(15);
  const [selectedToy, setSelectedToy] = useState<ToyType>('cama-elastica');
  
  const options = [
    { mins: 15, price: 15 },
    { mins: 30, price: 30 },
    { mins: 60, price: 60 },
  ];

  const toys: { id: ToyType; name: string }[] = [
    { id: 'cama-elastica', name: 'Cama Elástica' },
    { id: 'pula-pula-inflavel', name: 'Pula Pula Inflável' },
  ];

  const handleNext = () => {
    const selected = options.find(o => o.mins === selectedTime);
    if (selected) {
      sessionStorage.setItem('totem_duration', selected.mins.toString());
      sessionStorage.setItem('totem_price', selected.price.toString());
      sessionStorage.setItem('totem_toy', selectedToy);
      navigate('/totem/payment');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2 dark:text-slate-50">Escolha o tempo</h1>
          <p className="text-slate-500 dark:text-slate-400">Quanto tempo de diversão?</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {options.map((opt) => (
            <Card 
              key={opt.mins}
              onClick={() => setSelectedTime(opt.mins)}
              className={`cursor-pointer transition-all border-2 ${
                selectedTime === opt.mins 
                  ? 'border-teal-500 ring-4 ring-teal-500/20 bg-teal-50/50 dark:bg-teal-950/40' 
                  : 'border-slate-100 hover:border-teal-200 dark:border-slate-800 dark:hover:border-teal-700'
              }`}
            >
              <div className="text-center py-4 relative">
                {selectedTime === opt.mins && (
                  <div className="absolute top-0 right-0 bg-teal-500 text-white p-1 rounded-full -mt-2 -mr-2">
                    <Check size={16} />
                  </div>
                )}
                <div className="w-16 h-16 mx-auto bg-white rounded-full flex items-center justify-center shadow-sm mb-4 text-teal-600 dark:bg-slate-950">
                  <Clock size={32} />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-1 dark:text-slate-50">{opt.mins} min</h3>
                <p className="text-xl font-medium text-slate-600 dark:text-slate-300">R$ {opt.price},00</p>
              </div>
            </Card>
          ))}
        </div>

        <div className="text-center mb-8 mt-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-2 dark:text-slate-50">Escolha o brinquedo</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {toys.map((toy) => (
            <Card 
              key={toy.id}
              onClick={() => setSelectedToy(toy.id)}
              className={`cursor-pointer transition-all border-2 ${
                selectedToy === toy.id 
                  ? 'border-blue-500 ring-4 ring-blue-500/20 bg-blue-50/50 dark:bg-blue-950/40' 
                  : 'border-slate-100 hover:border-blue-200 dark:border-slate-800 dark:hover:border-blue-700'
              }`}
            >
              <div className="text-center py-4 relative">
                {selectedToy === toy.id && (
                  <div className="absolute top-0 right-0 bg-blue-500 text-white p-1 rounded-full -mt-2 -mr-2">
                    <Check size={16} />
                  </div>
                )}
                <div className="w-16 h-16 mx-auto bg-white rounded-full flex items-center justify-center shadow-sm mb-4 text-blue-600 dark:bg-slate-950">
                  <Tent size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-1 dark:text-slate-50">{toy.name}</h3>
              </div>
            </Card>
          ))}
        </div>

        <div className="flex justify-center">
          <Button 
            size="xl" 
            variant="secondary"
            className="w-full max-w-md"
            onClick={handleNext}
          >
            Ir para Pagamento
          </Button>
        </div>

        {/* Progress indicators */}
        <div className="flex justify-center gap-2 mt-12">
          <div className="w-2 h-2 rounded-full bg-teal-500"></div>
          <div className="w-2 h-2 rounded-full bg-teal-500"></div>
          <div className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700"></div>
        </div>
      </div>
    </div>
  );
}
