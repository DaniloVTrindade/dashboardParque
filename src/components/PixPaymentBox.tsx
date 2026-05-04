import { useState } from 'react';
import { CheckCircle2, Copy, QrCode } from 'lucide-react';
import { Button } from './ui/Button';

export const PIX_COPY_PASTE =
  '00020126580014br.gov.bcb.pix0136123e4567-e89b-12d3-a456-426614174000520400005303986540515.005802BR5913PlayPark LTDA6009Sao Paulo62070503***63041234';

const qrCells = [
  1, 1, 1, 0, 1, 0, 1, 1,
  1, 0, 1, 1, 0, 1, 0, 1,
  1, 1, 1, 0, 1, 1, 1, 0,
  0, 1, 0, 1, 1, 0, 1, 1,
  1, 0, 1, 1, 0, 1, 0, 1,
  0, 1, 1, 0, 1, 1, 1, 0,
  1, 0, 0, 1, 0, 1, 0, 1,
  1, 1, 0, 1, 1, 0, 1, 1,
];

interface PixPaymentBoxProps {
  amount?: number | string;
  compact?: boolean;
}

export function PixPaymentBox({ amount, compact }: PixPaymentBoxProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PIX_COPY_PASTE);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = PIX_COPY_PASTE;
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

  return (
    <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/40">
      <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'md:grid-cols-[140px_1fr]'}`}>
        <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">
          <div className="grid h-full w-full grid-cols-8 gap-1">
            {qrCells.map((cell, index) => (
              <span key={index} className={cell ? 'rounded-sm bg-slate-900 dark:bg-slate-100' : 'rounded-sm bg-transparent'} />
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-800 dark:text-blue-200">
            <QrCode size={18} />
            PIX copia e cola de exemplo
          </div>
          {amount !== undefined && (
            <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">Valor: R$ {amount}</p>
          )}
          <textarea
            readOnly
            value={PIX_COPY_PASTE}
            onFocus={(event) => event.currentTarget.select()}
            className="h-20 w-full resize-none rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            aria-label="Chave PIX copia e cola"
          />
          <Button type="button" variant="outline" size="sm" onClick={handleCopy} className="mt-3 w-full gap-2">
            {copied ? <CheckCircle2 size={16} className="text-green-500" /> : <Copy size={16} />}
            {copied ? 'Chave copiada' : 'Copiar chave PIX'}
          </Button>
        </div>
      </div>
    </div>
  );
}
