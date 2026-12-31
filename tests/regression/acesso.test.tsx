import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AuthProvider, isDemoUser, useAuth } from '../../src/context/AuthContext';

const USERS = 'refugio_familiar_registered_users';

const open = async () => {
  const view = renderHook(() => useAuth(), { wrapper: AuthProvider });
  await waitFor(() => expect(view.result.current.isLoading).toBe(false));
  return view.result;
};
const account = { name: 'Ana', email: 'Ana@Casa.com ', password: 'segredo-forte', role: 'Mamãe' as const };

describe('entrar na conta', () => {
  it.each(['google', 'apple'] as const)('botão %s não abre a família sem conferir quem é', async (provider) => {
    const auth = await open();
    let result: { success: boolean; error?: string } | undefined;
    await act(async () => {
      result = await auth.current.loginWithOAuth(provider);
    });
    expect(result?.success).toBe(false);
    expect(auth.current.isAuthenticated).toBe(false);
  });

  it('não guarda a senha em texto', async () => {
    const auth = await open();
    await act(async () => {
      await auth.current.registerWithEmail(account);
    });
    expect(auth.current.isAuthenticated).toBe(true);
    expect(JSON.stringify({ ...localStorage })).not.toContain(account.password);
  });

  it('entra com a senha certa e recusa a errada', async () => {
    const auth = await open();
    await act(async () => {
      await auth.current.registerWithEmail(account);
      auth.current.logout();
    });
    let wrong: { success: boolean } | undefined;
    await act(async () => {
      wrong = await auth.current.loginWithEmail('ana@casa.com', 'segredo-fort');
    });
    expect(wrong?.success).toBe(false);
    expect(auth.current.isAuthenticated).toBe(false);
    let right: { success: boolean } | undefined;
    await act(async () => {
      right = await auth.current.loginWithEmail('ANA@casa.com', account.password);
    });
    expect(right?.success).toBe(true);
    expect(auth.current.user?.name).toBe('Ana');
  });

  it('conta criada antes, com senha em texto, continua entrando e passa a ser protegida', async () => {
    localStorage.setItem(
      USERS,
      JSON.stringify([
        { id: 'user_1', name: 'Beto', email: 'beto@casa.com', passwordHash: 'senha-antiga', role: 'Papai', authProvider: 'email', createdAt: '2026-01-01T00:00:00.000Z' },
      ])
    );
    const auth = await open();
    await act(async () => {
      await auth.current.loginWithEmail('beto@casa.com', 'senha-antiga');
    });
    expect(auth.current.user?.name).toBe('Beto');
    expect(localStorage.getItem(USERS)).not.toContain('senha-antiga');
    await act(async () => auth.current.logout());
    await act(async () => {
      await auth.current.loginWithEmail('beto@casa.com', 'senha-antiga');
    });
    expect(auth.current.isAuthenticated).toBe(true);
  });

  it('conta antiga dos botões simulados não abre mais a família', async () => {
    localStorage.setItem(
      'refugio_familiar_user_session',
      JSON.stringify({ id: 'oauth_google_1', name: 'X', email: 'familia.conectada@gmail.com', role: 'Mamãe', authProvider: 'google', createdAt: '', lastLoginAt: '' })
    );
    const auth = await open();
    expect(auth.current.isAuthenticated).toBe(false);
  });

  it('conta sem senha guardada não aceita senha vazia', async () => {
    localStorage.setItem(
      USERS,
      JSON.stringify([{ id: 'oauth_google_1', name: 'X', email: 'x@casa.com', passwordHash: '', role: 'Mamãe', authProvider: 'google', createdAt: '' }])
    );
    const auth = await open();
    let result: { success: boolean } | undefined;
    await act(async () => {
      result = await auth.current.loginWithEmail('x@casa.com', '');
    });
    expect(result?.success).toBe(false);
  });

  it('só visitante e contas de teste veem a família de exemplo', async () => {
    const auth = await open();
    await act(async () => auth.current.loginAsGuest());
    expect(isDemoUser(auth.current.user)).toBe(true);
    await act(async () => {
      await auth.current.loginWithEmail('carlos@refugio.com', 'senha123');
    });
    expect(auth.current.user?.name).toBe('Carlos Eduardo');
    expect(isDemoUser(auth.current.user)).toBe(true);
    await act(async () => {
      await auth.current.registerWithEmail(account);
    });
    expect(isDemoUser(auth.current.user)).toBe(false);
  });
});
