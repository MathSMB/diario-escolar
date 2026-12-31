# Spec Delta

## Purpose
Garante que só entra na família quem tem a senha, e que a demonstração não mostra nada real.

## ADDED Requirements

### Requirement: Entrar só com identidade conferida
O sistema MUST abrir os dados reais somente depois de conferir e-mail e senha.

#### Scenario: Botão do Google
- **GIVEN** uma pessoa na tela de entrada
- **WHEN** ela toca em "Continuar com Google"
- **THEN** continua fora e vê "O login com Google ainda não está disponível. Use e-mail e senha."

#### Scenario: Senha errada
- **GIVEN** a conta ana@casa.com com a senha "segredo-forte"
- **WHEN** alguém entra com "segredo-fort"
- **THEN** continua fora e vê "Senha incorreta. Verifique suas credenciais."

#### Scenario: Sessão antiga do botão simulado
- **GIVEN** um aparelho com sessão aberta pelo botão antigo do Google
- **WHEN** o aplicativo abre
- **THEN** a pessoa está fora da conta

### Requirement: Senha nunca em texto
O sistema MUST guardar a senha somente como código de mão única.

#### Scenario: Conta nova
- **GIVEN** um cadastro com a senha "segredo-forte"
- **WHEN** a conta é criada
- **THEN** nada guardado no aparelho contém "segredo-forte"

#### Scenario: Conta das primeiras versões
- **GIVEN** uma conta cuja senha "senha-antiga" está guardada em texto
- **WHEN** a pessoa entra com ela
- **THEN** entra, e a senha em texto deixa de existir no aparelho

### Requirement: Demonstração separada do real
O sistema MUST manter as contas e os dados reais fora da demonstração.

#### Scenario: Painel admin sem login
- **GIVEN** uma pessoa fora da conta
- **WHEN** ela toca em "Painel Admin"
- **THEN** aparece a tela de entrada, sem nenhum dado

#### Scenario: Visitante no painel admin
- **GIVEN** a conta real ana@casa.com no aparelho
- **WHEN** um visitante da demonstração abre o painel admin
- **THEN** ana@casa.com não aparece na lista
