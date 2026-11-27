import { db } from "@/lib/db";
import { criarCategoria, excluirCategoria } from "@/app/actions";

export default function CategoriasPage() {
  const categorias = db.prepare("SELECT * FROM categorias ORDER BY nome").all();

  return (
    <div>
      <div className="navegacao-mes">
        <h1 className="titulo">Categorias</h1>
      </div>

      <div className="card" style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "16px", marginBottom: "16px" }}>
          Nova Categoria
        </h2>

        <form
          action={criarCategoria}
          style={{
            display: "flex",
            gap: "12px",
            alignItems: "flex-end",
            flexWrap: "wrap",
          }}
        >
          <div
            className="campo"
            style={{ flex: "1", minWidth: "200px", marginBottom: 0 }}
          >
            <label>Nome</label>
            <input
              type="text"
              name="nome"
              required
              placeholder="Ex: Supermercado"
            />
          </div>

          <div className="campo" style={{ width: "200px", marginBottom: 0 }}>
            <label>Tipo</label>
            <select name="tipo" required>
              <option value="receita">Receita</option>
              <option value="essencial">Essencial</option>
              <option value="nao_essencial">Não essencial</option>
            </select>
          </div>

          <button type="submit" className="botao botao-primario">
            Adicionar
          </button>
        </form>
      </div>

      <div className="tabela-wrapper">
        <table className="tabela">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Tipo</th>
              <th className="direita" style={{ width: "100px" }}>
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {categorias.length === 0 ? (
              <tr>
                <td
                  colSpan="3"
                  style={{ textAlign: "center", padding: "20px" }}
                >
                  Nenhuma categoria cadastrada ainda.
                </td>
              </tr>
            ) : (
              categorias.map((cat) => (
                <tr key={cat.id}>
                  <td>{cat.nome}</td>
                  <td>
                    {cat.tipo === "receita" && (
                      <span className="cor-receita">Receita</span>
                    )}
                    {cat.tipo === "essencial" && (
                      <span className="cor-essencial">Essencial</span>
                    )}
                    {cat.tipo === "nao_essencial" && (
                      <span className="cor-nao-essencial">Não essencial</span>
                    )}
                  </td>
                  <td className="direita">
                    <form action={excluirCategoria}>
                      <input type="hidden" name="id" value={cat.id} />
                      <button
                        type="submit"
                        className="botao botao-perigo"
                        style={{ padding: "4px 10px", fontSize: "12px" }}
                      >
                        Excluir
                      </button>
                    </form>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
