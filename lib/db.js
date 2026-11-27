import Database from "better-sqlite3";
import path from "node:path";

const DB_PATH = path.join(process.cwd(), "minhas-financas.db");

// Em dev, o Next recarrega módulos a cada save. Guardar a conexão
// no globalThis evita abrir um arquivo SQLite novo a cada hot reload.
const globalForDb = globalThis;

export const db =
  globalForDb.__db ??
  new Database(DB_PATH, { verbose: console.log });

if (!globalForDb.__db) {
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  criarSchema(db);
  globalForDb.__db = db;
}

function criarSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categorias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL UNIQUE,
      tipo TEXT NOT NULL CHECK (tipo IN ('receita', 'essencial', 'nao_essencial')),
      criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS lancamentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      descricao TEXT NOT NULL,
      valor REAL NOT NULL CHECK (valor > 0),
      tipo TEXT NOT NULL CHECK (tipo IN ('receita', 'despesa')),
      categoria_id INTEGER NOT NULL,
      ano INTEGER NOT NULL,
      mes INTEGER NOT NULL CHECK (mes BETWEEN 1 AND 12),
      parcela_atual INTEGER NOT NULL DEFAULT 1,
      total_parcelas INTEGER NOT NULL DEFAULT 1,
      grupo_parcela_id TEXT,
      cartao TEXT,
      observacao TEXT,
      criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (categoria_id) REFERENCES categorias(id)
    );

    CREATE INDEX IF NOT EXISTS idx_lanc_mes
      ON lancamentos (ano, mes);

          CREATE TABLE IF NOT EXISTS cartoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL UNIQUE,
      limite REAL,
      dia_fechamento INTEGER,
      dia_vencimento INTEGER,
      cor TEXT DEFAULT '#0F766E'
    );

    CREATE TABLE IF NOT EXISTS investimentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      tipo TEXT NOT NULL CHECK (tipo IN ('renda_fixa', 'renda_variavel', 'reserva')),
      valor_atual REAL NOT NULL,
      instituicao TEXT
    );

        CREATE TABLE IF NOT EXISTS produtos_precificacao (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      custo_insumos REAL NOT NULL,
      quantidade_produzida INTEGER NOT NULL,
      custo_embalagem REAL DEFAULT 0,
      frete REAL DEFAULT 0,
      taxas REAL DEFAULT 0,
      preco_venda_estimado REAL NOT NULL
    );
  `
  );


}

// Helper que vai ser usado pelas Server Actions (Etapa 5)
export function avancarMes(ano, mes, delta) {
  const total = ano * 12 + (mes - 1) + delta;
  return { ano: Math.floor(total / 12), mes: (total % 12) + 1 };
}