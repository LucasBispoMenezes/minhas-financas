import { db } from "./db";

// Busca os lançamentos de um mês específico
export function listarLancamentos(ano, mes) {
  return db.prepare(`
    SELECT 
      l.*, 
      c.nome as categoria_nome, 
      c.tipo as categoria_tipo
    FROM lancamentos l
    JOIN categorias c ON c.id = l.categoria_id
    WHERE l.ano = ? AND l.mes = ?
    ORDER BY l.tipo DESC, c.tipo, l.descricao
  `).all(ano, mes);
}

// Calcula os totais do mês
export function obterTotais(ano, mes) {
  const row = db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN l.tipo = 'receita' THEN l.valor ELSE 0 END), 0) as receitas,
      COALESCE(SUM(CASE WHEN l.tipo = 'despesa' AND c.tipo = 'essencial' THEN l.valor ELSE 0 END), 0) as essenciais,
      COALESCE(SUM(CASE WHEN l.tipo = 'despesa' AND c.tipo = 'nao_essencial' THEN l.valor ELSE 0 END), 0) as nao_essenciais
    FROM lancamentos l
    JOIN categorias c ON c.id = l.categoria_id
    WHERE l.ano = ? AND l.mes = ?
  `).get(ano, mes);

  return {
    receitas: row.receitas,
    essenciais: row.essenciais,
    nao_essenciais: row.nao_essenciais,
    sobra: row.receitas - row.essenciais - row.nao_essenciais
  };
}