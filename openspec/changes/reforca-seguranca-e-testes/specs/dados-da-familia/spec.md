# Spec Delta

## Purpose
Evita que a família perca o que registrou ou receba conteúdo perigoso de um arquivo.

## ADDED Requirements

### Requirement: Não perder dado
O sistema MUST preservar o que está guardado, mesmo quando não consegue ler ou gravar.

#### Scenario: Dado corrompido
- **GIVEN** a lista de filhos guardada pela metade
- **WHEN** o aplicativo abre
- **THEN** o conteúdo original fica guardado numa cópia separada

#### Scenario: Aparelho sem espaço
- **GIVEN** um aparelho sem espaço
- **WHEN** a pessoa cadastra um filho
- **THEN** o aplicativo continua aberto e avisa que a última mudança não foi guardada

### Requirement: Recusar arquivo inválido
O sistema MUST recusar por inteiro o backup malformado, sem mudar os dados do aparelho.

#### Scenario: Registro sem identificação
- **GIVEN** um backup com um filho sem identificação
- **WHEN** a pessoa tenta restaurar
- **THEN** vê "Não consegui restaurar." e os dados continuam iguais

#### Scenario: Link perigoso
- **GIVEN** uma atividade com o link "javascript:alert(1)"
- **WHEN** a pessoa abre a rota
- **THEN** abre a busca do endereço no mapa

### Requirement: Banco fechado para quem é de fora
O banco MUST mostrar e aceitar mudanças somente de quem é membro da família.

#### Scenario: Pessoa de fora
- **GIVEN** uma conta que não faz parte da família
- **WHEN** ela consulta os registros
- **THEN** recebe zero registros

#### Scenario: Convite trocado
- **GIVEN** um convite que foi trocado
- **WHEN** alguém usa o código antigo
- **THEN** recebe "Código de convite inválido"
