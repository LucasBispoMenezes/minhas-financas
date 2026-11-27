import { db } from "@/lib/db";
import { formatarDinheiro } from "@/lib/format";
import { revalidatePath } from "next/cache";

export default async function InvestimentosPage() {
  const investimentos = db
    .prepare("SELECT * FROM investimentos ORDER BY tipo, nome")
    .all();

  const totais = {
    renda_fixa: investimentos
      .filter((i) => i.tipo === "renda_fixa")
      .reduce((acc, i) => acc + i.valor_atual, 0),
    renda_variavel: investimentos
      .filter((i) => i.tipo === "renda_variavel")
      .reduce((acc, i) => acc + i.valor_atual, 0),
    reserva: investimentos
      .filter((i) => i.tipo === "reserva")
      .reduce((acc, i) => acc + i.valor_atual, 0),
  };
  const totalGeral = totais.renda_fixa + totais.renda_variavel + totais.reserva;

  async function adicionarInvestimento(formData) {
    "use server";
    const nome = formData.get("nome");
    const tipo = formData.get("tipo");
    const valor = Number(formData.get("valor_atual"));

    db.prepare(
      "INSERT INTO investimentos (nome, tipo, valor_atual) VALUES (?, ?, ?)",
    ).run(nome, tipo, valor);
    revalidatePath("/investimentos");
  }

  return (
    <div>
      <div className="navegacao-mes">
        <h1 className="titulo">Meus Investimentos</h1>
      </div>

      {/* Cards Resumo */}
      <div className="totais" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        <div className="total-card">
          <div className="rotulo">Renda Fixa</div>
          <div className="valor cor-receita">
            {formatarDinheiro(totais.renda_fixa)}
          </div>
        </div>
        <div className="total-card">
          <div className="rotulo">Renda Variável</div>
          <div className="valor cor-essencial">
            {formatarDinheiro(totais.renda_variavel)}
          </div>
        </div>
        <div className="total-card">
          <div className="rotulo">Reserva de Emergência</div>
          <div className="valor cor-sobra">
            {formatarDinheiro(totais.reserva)}
          </div>
        </div>
        <div
          className="total-card"
          style={{ background: "var(--cor-marca)", color: "white" }}
        >
          <div className="rotulo" style={{ color: "rgba(255,255,255,0.8)" }}>
            Patrimônio Total
          </div>
          <div className="valor" style={{ color: "white" }}>
            {formatarDinheiro(totalGeral)}
          </div>
        </div>
      </div>

      {/* Formulário */}
      <div className="card" style={{ marginBottom: "24px" }}>
        <h2 style={{ fontSize: "16px", marginBottom: "16px" }}>
          Novo Aporte / Atualização
        </h2>
        <form
          action={adicionarInvestimento}
          style={{
            display: "flex",
            gap: "12px",
            alignItems: "flex-end",
            flexWrap: "wrap",
          }}
        >
          <div
            className="campo"
            style={{ flex: 1, minWidth: "200px", marginBottom: 0 }}
          >
            <label>Nome do Ativo</label>
            <input
              type="text"
              name="nome"
              required
              placeholder="Ex: Tesouro Selic, FIIs..."
            />
          </div>
          <div className="campo" style={{ width: "200px", marginBottom: 0 }}>
            <label>Categoria</label>
            <select name="tipo" required>
              <option value="renda_fixa">Renda Fixa</option>
              <option value="renda_variavel">Renda Variável</option>
              <option value="reserva">Reserva de Emergência</option>
            </select>
          </div>
          <div className="campo" style={{ width: "150px", marginBottom: 0 }}>
            <label>Valor Atual (R$)</label>
            <input
              type="number"
              name="valor_atual"
              step="0.01"
              required
              placeholder="1000.00"
            />
          </div>
          <button type="submit" className="botao botao-primario">
            Registrar
          </button>
        </form>
      </div>

      {/* Tabela */}
      <div className="tabela-wrapper">
        <table className="tabela">
          <thead>
            <tr>
              <th>Ativo</th>
              <th>Tipo</th>
              <th className="direita">Valor Atual</th>
            </tr>
          </thead>
          <tbody>
            {investimentos.map((inv) => (
              <tr key={inv.id}>
                <td>{inv.nome}</td>
                <td style={{ textTransform: "capitalize" }}>
                  {inv.tipo.replace("_", " ")}
                </td>
                <td className="direita">{formatarDinheiro(inv.valor_atual)}</td>
              </tr>
            ))}
            {investimentos.length === 0 && (
              <tr>
                <td
                  colSpan="3"
                  style={{
                    textAlign: "center",
                    padding: "20px",
                    color: "var(--texto-suave)",
                  }}
                >
                  Nenhum investimento cadastrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
