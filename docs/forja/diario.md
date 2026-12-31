# Diário da Forja neste projeto

O que as skills da Forja cobriram, não cobriram ou deixaram escapar. A IA e os scripts escrevem; para
virar melhoria, rode `/registrar-aprendizado`. Sem dado pessoal, nome de cliente, código ou segredo.

| Data | Branch | Skill | Tipo | O que aconteceu | O que foi feito | Quem anotou |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-31 | claude/forja-seguranca-testes | registrar-aprendizado | travou | Comando sem volta: lê o .env, onde ficam as senhas (use o .env.exemplo) | Barrado | trava |
| 2026-12-31 | claude/forja-seguranca-testes | forja | travou | Código antes da hora ou fora do risco (codigo) | Barrado | forja |
| 2026-12-31 | claude/forja-seguranca-testes | forja | travou | Código antes da hora ou fora do risco (spec) | Barrado | forja |
| 2026-12-31 | claude/forja-seguranca-testes | registrar-aprendizado | travou | Comando sem volta: desfaz mudanças que ainda não têm commit | Barrado | trava |
| 2026-12-31 | claude/forja-seguranca-testes | registrar-aprendizado | atrapalhou | A trava barra listar os nomes dos arquivos .env no git, que é um passo que a própria skill de segurança manda fazer | Conferi pelo .gitignore e pelo workflow, sem contornar | IA |
| 2026-12-31 | claude/forja-seguranca-testes | seguranca | nao-cobre | O script de pacotes novos só consulta os 60 primeiros; num PR grande, 8 pacotes recentes passariam | Conferi todos por fora e refiz o lockfile com data limite | IA |
| 2026-12-31 | claude/forja-seguranca-testes | seguranca | nao-cobre | Não há passo para aplicativo sem servidor: regras de acesso do banco, senha guardada no aparelho e política de conteúdo | Testei as regras do banco num Postgres em memória, na pasta de autorização | IA |
| 2026-12-31 | claude/forja-seguranca-testes | testes | funcionou | Escrever o teste antes mostrou falhas de login que a leitura do código não tinha mostrado | Nove falhas corrigidas com teste de regressão | IA |
| 2026-12-31 | claude/forja-seguranca-testes | commit | falhou | Commit com IA como autora ou coautora | - | script |
