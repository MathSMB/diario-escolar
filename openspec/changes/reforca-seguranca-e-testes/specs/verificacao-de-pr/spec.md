# Spec Delta

## Purpose
Impede que uma mudança nova traga de volta uma falha conhecida.

## ADDED Requirements

### Requirement: Conferir todo PR
O repositório MUST rodar testes e segurança em todo PR e reprovar quando algum falhar.

#### Scenario: Código novo sem teste
- **GIVEN** um PR com 50% das linhas novas cobertas
- **WHEN** o workflow testes roda
- **THEN** ele reprova, porque o mínimo é 80%

#### Scenario: Segredo no código
- **GIVEN** um PR com uma chave de API no código
- **WHEN** o workflow seguranca roda
- **THEN** ele reprova
