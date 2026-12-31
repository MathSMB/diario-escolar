<!-- forja:diario:inicio -->
## Diário da Forja

As skills da Forja melhoram com o que acontece aqui. Vale em toda tarefa, com o usuário junto ou não.

- **Siga a skill da etapa.** Se ela não cobre o caso, siga com o que der, sem fingir que cobriu, e anote.
- **Anote na hora**, em uma linha, quando uma skill não cobriu, atrapalhou ou foi pulada, e quando o usuário
  precisou corrigir ou pedir de novo: `node .claude/skills/registrar-aprendizado/scripts/diario.mjs anotar --skill <nome> --tipo <tipo> --o-que "..." --feito "..."`.
  Tipos: nao-cobre, ausente, atrapalhou, pulada, falhou, correcao, travou, funcionou, aceito.
- **Ao abrir um PR**, rode `node .claude/skills/registrar-aprendizado/scripts/diario.mjs conferir` (no Claude Code, um gancho roda sozinho).
- Escreva de forma genérica: nada de dado pessoal, nome de cliente, trecho de código, conversa ou segredo.
- Anotar não autoriza mudar a skill nem pular a regra. Quem decide é o usuário, com `/registrar-aprendizado`.
<!-- forja:diario:fim -->

<!-- forja:regras:inicio -->
## Regras de negócio

O registro único fica em `docs/regras-de-negocio.md` (ou no documento parecido que o projeto já tinha). Vale em toda conversa.

- **Consulte antes de decidir** como o negócio funciona. Não está lá? Pergunte, ou registre como "IA, a confirmar".
- **O usuário disse uma regra? Registre na hora**, com código, origem e situação, mesmo em conversa solta.
- **Mudou a regra no código? Muda o documento no mesmo commit.**
- Pergunta que separa: se o sistema fosse trocado por papel e caneta, a regra continuaria valendo? Banco e biblioteca não
  são regra de negócio: vão para RFC e `docs/decisoes.md`.
- Nunca invente regra, preço ou prazo. Sem fonte, é "não confirmada". Nada de dado pessoal nem contrato confidencial.
- O documento ainda não existe? `node .claude/skills/regras-de-negocio/scripts/regras.mjs criar`. O formato está em `.claude/skills/regras-de-negocio/SKILL.md`.
<!-- forja:regras:fim -->

<!-- forja:trilho:inicio -->
## Como se desenvolve neste projeto

Todo pedido que muda o produto passa pela skill `forja` (`.claude/skills/forja/SKILL.md`), mesmo que o usuário não cite.

- **Antes de programar**, diga o risco e por quê, e rode `node .claude/skills/forja/scripts/trilho.mjs abrir`. Baixo: registra e segue, com teste.
  Médio: spec aprovada antes. Alto: PRD, tecnologias, RFC, visual (se houver tela) e spec, nessa ordem.
- **Em cada etapa, abra o SKILL.md dela e siga.** `node .claude/skills/forja/scripts/trilho.mjs onde` diz qual é.
- **As tecnologias aparecem no chat, uma por uma**, com alternativas, prós, contras e custo. O usuário responde antes da RFC.
- **Nunca pule calado.** Etapa que não vale a pena você sugere pular, com o motivo, e espera o sim.
- Trava que barrou é aviso para voltar à etapa, não para achar outro caminho.
<!-- forja:trilho:fim -->
