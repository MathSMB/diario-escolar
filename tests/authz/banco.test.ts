// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';

// Roda o supabase/schema.sql num Postgres de verdade, em memória, e age como cada pessoa
const PAI = '00000000-0000-0000-0000-00000000000a';
const MAE = '00000000-0000-0000-0000-00000000000b';
const ESTRANHO = '00000000-0000-0000-0000-00000000000c';

let db: PGlite;
let familia: string;
let codigo: string;

const as = async <T = Record<string, unknown>>(user: string, sql: string, role = 'authenticated'): Promise<T[]> => {
  await db.exec(`reset role; select set_config('app.usuario', '${user}', false); set role ${role};`);
  try {
    return (await db.query<T>(sql)).rows;
  } finally {
    await db.exec('reset role');
  }
};
const insert = (family: string, id: string, data = '{"name":"Ana"}') =>
  `insert into registros (familia_id, tipo, id, dados) values ('${family}', 'children', '${id}', '${data}')`;

beforeEach(async () => {
  db = new PGlite();
  // O mínimo do Supabase de que o esquema depende
  await db.exec(`
    create role anon; create role authenticated; create schema auth;
    create table auth.users (id uuid primary key);
    insert into auth.users values ('${PAI}'), ('${MAE}'), ('${ESTRANHO}');
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('app.usuario', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    create publication supabase_realtime;`);
  await db.exec(readFileSync('supabase/schema.sql', 'utf8'));
  familia = (await as<{ id: string }>(PAI, `select criar_familia('Casa') id`))[0].id;
  codigo = (await as<{ c: string }>(PAI, 'select codigo_convite c from familias'))[0].c;
  await as(PAI, insert(familia, '1'));
}, 30_000);

describe('banco da família', () => {
  it('Pessoa de fora: não vê nada', async () => {
    expect(await as(ESTRANHO, 'select * from registros')).toEqual([]);
    expect(await as(ESTRANHO, 'select * from familias')).toEqual([]);
    expect(await as(ESTRANHO, 'select * from membros')).toEqual([]);
  });

  it('Pessoa de fora: não cria, não muda e não entra sozinha', async () => {
    await expect(as(ESTRANHO, insert(familia, '2'))).rejects.toThrow(/row-level security/);
    await expect(as(ESTRANHO, `insert into membros values ('${familia}', '${ESTRANHO}')`)).rejects.toThrow(/permission denied/);
    await as(ESTRANHO, `update registros set dados = '{"name":"invadido"}'`);
    expect((await as<{ dados: { name: string } }>(PAI, 'select dados from registros'))[0].dados.name).toBe('Ana');
  });

  it('sem login não acessa tabela nem função', async () => {
    await expect(as('', 'select * from registros', 'anon')).rejects.toThrow(/permission denied/);
    await expect(as('', `select criar_familia('x')`, 'anon')).rejects.toThrow(/permission denied/);
    await expect(as('', `select entrar_na_familia('${codigo}')`, 'anon')).rejects.toThrow(/permission denied/);
    await expect(as('', `select criar_familia('x')`)).rejects.toThrow(/Entre na sua conta/);
  });

  it('com o convite, os dois veem e editam os mesmos dados', async () => {
    await expect(as(MAE, `select entrar_na_familia('ERRADO')`)).rejects.toThrow(/inválido/);
    await as(MAE, `select entrar_na_familia(' ${codigo.toLowerCase()} ')`);
    await as(MAE, `update registros set dados = '{"name":"Ana Clara"}'`);
    expect((await as<{ dados: { name: string } }>(PAI, 'select dados from registros'))[0].dados.name).toBe('Ana Clara');
  });

  it('Convite trocado: o código antigo não vale mais, e só a família pode trocar', async () => {
    await expect(as(ESTRANHO, `select trocar_convite('${familia}')`)).rejects.toThrow(/não faz parte/);
    const novo = (await as<{ c: string }>(PAI, `select trocar_convite('${familia}') c`))[0].c;
    expect(novo).toMatch(/^[0-9A-F]{12}$/);
    await expect(as(MAE, `select entrar_na_familia('${codigo}')`)).rejects.toThrow('Código de convite inválido');
    await as(MAE, `select entrar_na_familia('${novo}')`);
    expect(await as(MAE, 'select * from registros')).toHaveLength(1);
  });

  it('autor e hora vêm do servidor, mesmo que o aparelho mande outros', async () => {
    await as(MAE, `select entrar_na_familia('${codigo}')`);
    await as(MAE, `update registros set atualizado_por = '${PAI}', atualizado_em = '2000-01-01'`);
    const [row] = await as<{ atualizado_por: string; atualizado_em: Date }>(PAI, 'select * from registros');
    expect(row.atualizado_por).toBe(MAE);
    expect(row.atualizado_em.getFullYear()).toBeGreaterThan(2020);
  });

  it('ninguém leva registro para outra família, apaga de vez nem expulsa o outro', async () => {
    const outra = (await as<{ id: string }>(ESTRANHO, `select criar_familia('Outra') id`))[0].id;
    await expect(as(PAI, `update registros set familia_id = '${outra}'`)).rejects.toThrow(/row-level security/);
    await expect(as(PAI, 'delete from registros')).rejects.toThrow(/permission denied/);
    await as(MAE, `select entrar_na_familia('${codigo}')`);
    await as(MAE, `delete from membros where usuario_id = '${PAI}'`);
    expect(await as(PAI, 'select * from membros')).toHaveLength(2);
  });

  it('registro grande demais é recusado', async () => {
    await expect(as(PAI, insert(familia, '3', JSON.stringify({ x: 'a'.repeat(1_500_000) })))).rejects.toThrow(/check constraint/);
  });
});
