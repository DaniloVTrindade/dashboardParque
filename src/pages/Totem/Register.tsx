import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { formatPhone } from '../../lib/utils';

export default function Register() {
  const navigate = useNavigate();
  const [childName, setChildName] = useState('');
  const [parentPhone, setParentPhone] = useState('');

  const handlePhoneChange = (e: ChangeEvent<HTMLInputElement>) => {
    setParentPhone(formatPhone(e.target.value));
  };

  const handleNext = (e: FormEvent) => {
    e.preventDefault();
    if (childName && parentPhone.length >= 14) {
      // Store temporarily in session storage for the totem flow
      sessionStorage.setItem('totem_childName', childName);
      sessionStorage.setItem('totem_parentPhone', parentPhone);
      navigate('/totem/summary');
    } else {
      alert("Por favor, preencha o nome e um celular válido no formato (**) *****-****");
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2 dark:text-slate-50">Quem vai brincar?</h1>
          <p className="text-slate-500 dark:text-slate-400">Preencha os dados para iniciar</p>
        </div>

        <Card className="p-8 shadow-lg shadow-slate-200/50 dark:shadow-none">
          <form onSubmit={handleNext} className="space-y-6">
            <Input
              label="Nome da Criança"
              placeholder="Digite o nome completo"
              value={childName}
              onChange={(e) => setChildName(e.target.value)}
              className="text-lg py-4"
              autoFocus
              required
            />
            
            <Input
              label="Seu Celular (WhatsApp)"
              placeholder="(00) 00000-0000"
              value={parentPhone}
              onChange={handlePhoneChange}
              className="text-lg py-4"
              type="tel"
              maxLength={15}
              required
            />

            <div className="pt-4">
              <Button 
                type="submit" 
                size="lg" 
                variant="secondary"
                fullWidth
                disabled={!childName || parentPhone.length < 14}
              >
                Continuar
              </Button>
            </div>
          </form>
        </Card>
        
        {/* Progress indicators */}
        <div className="flex justify-center gap-2 mt-8">
          <div className="w-2 h-2 rounded-full bg-teal-500"></div>
          <div className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700"></div>
          <div className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700"></div>
        </div>
      </div>
    </div>
  );
}
