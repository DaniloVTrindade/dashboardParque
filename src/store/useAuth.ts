import { create } from 'zustand';

export type UserRole = 'admin' | 'attendant';

interface User {
  name: string;
  role: UserRole;
}

interface AuthState {
  user?: User;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

const users: Record<string, User & { password: string }> = {
  admin: { name: 'Administrador', role: 'admin', password: 'admin123' },
  atendente: { name: 'Atendente', role: 'attendant', password: 'atendente123' },
};

function getStoredUser() {
  const data = localStorage.getItem('playpark-user');
  if (!data) return undefined;

  try {
    return JSON.parse(data) as User;
  } catch {
    localStorage.removeItem('playpark-user');
    return undefined;
  }
}

export const useAuth = create<AuthState>((set) => ({
  user: getStoredUser(),
  login: (username, password) => {
    const account = users[username.trim().toLowerCase()];
    if (!account || account.password !== password) return false;

    const user = { name: account.name, role: account.role };
    localStorage.setItem('playpark-user', JSON.stringify(user));
    set({ user });
    return true;
  },
  logout: () => {
    localStorage.removeItem('playpark-user');
    set({ user: undefined });
  },
}));
