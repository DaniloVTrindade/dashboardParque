import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useStore } from '../../store/useStore';
import type { ToyType, PaymentMethod } from '../../store/useStore';
import { QrCode, CheckCircle2, Loader2, Copy, CreditCard, Wallet, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Payment() {
  const navigate = useNavigate();
  const addSession = useStore(state => state.addSession);
  const [method, setMethod] = useState<PaymentMethod>('pix');
  const [status, setStatus] = useState<'waiting' | 'processing' | 'success'>('waiting');
  const [copied, setCopied] = useState(false);

  const price = sessionStorage.getItem('totem_price') || '15';
  const duration = sessionStorage.getItem('totem_duration') || '15';
  const toy = (sessionStorage.getItem('totem_toy') as ToyType) || 'cama-elastica';

  const pixKey = "00020126580014br.gov.bcb.pix0136123e4567-e89b-12d3-a456-426614174000520400005303986540515.005802BR5913PlayPark LTDA6009Sao Paulo62070503***63041234";

  const handleCopyPix = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(pixKey);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = pixKey;
      textArea.setAttribute('readonly', '');
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }

    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Simulate payment flow
  useEffect(() => {
    if (status === 'waiting') {
      // We don't auto-process anymore, we wait for the user to click "Simular Pagamento"
    } else if (status === 'processing') {
      const timer = setTimeout(async () => {
        setStatus('success');
        
        // Create session
        const childName = sessionStorage.getItem('totem_childName') || 'Criança';
        const parentPhone = sessionStorage.getItem('totem_parentPhone') || '000000000';
        
        const session = await addSession(
          childName, 
          parentPhone, 
          parseInt(duration, 10), 
          parseInt(price, 10), 
          'paid',
          method,
          toy
        );

        if (!session) {
          setStatus('waiting');
          return;
        }

        setTimeout(() => {
          navigate('/totem/success');
        }, 1500);

      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [status, navigate, addSession, duration, price, method, toy]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2 dark:text-slate-50">Pagamento</h1>
          <p className="text-slate-500 dark:text-slate-400">Escolha como deseja pagar e realize o pagamento</p>
        </div>

        <div className="grid md:grid-cols-5 gap-4 mb-6">
          <Button variant={method === 'pix' ? 'primary' : 'outline'} onClick={() => setMethod('pix')} className="flex flex-col items-center gap-2 h-24">
            <QrCode size={24} /> PIX
          </Button>
          <Button variant={method === 'credit' ? 'primary' : 'outline'} onClick={() => setMethod('credit')} className="flex flex-col items-center gap-2 h-24">
            <CreditCard size={24} /> Crédito
          </Button>
          <Button variant={method === 'debit' ? 'primary' : 'outline'} onClick={() => setMethod('debit')} className="flex flex-col items-center gap-2 h-24">
            <CreditCard size={24} /> Débito
          </Button>
          <Button variant={method === 'cash' ? 'primary' : 'outline'} onClick={() => setMethod('cash')} className="flex flex-col items-center gap-2 h-24">
            <Wallet size={24} /> Espécie
          </Button>
          <Button variant={method === 'boleto' ? 'primary' : 'outline'} onClick={() => setMethod('boleto')} className="flex flex-col items-center gap-2 h-24">
            <FileText size={24} /> Boleto
          </Button>
        </div>

        <Card className="p-8 shadow-lg shadow-slate-200/50 text-center relative overflow-hidden max-w-md mx-auto dark:shadow-none">
          <div className="mb-6">
            <span className="text-slate-500 text-lg dark:text-slate-400">Valor a pagar</span>
            <div className="text-4xl font-bold text-slate-900 dark:text-slate-50">R$ {price},00</div>
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl flex items-center justify-center aspect-square mb-6 border-2 border-slate-100 relative dark:border-slate-800 dark:bg-slate-950">
            <AnimatePresence mode="wait">
              {status === 'waiting' && (
                <motion.div
                  key="qr"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full flex items-center justify-center"
                >
                  {method === 'pix' ? (
                    <div className="flex flex-col items-center">
                      {/* Fake QR Code */}
                      <QrCode size={180} className="text-slate-800 mb-4 dark:text-slate-100" strokeWidth={1} />
                      
                      <div className="w-full mt-2">
                        <p className="text-sm text-slate-500 mb-2 font-medium dark:text-slate-400">Ou copie a chave PIX:</p>
                        <div className="space-y-3 rounded-xl bg-slate-100 p-3 dark:bg-slate-900">
                          <textarea
                            readOnly
                            value={pixKey}
                            onFocus={(event) => event.currentTarget.select()}
                            className="h-24 w-full resize-none rounded-lg border border-slate-200 bg-white p-2 font-mono text-xs text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                            aria-label="Chave PIX copia e cola"
                          />
                          <Button variant="outline" size="sm" onClick={handleCopyPix} className="w-full gap-2">
                            {copied ? (
                              <>
                                <CheckCircle2 size={16} className="text-green-500" />
                                Copiado
                              </>
                            ) : (
                              <>
                                <Copy size={16} />
                                Copiar chave PIX
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : method === 'cash' ? (
                    <div className="flex flex-col items-center text-slate-600 dark:text-slate-300">
                      <Wallet size={80} className="mb-4 text-slate-400" />
                      <p className="text-lg font-medium">Dirija-se ao caixa para</p>
                      <p className="text-lg font-medium">realizar o pagamento em espécie.</p>
                    </div>
                  ) : method === 'boleto' ? (
                    <div className="flex flex-col items-center text-slate-600 dark:text-slate-300">
                      <FileText size={80} className="mb-4 text-slate-400" />
                      <p className="text-lg font-medium">O boleto foi impresso.</p>
                      <p className="text-lg font-medium">Pague para liberar o acesso.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-slate-600 dark:text-slate-300">
                      <CreditCard size={80} className="mb-4 text-slate-400" />
                      <p className="text-lg font-medium">Insira ou aproxime o cartão</p>
                      <p className="text-lg font-medium">na maquininha ao lado.</p>
                    </div>
                  )}
                </motion.div>
              )}
              {status === 'processing' && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex flex-col items-center text-teal-600"
                >
                  <Loader2 size={64} className="animate-spin mb-4" />
                  <p className="font-medium text-lg">Confirmando pagamento...</p>
                </motion.div>
              )}
              {status === 'success' && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center text-green-500"
                >
                  <CheckCircle2 size={80} className="mb-4" />
                  <p className="font-bold text-xl">Pagamento Aprovado!</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {status === 'waiting' && (
            <Button 
              variant="outline" 
              fullWidth
              onClick={() => setStatus('processing')}
            >
              Simular Pagamento
            </Button>
          )}
        </Card>

        {/* Progress indicators */}
        <div className="flex justify-center gap-2 mt-8">
          <div className="w-2 h-2 rounded-full bg-teal-500"></div>
          <div className="w-2 h-2 rounded-full bg-teal-500"></div>
          <div className="w-2 h-2 rounded-full bg-teal-500"></div>
        </div>
      </div>
    </div>
  );
}
