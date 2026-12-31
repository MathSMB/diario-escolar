# Regras de negócio

O que vale no negócio, mesmo que o sistema fosse trocado por papel e caneta. Quem consulta: o dono do projeto e a IA.
**Mudou a regra? Muda aqui no mesmo commit.** Sem dado pessoal, segredo ou trecho de contrato confidencial.

**Origem:** usuário (data) · norma (link e data) · fornecedor (documento) · IA, a confirmar · não confirmada.
**Situação:** o sistema faz · faz diferente ou em parte · só consulta.

## Índice

- [Regras do negócio](#regras-do-negócio)
- [Normas externas](#normas-externas)
- [Regras do sistema que o usuário percebe](#regras-do-sistema-que-o-usuário-percebe)
- [Diferenças a corrigir](#diferenças-a-corrigir)
- [O que falta receber](#o-que-falta-receber)
- [Códigos retirados](#códigos-retirados)
- [Histórico](#histórico)

## Regras do negócio

| Código | Regra | Origem | Situação |
| --- | --- | --- | --- |
| ESC-01 | A Escola é a parte mais importante do aplicativo; Saúde é só para consultar | usuário (30/12/2026) | o sistema faz |
| MOM-01 | Registrar um momento tem que ser rápido e estar ao alcance em qualquer tela | usuário (30/12/2026) | o sistema faz |
| AVI-01 | Só o aviso de atividade das 9h vem ligado (fora remédio, AVI-03, e SOS, SOS-02); os outros vêm desligados e quem usa pode mudar | usuário (31/12/2026) | o sistema faz |
| AVI-02 | Remédio tem que ter aviso | usuário (31/12/2026) | o sistema faz |
| AVI-03 | O aviso de remédio vem ligado, mas só toca para remédio que a família cadastrou; dá para desligar o lembrete de cada um | usuário (31/12/2026) | o sistema faz |
| FAM-01 | Os dois responsáveis veem e editam os mesmos dados, no celular e no computador | usuário (30/12/2026) | faz diferente ou em parte |
| FAM-02 | Quem não é da família não vê nem muda nada | usuário (31/12/2026) | faz diferente ou em parte |
| FAM-03 | O que um da família muda aparece para os outros em tempo real | usuário (31/12/2026) | faz diferente ou em parte |
| BKP-01 | Uma cópia dos dados é feita sozinha uma vez por semana, com aviso | usuário (31/12/2026) | o sistema faz |

## Normas externas

| Código | Regra | Origem | Situação |
| --- | --- | --- | --- |

## Regras do sistema que o usuário percebe

| Código | Regra | Origem | Situação |
| --- | --- | --- | --- |
| AVI-04 | Os avisos ficam agendados por 30 dias e são renovados ao abrir o aplicativo | usuário (31/12/2026) | o sistema faz |
| BKP-02 | Ficam guardadas as 4 cópias semanais mais recentes | IA, a confirmar | o sistema faz |
| SOS-01 | O Cartão SOS mostra o que já foi cadastrado e "Não informado" no que falta, nunca um valor de exemplo | usuário (31/12/2026) | o sistema faz |
| SOS-02 | Uma vez por mês o aplicativo lembra de completar o Cartão SOS; vem ligado e dá para desligar | usuário (31/12/2026) | faz diferente ou em parte |
| SOS-03 | O lembrete do SOS toca no dia 1, às 10h, e só quando falta algum dado | IA, a confirmar | faz diferente ou em parte |

## Diferenças a corrigir

O que o sistema faz diferente da regra.

| Código | O que o sistema faz hoje | O que deveria fazer |
| --- | --- | --- |
| FAM-01 | Cada aparelho guarda os próprios dados | Todos os aparelhos da família mostram os mesmos dados |
| FAM-02 | Quem pega o aparelho pode criar outra conta nele e ver os dados | Só as contas convidadas entram na família |
| FAM-03 | Cada aparelho guarda os próprios dados | A mudança de um aparece na hora para os outros |
| SOS-02, SOS-03 | Não há lembrete do SOS | Lembrar uma vez por mês o que falta |

## O que falta receber

Documento, tabela ou resposta que ainda não chegou, e de quem depende.

## Códigos retirados

Um código retirado nunca é usado de novo.

## Histórico

| Data | Código | O que mudou | Quem pediu |
| --- | --- | --- | --- |
| 31/12/2026 | todos | Registro criado a partir das conversas e do código | IA |
| 31/12/2026 | AVI-03, FAM-02, SOS-01 | Confirmadas | usuário |
| 31/12/2026 | FAM-03, SOS-02 | Regras novas | usuário |
