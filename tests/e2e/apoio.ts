import { expect, test as base, type Page } from '@playwright/test';

/** Quinta-feira com aula nos dados de exemplo. */
export const HOJE = new Date('2026-09-17T10:00:00-03:00');

// Todo teste falha se a página der erro ou se a política de segurança barrar algo do próprio aplicativo
export const test = base.extend({
  page: async ({ page }, use) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      if (/Content Security Policy/i.test(message.text())) problems.push(message.text());
    });
    // Sem internet: fontes e fotos de exemplo não podem decidir o resultado
    await page.route(/googleapis|gstatic|unsplash/, (route) => route.abort());
    await page.clock.setFixedTime(HOJE);
    await use(page);
    expect(problems).toEqual([]);
  },
});
export { expect };

export const nav = (page: Page, name: string | RegExp) =>
  page.getByRole('navigation').getByRole('button', { name }).filter({ visible: true }).first().click();

export const menu = async (page: Page, item: string) => {
  await page.getByTitle('Configurações de Conta e Perfil').click();
  await page.getByRole('button', { name: item }).click();
};

export const criarConta = async (page: Page) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Criar Conta' }).first().click();
  await page.getByPlaceholder('Ex: Mariana Silva').fill('Ana Teste');
  await page.getByPlaceholder('seu.email@exemplo.com').fill('ana@casa.com');
  await page.getByPlaceholder('Mínimo de 6 caracteres').fill('segredo-forte');
  await page.getByRole('button', { name: 'Criar Minha Conta' }).click();
  await expect(page.getByRole('heading', { name: 'Vamos começar' })).toBeVisible();
};

export const cadastrarFilho = async (page: Page, name = 'Bia') => {
  await page.getByRole('button', { name: 'Cadastrar filho(a)' }).click();
  await page.getByPlaceholder('Ex: Helena Albuquerque').fill(name);
  await page.locator('form').getByRole('button', { name: /Cadastrar|Salvar/ }).last().click();
  await expect(page.getByRole('heading', { name: `Dia de ${name}` })).toBeVisible();
};

export const entrarNaDemonstracao = async (page: Page) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Experimentar Demonstração/ }).click();
  await expect(page.getByRole('heading', { name: 'Dia de Helena' })).toBeVisible();
};
