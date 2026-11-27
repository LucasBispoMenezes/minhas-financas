"use client";

import { useState } from "react";
import { criarLancamento } from "@/app/actions";
import { formatarDinheiro } from "@/lib/format";

export default function ModalLancamento({ categorias, ano, mes }) {
  const [aberto, setAberto] = useState(false);
  const [tipoAtual, setTipoAtual] = useState("despesa");
  const [valor, setValor] = useState("");
  const [parcelas, setParcelas] = useState(1);
  const [isRecorrente, setIsRecorrente] = useState(false); // Novo estado

  const categoriasFiltradas = categorias.filter((c) => {
    if (tipoAtual === "receita") return c.tipo === "receita";
    return c.tipo === "essencial" || c.tipo === "nao_essencial";
  });

  const valorNumerico = parseFloat(valor) || 0;
  const qtdParcelas = parseInt(parcelas) || 1;

  // Regra de exibição do aviso
  const valorParcela = isRecorrente
    ? valorNumerico
    : valorNumerico / qtdParcelas;

  async function handleSubmit(formData) {
    try {
      await criarLancamento(formData);
      setAberto(false);
      setValor("");
      setParcelas(1);
      setIsRecorrente(false);
    } catch (erro) {
      alert(erro.message);
    }
  }

  return (
    <>
      <button className="botao botao-primario" onClick={() => setAberto(true)}>
        + Novo Lançamento
      </button>

      {aberto && (
        <div className="modal-fundo">
          <div className="modal">
            <h2>Novo Lançamento</h2>

            <form action={handleSubmit}>
              <input type="hidden" name="ano" value={ano} />
              <input type="hidden" name="mes" value={mes} />

              <div className="campo">
                <label>Descrição</label>
                <input
                  type="text"
                  name="descricao"
                  required
                  placeholder="Ex: Aluguel, Internet..."
                />
              </div>

              <div className="campo">
                <label>Valor (R$)</label>
                <input
                  type="number"
                  name="valor"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="0.00"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  alignItems: "center",
                  marginBottom: "14px",
                }}
              >
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    cursor: "pointer",
                    fontSize: "14px",
                  }}
                >
                  <input
                    type="checkbox"
                    name="is_recorrente"
                    checked={isRecorrente}
                    onChange={(e) => setIsRecorrente(e.target.checked)}
                  />
                  É um gasto recorrente? (Ex: Aluguel, Internet)
                </label>
              </div>

              {/* Campo de parcelas só aparece se NÃO for recorrente */}
              {!isRecorrente && (
                <div className="campo">
                  <label>Total de Parcelas</label>
                  <input
                    type="number"
                    name="total_parcelas"
                    min={1}
                    max={120}
                    required
                    value={parcelas}
                    onChange={(e) => setParcelas(e.target.value)}
                  />
                </div>
              )}

              {/* Aviso Dinâmico */}
              {valorNumerico > 0 && (
                <div
                  style={{
                    background: "var(--superficie-alt)",
                    padding: "8px 12px",
                    borderRadius: "var(--raio-pequeno)",
                    fontSize: "13px",
                    marginBottom: "14px",
                    color: "var(--cor-marca-escura)",
                  }}
                >
                  {isRecorrente ? (
                    <>
                      O sistema vai criar <strong>24 meses</strong> de{" "}
                      <strong>{formatarDinheiro(valorNumerico)}</strong>.
                    </>
                  ) : qtdParcelas > 1 ? (
                    <>
                      O sistema vai criar{" "}
                      <strong>{qtdParcelas} parcelas</strong> de{" "}
                      <strong>{formatarDinheiro(valorParcela)}</strong>.
                    </>
                  ) : (
                    <>
                      Lançamento único de{" "}
                      <strong>{formatarDinheiro(valorNumerico)}</strong>.
                    </>
                  )}
                </div>
              )}

              <div className="campo">
                <label>Tipo</label>
                <select
                  name="tipo"
                  value={tipoAtual}
                  onChange={(e) => setTipoAtual(e.target.value)}
                >
                  <option value="despesa">Despesa</option>
                  <option value="receita">Receita</option>
                </select>
              </div>

              <div className="campo">
                <label>Categoria</label>
                <select name="categoria_id" required>
                  <option value="">Selecione...</option>
                  {categoriasFiltradas.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="campo">
                <label>Cartão (opcional)</label>
                <input type="text" name="cartao" placeholder="Ex: Nubank" />
              </div>

              <div className="acoes">
                <button
                  type="button"
                  className="botao botao-fantasma"
                  onClick={() => setAberto(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="botao botao-primario">
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
