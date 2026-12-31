import { test as semVigia } from '@playwright/test';
import { criarConta, entrarNaDemonstracao, expect, menu, test } from './apoio';

test('Botão do Google: continua fora e explica', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar' }).first().click();
  await page.getByRole('button', { name: 'Continuar com Google' }).click();
  await expect(page.getByText('O login com Google ainda não está disponível. Use e-mail e senha.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: /Experimentar Demonstração/ })).toBeVisible();
});

test('Senha errada: continua fora; a certa entra', async ({ page }) => {
  await criarConta(page);
  await menu(page, 'Sair da Conta');
  await page.getByRole('button', { name: 'Entrar' }).first().click();
  await page.getByPlaceholder('seu.email@exemplo.com').fill('ana@casa.com');
  await page.getByPlaceholder('••••••••').fill('segredo-fort');
  await page.getByRole('button', { name: 'Entrar no Planner' }).click();
  await expect(page.getByText('Senha incorreta. Verifique suas credenciais.')).toBeVisible();
  await page.getByPlaceholder('••••••••').fill('segredo-forte');
  await page.getByRole('button', { name: 'Entrar no Planner' }).click();
  await expect(page.getByRole('heading', { name: 'Vamos começar' })).toBeVisible();
});

test('Painel admin sem login: mostra a tela de entrada, sem nenhum dado', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Painel Admin' }).filter({ visible: true }).last().click();
  await expect(page.getByRole('button', { name: 'Entrar no Planner' })).toBeVisible();
  await expect(page.getByText('Contas Registradas')).toHaveCount(0);
});

test('Visitante no painel admin: não vê a conta real', async ({ page }) => {
  await criarConta(page);
  await menu(page, 'Painel Admin & Auditoria');
  await page.getByRole('button', { name: /Gestão de Contas/ }).click();
  await expect(page.getByText('ana@casa.com').last()).toBeVisible();
  await page.getByRole('button', { name: 'Fechar Painel' }).click();
  await menu(page, 'Sair da Conta');
  await entrarNaDemonstracao(page);
  await menu(page, 'Painel Admin & Auditoria');
  await page.getByRole('button', { name: /Gestão de Contas/ }).click();
  await expect(page.getByText('mariana@refugio.com').last()).toBeVisible();
  await expect(page.getByText('ana@casa.com')).toHaveCount(0);
});

// Sem a vigia do apoio: aqui a política barrar é o resultado esperado
semVigia('script injetado na página não roda', async ({ page }) => {
  await page.goto('/');
  const ran = await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'window.invadido = true';
    const blocked = new Promise((resolve) => document.addEventListener('securitypolicyviolation', () => resolve('barrado'), { once: true }));
    document.head.append(script);
    return Promise.race([blocked, new Promise((resolve) => setTimeout(() => resolve((window as { invadido?: boolean }).invadido), 1000))]);
  });
  expect(ran).toBe('barrado');
});
