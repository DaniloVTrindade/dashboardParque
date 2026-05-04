import { create } from 'zustand';

export type SessionStatus = 'active' | 'completed';
export type PaymentStatus = 'pending' | 'paid';
export type PaymentMethod = 'pix' | 'credit' | 'debit' | 'cash' | 'boleto';
export type ToyType = 'cama-elastica' | 'pula-pula-inflavel';

export interface Session {
  id: string;
  childName: string;
  parentPhone: string;
  startTime: Date;
  endTime: Date;
  status: SessionStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  toyType?: ToyType;
  whatsappSent?: boolean;
  totalPaid: number;
}

interface ApiSession extends Omit<Session, 'startTime' | 'endTime'> {
  startTime: string;
  endTime: string;
}

interface StoreState {
  sessions: Session[];
  history: Session[];
  isLoading: boolean;
  error?: string;
  loadSessions: () => Promise<void>;
  addSession: (
    childName: string,
    parentPhone: string,
    durationMinutes: number,
    amount: number,
    paymentStatus: PaymentStatus,
    paymentMethod?: PaymentMethod,
    toyType?: ToyType
  ) => Promise<Session | undefined>;
  addTime: (id: string, extraMinutes: number, extraAmount: number) => Promise<void>;
  endSession: (id: string) => Promise<void>;
  updatePayment: (id: string, paymentStatus: PaymentStatus, paymentMethod?: PaymentMethod) => Promise<void>;
}

function normalizeSession(session: ApiSession): Session {
  return {
    ...session,
    startTime: new Date(session.startTime),
    endTime: new Date(session.endTime),
  };
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || 'Erro ao conversar com o servidor.');
  }

  return response.json();
}

export const useStore = create<StoreState>((set, get) => ({
  sessions: [],
  history: [],
  isLoading: false,
  loadSessions: async () => {
    set({ isLoading: true, error: undefined });
    try {
      const data = await request<{ sessions: ApiSession[]; history: ApiSession[] }>('/api/sessions');
      set({
        sessions: data.sessions.map(normalizeSession),
        history: data.history.map(normalizeSession),
        isLoading: false,
      });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Erro desconhecido.', isLoading: false });
    }
  },
  addSession: async (childName, parentPhone, durationMinutes, amount, paymentStatus, paymentMethod, toyType) => {
    try {
      const session = await request<ApiSession>('/api/sessions', {
        method: 'POST',
        body: JSON.stringify({
          childName,
          parentPhone,
          durationMinutes,
          amount,
          paymentStatus,
          paymentMethod,
          toyType,
        }),
      });
      await get().loadSessions();
      return normalizeSession(session);
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Erro desconhecido.' });
      return undefined;
    }
  },
  addTime: async (id, extraMinutes, extraAmount) => {
    try {
      await request(`/api/sessions/${id}/add-time`, {
        method: 'POST',
        body: JSON.stringify({ extraMinutes, extraAmount }),
      });
      await get().loadSessions();
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Erro desconhecido.' });
    }
  },
  endSession: async (id) => {
    try {
      await request(`/api/sessions/${id}/finish`, { method: 'POST' });
      await get().loadSessions();
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Erro desconhecido.' });
    }
  },
  updatePayment: async (id, paymentStatus, paymentMethod) => {
    try {
      await request(`/api/sessions/${id}/payment`, {
        method: 'POST',
        body: JSON.stringify({ paymentStatus, paymentMethod }),
      });
      await get().loadSessions();
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Erro desconhecido.' });
    }
  },
}));
