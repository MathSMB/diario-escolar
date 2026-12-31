# Spec Delta

## Purpose
Lembra a família de completar os dados que ajudam numa emergência.

## ADDED Requirements

### Requirement: Lembrete mensal do Cartão SOS
O aplicativo DEVE (MUST) avisar uma vez por mês, no dia e na hora configurados, quais dados do Cartão SOS faltam em cada filho. Contam tipo sanguíneo, peso, convênio, pediatra, telefone do pediatra, hospital e telefone do hospital.

#### Scenario: Faltam dados de um filho
- **GIVEN** hoje é 20/01, o aviso está como veio de fábrica e só faltam o tipo sanguíneo e o convênio da Ana
- **WHEN** os avisos são montados
- **THEN** há um único aviso do SOS, em 01/02 às 10:00, com o título "Complete o Cartão SOS" e o texto "Ana: tipo sanguíneo, convênio" seguido de "Confira também as alergias."

#### Scenario: Cartão completo
- **GIVEN** todos os filhos têm os sete dados
- **WHEN** os avisos são montados
- **THEN** não há aviso do SOS

#### Scenario: Só um dos filhos está incompleto
- **GIVEN** o cartão da Ana está completo e o do Léo não tem peso
- **WHEN** os avisos são montados
- **THEN** o texto cita "Léo: peso" e não cita Ana

#### Scenario: Mês sem o dia escolhido
- **GIVEN** hoje é 10/02/2027 e o aviso está no dia 31
- **WHEN** os avisos são montados
- **THEN** o aviso do SOS cai em 28/02/2027

### Requirement: Configurar o lembrete do SOS
O lembrete DEVE (MUST) vir ligado, inclusive para quem já usa o aplicativo, e a família DEVE (MUST) poder desligá-lo e mudar o dia e a hora.

#### Scenario: Quem já tinha avisos salvos
- **GIVEN** avisos salvos sem o do SOS, com o de atividade desligado
- **WHEN** a pessoa abre o aplicativo
- **THEN** o aviso do SOS aparece ligado e o de atividade continua desligado

#### Scenario: Aviso desligado
- **GIVEN** faltam dados e a pessoa desligou o aviso do SOS
- **WHEN** os avisos são montados
- **THEN** não há aviso do SOS
