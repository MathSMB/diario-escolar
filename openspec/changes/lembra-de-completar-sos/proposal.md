# Lembrete mensal para completar o SOS

## Why
O Cartão SOS só ajuda numa emergência se estiver completo. Hoje ninguém avisa quando falta um dado.

## What Changes
- Aviso novo, "Completar o Cartão SOS", ligado de fábrica, uma vez por mês, com a lista do que falta em cada filho.
- Dá para desligar, mudar o dia e a hora e escolher o filho, junto dos outros avisos.
- Quem já usa o aplicativo recebe o aviso ligado, sem perder o que configurou.
- **Fora de escopo:** mudar o visual do Cartão SOS; aviso no computador; registrar "sem alergias" num campo próprio.

## Capabilities
### New Capabilities
- `avisos`: lembrete mensal do Cartão SOS.
### Modified Capabilities

## Impact
`src/services/reminders.ts`, `src/context/ReminderContext.tsx`, `src/components/modules/ReminderSettings.tsx`, `src/components/modules/NotificationsModal.tsx`. Sem dependência nova.

Regras: SOS-01, SOS-02, SOS-03, AVI-01, AVI-04

## Decidido sem perguntar
- Toca no dia 1, às 10h.
- Com tudo preenchido, não toca.
- Alergia vazia não conta como dado faltando, porque pode ser que a criança não tenha; o aviso pede para conferir.
