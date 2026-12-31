import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserSession, UserRole } from '../types';
import { AUTH_CONFIG } from '../config/authConfig';
import { checkPassword, hashPassword, isHashed } from '../utils/password';

interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  /** Código de mão única da senha (utils/password). */
  passwordHash: string;
  role: UserRole;
  avatarUrl?: string;
  authProvider: 'email' | 'google' | 'apple' | 'guest';
  createdAt: string;
}

interface AuthContextType {
  user: UserSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  registerWithEmail: (data: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    avatarUrl?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  loginWithOAuth: (provider: 'google' | 'apple') => Promise<{ success: boolean; error?: string }>;
  loginAsGuest: () => void;
  updateProfile: (data: Partial<UserSession>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Contas de demonstração pré-configuradas para testes imediatos
const INITIAL_DEMO_USERS: RegisteredUser[] = [
  {
    id: 'user_mariana_01',
    name: 'Mariana Silva',
    email: 'mariana@refugio.com',
    passwordHash: 'senha123',
    role: 'Mamãe',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    authProvider: 'email',
    createdAt: '2024-01-15T08:00:00.000Z',
  },
  {
    id: 'user_carlos_02',
    name: 'Carlos Eduardo',
    email: 'carlos@refugio.com',
    passwordHash: 'senha123',
    role: 'Papai',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    authProvider: 'email',
    createdAt: '2024-02-10T14:30:00.000Z',
  },
];

export const isDemoAccount = (id: string): boolean => INITIAL_DEMO_USERS.some((demo) => demo.id === id);

/** Visitante e contas de teste veem a família de exemplo; as demais, a família real. */
export const isDemoUser = (user: UserSession | null): boolean =>
  !user || user.authProvider === 'guest' || isDemoAccount(user.id);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(null);
  // Só na abertura: trocar a tela durante o login apagaria a mensagem de erro do formulário
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Inicializa a base de usuários e a sessão a partir do localStorage
  useEffect(() => {
    try {
      // 1. Inicializar banco de usuários se ainda não existir
      const existingUsersRaw = localStorage.getItem(AUTH_CONFIG.storageKeys.usersDatabase);
      if (!existingUsersRaw) {
        localStorage.setItem(
          AUTH_CONFIG.storageKeys.usersDatabase,
          JSON.stringify(INITIAL_DEMO_USERS)
        );
      }

      // 2. Recuperar sessão ativa
      const savedSession = localStorage.getItem(AUTH_CONFIG.storageKeys.session);
      if (savedSession) {
        const parsedSession: UserSession = JSON.parse(savedSession);
        // Os botões de Google e Apple já criaram sessões sem conferir quem era; elas não valem
        if (parsedSession.authProvider === 'google' || parsedSession.authProvider === 'apple') {
          localStorage.removeItem(AUTH_CONFIG.storageKeys.session);
        } else {
          setUser(parsedSession);
        }
      }
    } catch (err) {
      console.error('Erro ao inicializar sessão de usuário:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getRegisteredUsers = (): RegisteredUser[] => {
    try {
      const raw = localStorage.getItem(AUTH_CONFIG.storageKeys.usersDatabase);
      return raw ? JSON.parse(raw) : INITIAL_DEMO_USERS;
    } catch {
      return INITIAL_DEMO_USERS;
    }
  };

  const saveRegisteredUsers = (users: RegisteredUser[]) => {
    localStorage.setItem(AUTH_CONFIG.storageKeys.usersDatabase, JSON.stringify(users));
  };

  const setSession = (sessionUser: UserSession) => {
    setUser(sessionUser);
    localStorage.setItem(AUTH_CONFIG.storageKeys.session, JSON.stringify(sessionUser));
  };

  // Login tradicional com e-mail e senha
  const loginWithEmail = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 400)); // Pequena latência simulada para UX natural

    const normalizedEmail = email.trim().toLowerCase();
    const users = getRegisteredUsers();
    const foundUser = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!foundUser) {
      return { success: false, error: 'E-mail não encontrado. Crie uma conta para começar.' };
    }

    if (!(await checkPassword(password, foundUser.passwordHash))) {
      return { success: false, error: 'Senha incorreta. Verifique suas credenciais.' };
    }

    // Conta das primeiras versões: troca a senha em texto pelo código de mão única
    if (!isHashed(foundUser.passwordHash) && !isDemoAccount(foundUser.id)) {
      const passwordHash = await hashPassword(password);
      saveRegisteredUsers(users.map((u) => (u.id === foundUser.id ? { ...u, passwordHash } : u)));
    }

    const session: UserSession = {
      id: foundUser.id,
      name: foundUser.name,
      email: foundUser.email,
      avatarUrl: foundUser.avatarUrl,
      role: foundUser.role,
      authProvider: foundUser.authProvider,
      createdAt: foundUser.createdAt,
      lastLoginAt: new Date().toISOString(),
    };

    setSession(session);
    return { success: true };
  };

  // Cadastro de novo usuário
  const registerWithEmail = async (data: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    avatarUrl?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const normalizedEmail = data.email.trim().toLowerCase();
    const users = getRegisteredUsers();

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { success: false, error: 'Este e-mail já está cadastrado. Faça login ou use outro.' };
    }

    if (data.password.length < 6) {
      return { success: false, error: 'A senha deve ter pelo menos 6 caracteres.' };
    }

    const newUser: RegisteredUser = {
      id: `user_${Date.now()}`,
      name: data.name.trim(),
      email: normalizedEmail,
      passwordHash: await hashPassword(data.password),
      role: data.role,
      avatarUrl: data.avatarUrl || undefined,
      authProvider: 'email',
      createdAt: new Date().toISOString(),
    };

    const updatedUsers = [...users, newUser];
    saveRegisteredUsers(updatedUsers);

    const session: UserSession = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      avatarUrl: newUser.avatarUrl,
      role: newUser.role,
      authProvider: newUser.authProvider,
      createdAt: newUser.createdAt,
      lastLoginAt: new Date().toISOString(),
    };

    setSession(session);
    return { success: true };
  };

  // Google e Apple dependem do banco da família. Até lá, não podem deixar ninguém entrar.
  const loginWithOAuth = async (provider: 'google' | 'apple'): Promise<{ success: boolean; error?: string }> => ({
    success: false,
    error: `O login com ${provider === 'google' ? 'Google' : 'Apple'} ainda não está disponível. Use e-mail e senha.`,
  });

  // Modo Convidado / Acesso Rápido
  const loginAsGuest = () => {
    const guestSession: UserSession = {
      id: 'guest_user',
      name: 'Visitante da Família',
      email: 'visitante@refugio.local',
      role: 'Cuidador(a)',
      authProvider: 'guest',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };
    setSession(guestSession);
  };

  // Atualizar dados de perfil
  const updateProfile = (data: Partial<UserSession>) => {
    if (!user) return;
    const updatedSession: UserSession = {
      ...user,
      ...data,
    };
    setSession(updatedSession);

    // Sincronizar com base local
    const users = getRegisteredUsers();
    const updatedUsers = users.map((u) =>
      u.id === user.id
        ? {
            ...u,
            name: data.name ?? u.name,
            role: data.role ?? u.role,
            avatarUrl: data.avatarUrl ?? u.avatarUrl,
          }
        : u
    );
    saveRegisteredUsers(updatedUsers);
  };

  // Logout
  const logout = () => {
    setUser(null);
    localStorage.removeItem(AUTH_CONFIG.storageKeys.session);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        loginWithEmail,
        registerWithEmail,
        loginWithOAuth,
        loginAsGuest,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider');
  }
  return context;
};
