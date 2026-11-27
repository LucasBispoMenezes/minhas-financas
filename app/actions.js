"use server";
import { db, avancarMes } from "@/lib/db";
import { revalidatePath } from "next/cache";


export async function criarCategoria(formData) {
  const nome = formData.get("nome")?.trim();
  const tipo = formData.get("tipo");

  if (!nome) throw new Error("O nome da categoria é obrigatório.");
  if (!["receita", "essencial", "nao_essencial"].includes(tipo)) {
    throw new Error("Tipo de categoria inválido.");
  }

  try {
    db.prepare("INSERT INTO categorias (nome, tipo) VALUES (?, ?)").run(nome, tipo);
  } catch (erro) {
    if (erro.code === "SQLITE_CONSTRAINT_UNIQUE") {
      throw new Error("Já existe uma categoria com esse nome.");
    }
    throw erro;
  }

  revalidatePath("/categorias");
}

export async function excluirCategoria(formData) {
  const id = Number(formData.get("id"));

  try {
    db.prepare("DELETE FROM categorias WHERE id = ?").run(id);
  } catch (erro) {
    if (erro.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
      throw new Error("Não é possível excluir: essa categoria já está em uso.");
    }
    throw erro;
  }

  revalidatePath("/categorias");
}

// ... código anterior de categorias ...

export async function criarLancamento(formData) {
  const descricao = formData.get("descricao")?.trim();
  const valorTotal = Number(formData.get("valor"));
  const tipo = formData.get("tipo");
  const categoriaId = Number(formData.get("categoria_id"));
  const ano = Number(formData.get("ano"));
  const mes = Number(formData.get("mes"));

  // Novos campos
  const isRecorrente = formData.get("is_recorrente") === "on";
  const totalParcelasInput = Number(formData.get("total_parcelas") || 1);

  const cartao = formData.get("cartao")?.trim() || null;
  const observacao = formData.get("observacao")?.trim() || null;

  if (!descricao) throw new Error("A descrição é obrigatória.");
  if (!valorTotal || valorTotal <= 0) throw new Error("Informe um valor maior que zero.");
  if (!categoriaId) throw new Error("Selecione uma categoria.");

  // Se for recorrente, define 24 meses. Senão, usa as parcelas normais.
  const totalRegistros = isRecorrente ? 24 : totalParcelasInput;

  // Se for recorrente, o valor NÃO se divide (ex: Aluguel de 1500 é 1500 todo mês).
  // Se for parcelado, divide.
  const valorLancamento = isRecorrente ? valorTotal : (valorTotal / totalParcelasInput);

  const grupoId = (totalRegistros > 1) ? crypto.randomUUID() : null;

  const inserir = db.prepare(`
    INSERT INTO lancamentos 
    (descricao, valor, tipo, categoria_id, ano, mes, parcela_atual, total_parcelas, grupo_parcela_id, cartao, observacao)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const inserirTudo = db.transaction(() => {
    for (let i = 0; i < totalRegistros; i++) {
      const { ano: a, mes: m } = avancarMes(ano, mes, i);

      inserir.run(
        descricao,
        valorLancamento,
        tipo,
        categoriaId,
        a, m,
        i + 1,
        totalRegistros, // Salva 24 como "total_parcelas" para saber que é recorrente
        grupoId,
        cartao,
        observacao
      );
    }
  });

  inserirTudo();

  revalidatePath(`/mes/${ano}/${mes}`);
}

export async function excluirLancamento(id, excluirGrupo) {
  // Busca o lançamento para saber se ele pertence a um grupo de parcelas
  const lanc = db.prepare("SELECT * FROM lancamentos WHERE id = ?").get(id);

  if (!lanc) return;

  if (excluirGrupo && lanc.grupo_parcela_id) {
    // Apaga todas as parcelas do mesmo grupo
    db.prepare("DELETE FROM lancamentos WHERE grupo_parcela_id = ?").run(lanc.grupo_parcela_id);
  } else {
    // Apaga apenas esta
    db.prepare("DELETE FROM lancamentos WHERE id = ?").run(id);
  }

  // Atualiza a tela do mês onde o lançamento estava
  revalidatePath(`/mes/${lanc.ano}/${lanc.mes}`);
}