import { readFile } from 'node:fs/promises';
import { cadastrarFilho, criarConta, entrarNaDemonstracao, expect, menu, nav, test } from './apoio';

test('SOS-01: Cartão SOS de quem não preencheu não mostra dado inventado', async ({ page }) => {
  await criarConta(page);
  await cadastrarFilho(page);
  await page.getByTitle('Acesso Imediato ao Cartão Clínico e Alergias').click();
  await expect(page.getByRole('heading', { name: 'Resumo de Saúde de Bia' })).toBeVisible();
  await expect(page.getByText('Não informado', { exact: true })).toHaveCount(5);
  await expect(page.getByText(/Beatriz|Sabará|24\.2 kg|A \+/)).toHaveCount(0);
});

test('prova cadastrada aparece em Hoje, nos avisos e continua lá ao reabrir', async ({ page }) => {
  await criarConta(page);
  await cadastrarFilho(page);
  await nav(page, 'Escola');
  await page.getByRole('button', { name: 'Boletim & Notas' }).click();
  await page.getByRole('button', { name: 'Lançar Avaliação / Nota' }).click();
  await page.getByPlaceholder('Ex: Matemática, História, Ciências').fill('História');
  await page.getByPlaceholder('Ex: Prova Bimestral de Geometria').fill('Brasil Colônia');
  await page.locator('input[type=date]').fill('2026-09-21');
  await page.getByRole('button', { name: 'Salvar Avaliação' }).click();
  await page.reload();
  await expect(page.getByText('Brasil Colônia')).toBeVisible();
  await expect(page.getByText('21/09/2026')).toBeVisible();
  await page.getByTitle('Central de Lembretes & Avisos').click();
  await expect(page.getByText('Bia: Brasil Colônia (21/09)').first()).toBeVisible();
});

test('MOM-01: registrar momento com foto, de qualquer tela', async ({ page }) => {
  await criarConta(page);
  await cadastrarFilho(page);
  await nav(page, 'Escola');
  await nav(page, /Registrar/);
  const foto = await page.screenshot();
  await page.locator('input[type=file]').last().setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: foto });
  await expect(page.getByAltText('Foto do momento')).toBeVisible();
  await page.getByPlaceholder('O que aconteceu?').fill('Leu o primeiro livro');
  await page.getByRole('button', { name: 'Salvar momento' }).click();
  await page.reload();
  await nav(page, 'Consultar');
  await nav(page, 'Memórias');
  await expect(page.getByAltText('Leu o primeiro livro')).toBeVisible();
});

test('AVI-02: remédio cadastrado mostra a próxima dose e gera aviso', async ({ page }) => {
  await criarConta(page);
  await cadastrarFilho(page);
  await nav(page, 'Consultar');
  await page.getByRole('button', { name: 'Farmácia & Doses' }).click();
  await page.getByRole('button', { name: 'Novo Medicamento' }).first().click();
  await page.getByPlaceholder('Ex: Amoxicilina + Clavulanato').fill('Dipirona');
  await page.getByPlaceholder(/5.0 ml/).fill('10 gotas');
  await page.locator('form button[type=submit]').click();
  await expect(page.getByText('Próx: 14:00')).toBeVisible();
  await expect(page.getByText('Uso contínuo desde 17/09/2026')).toBeVisible();
  await page.getByTitle('Central de Lembretes & Avisos').click();
  await expect(page.getByText('Remédio de Bia às 14:00').first()).toBeVisible();
});

test('backup salvo restaura tudo, e arquivo inválido não muda nada', async ({ page }) => {
  await criarConta(page);
  await cadastrarFilho(page);
  await menu(page, 'Exportar Planilha & Imagens');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Salvar cópia' }).click()]);
  const copia = await readFile(await download.path());

  const restaurar = page.locator('input[accept*=json]');
  const semId = JSON.stringify({ app: 'Refúgio Familiar', data: { children: [{ name: 'Intruso' }] } });
  await restaurar.setInputFiles({ name: 'ruim.json', mimeType: 'application/json', buffer: Buffer.from(semId) });
  await expect(page.getByText(/Não consegui restaurar\./)).toBeVisible();

  await page.evaluate(() => localStorage.setItem('refugio_familia_children', '[]'));
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Vamos começar' })).toBeVisible();
  await menu(page, 'Exportar Planilha & Imagens');
  page.on('dialog', (dialog) => dialog.accept());
  await restaurar.setInputFiles({ name: 'copia.json', mimeType: 'application/json', buffer: copia });
  await expect(page.getByRole('heading', { name: 'Dia de Bia' })).toBeVisible();
});

test('nenhuma tela passa da largura do aparelho', async ({ page, isMobile }) => {
  await entrarNaDemonstracao(page);
  for (const width of isMobile ? [360, 412] : [768, 1024, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    for (const [area, tela] of [['Hoje'], ['Escola'], ['Rotina'], ['Rotina', 'Atividades'], ['Consultar'], ['Consultar', 'Memórias'], ['Consultar', 'Cofre']]) {
      await nav(page, 'Hoje');
      await nav(page, area);
      if (tela) await nav(page, tela);
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(extra, `${tela ?? area} em ${width}px`).toBeLessThanOrEqual(1);
    }
  }
});
