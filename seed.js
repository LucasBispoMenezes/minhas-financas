import { db, avancarMes } from "./lib/db.js";

// Limpa pra poder rodar várias vezes
db.exec("DELETE FROM lancamentos; DELETE FROM categorias;");

const inserirCategoria = db.prepare(
  "INSERT INTO categorias (nome, tipo) VALUES (?, ?)"
);
inserirCategoria.run("Salário", "receita");
inserirCategoria.run("Moradia", "essencial");
inserirCategoria.run("Cartão Nubank", "nao_essencial");

const salario = db.prepare("SELECT id FROM categorias WHERE nome = ?").get("Salário");
const cartao = db.prepare("SELECT id FROM categorias WHERE nome = ?").get("Cartão Nubank");

const inserirLancamento = db.prepare(`
  INSERT INTO lancamentos
  (descricao, valor, tipo, categoria_id, ano, mes,
   parcela_atual, total_parcelas, grupo_parcela_id, cartao, observacao)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

// Receita única em nov/2025
inserirLancamento.run("Salário", 5000, "receita", salario.id, 2025, 11, 1, 1, null, null, null);

// Despesa 10x R$200 em nov/2025 no cartão
const grupoId = crypto.randomUUID();
for (let i = 0; i < 10; i++) {
  const { ano, mes } = avancarMes(2025, 11, i);
  inserirLancamento.run(
    "Geladeira", 200, "despesa", cartao.id,
    ano, mes, i + 1, 10, grupoId, "Nubank", null
  );
}

// Confere o resultado
const total = db.prepare("SELECT COUNT(*) AS n FROM lancamentos").get();
console.log(`\nTotal de lançamentos: ${total.n} (esperado 11)\n`);

const lista = db.prepare(`
  SELECT descricao, valor, ano, mes, parcela_atual, total_parcelas
  FROM lancamentos
  ORDER BY ano, mes, parcela_atual
`).all();

for (const l of lista) {
  const p = l.total_parcelas > 1 ? `${l.parcela_atual}/${l.total_parcelas}` : "-";
  console.log(`${l.ano}-${String(l.mes).padStart(2, "0")} | ${l.descricao.padEnd(12)} | R$ ${l.valor.toFixed(2)} | ${p}`);
}