# Reforço de segurança e testes

## Why
A revisão achou falhas que deixam alguém entrar sem senha, expõem a senha guardada e podem apagar dados. O projeto também não tinha teste automático nem conferência nos PRs.

## What Changes
- Os botões Google e Apple deixam de abrir a família sem conferir quem é, até existir login de verdade.
- A senha passa a ser guardada como código de mão única; contas antigas são convertidas ao entrar.
- O painel admin só abre depois do login, e a demonstração não mostra contas reais.
- Dado corrompido é preservado, e backup malformado ou com link perigoso é recusado.
- O aplicativo só roda os próprios scripts, e os textos não prometem criptografia que não existe.
- O convite da família no banco pode ser trocado, e registro grande demais é recusado.
- Testes de regras, banco, telas principais, e verificação de testes e segurança em cada PR.
- **Fora de escopo:** ligar o Supabase, login real com Google, recuperar senha, bloqueio por digital, merge automático e deploy.

## Capabilities
### New Capabilities
- `acesso`: quem entra e o que vê.
- `dados-da-familia`: guardar, recuperar e restaurar sem perda.
- `verificacao-de-pr`: o que todo PR precisa passar.
### Modified Capabilities

## Impact
`src/context/`, `src/services/`, `src/utils/`, telas de entrada e admin, `vite.config.ts`, `supabase/schema.sql`, `tests/`, `.github/`. Dependências só de desenvolvimento: Vitest, Testing Library, Stryker, Playwright, PGlite, jsdom. Atualiza o Vite, que tinha uma falha crítica.

Regras: FAM-01, FAM-02, AVI-01, AVI-02, BKP-01, SOS-01

## Decidido sem perguntar
- Google e Apple ficam visíveis, com a mensagem de que ainda não funcionam.
- O `xlsx` fica, mesmo com alerta alto sem correção no npm: a falha está em ler planilha, e o aplicativo só escreve.
- Mínimos da Forja: 80% de cobertura das linhas novas e 60% de mutação.
