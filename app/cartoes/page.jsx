import { db } from "@/lib/db";
import { formatarDinheiro } from "@/lib/format";
import { revalidatePath } from "next/cache";

export default async function CartoesPage() {
  // Busca os cartões e a soma dos lançamentos vinculados a eles (fatura geral)
  const cartoes = db.prepare(`
    SELECT 
      c.*, 
      (SELECT COALESCE(SUM(valor), 0) FROM lancamentos l WHERE l.cartao = c.nome) as fatura_total
    FROM cartoes c
    ORDER BY c.nome
  `).all();

  // Server Action inline para adicionar cartão
  async function adicionarCartao(formData) {
    "use server";
    const nome = formData.get("nome");
    const limite = Number(formData.get("limite"));
    const cor = formData.get("cor");

    db.prepare("INSERT INTO cartoes (nome, limite, cor) VALUES (?, ?, ?)").run(nome, limite, cor);
    revalidatePath("/cartoes");
  }

  return (
    <div>
      <div className="navegacao-mes">
        <h1 className="titulo">Meus Cartões</h1>
      </div>

      <div className="card" style={{ marginBottom: "24px" }}>
        <h2 style={{ fontSize: "16px", marginBottom: "16px" }}>Adicionar Cartão</h2>
        <form action={adicionarCartao} style={{ display: "flex", gap: "12px", alignItems: "flex-end", flexWrap: "wrap" }}>
          <div className="campo" style={{ flex: 1, minWidth: "200px", marginBottom: 0 }}>
            <label>Nome do Cartão</label>
            <input type="text" name="nome" required placeholder="Ex: Nubank, Inter..." />
          </div>
          <div className="campo" style={{ width: "150px", marginBottom: 0 }}>
            <label>Limite (R$)</label>
            <input type="number" name="limite" step="0.01" placeholder="5000.00" />
          </div>
          <div className="campo" style={{ width: "100px", marginBottom: 0 }}>
            <label>Cor</label>
            <input type="color" name="cor" defaultValue="#0F766E" style={{ height: "42px", padding: "4px" }} />
          </div>
          <button type="submit" className="botao botao-primario">Adicionar</button>
        </form>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
        {cartoes.map((cartao) => (
          <div key={cartao.id} className="card" style={{ borderTop: `4px solid ${cartao.cor}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontSize: "18px", fontWeight: "600" }}>{cartao.nome}</h3>
              <span style={{ fontSize: "12px", color: "var(--texto-suave)" }}>Limite: {formatarDinheiro(cartao.limite || 0)}</span>
            </div>
            <div style={{ background: "var(--superficie-alt)", padding: "12px", borderRadius: "8px" }}>
              <div style={{ fontSize: "12px", color: "var(--texto-suave)", textTransform: "uppercase", marginBottom: "4px" }}>
                Fatura Acumulada
              </div>
              <div style={{ fontSize: "22px", fontWeight: "bold", color: "var(--nao-essencial)" }}>
                {formatarDinheiro(cartao.fatura_total)}
              </div>
            </div>
          </div>
        ))}
        {cartoes.length === 0 && (
          <p style={{ color: "var(--texto-suave)" }}>Nenhum cartão cadastrado ainda.</p>
        )}
      </div>
    </div>
  );
}