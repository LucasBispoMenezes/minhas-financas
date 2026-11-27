"use client";
import { useState } from "react";
import { formatarDinheiro } from "@/lib/format";

export default function CalculadoraPage() {
  // Estados do Formulário
  const [nomeProduto, setNomeProduto] = useState("");
  const [custoInsumos, setCustoInsumos] = useState(0);
  const [quantidade, setQuantidade] = useState(1);
  const [custoEmbalagem, setCustoEmbalagem] = useState(0);
  const [frete, setFrete] = useState(0);
  const [taxas, setTaxas] = useState(0);
  const [precoVenda, setPrecoVenda] = useState(0);

  // Cálculos baseados no Lote
  // O custo total do lote é a soma dos insumos + embalagens (que você comprou para o lote) + frete
  const custoTotalLote =
    Number(custoInsumos) +
    Number(custoEmbalagem) +
    Number(frete) +
    Number(taxas);

  // Custo por unidade (divide o custo total pelo que você produziu)
  const custoUnitario = custoTotalLote / Number(quantidade || 1);

  // Receita total se vender tudo
  const receitaTotal = Number(precoVenda) * Number(quantidade || 1);

  // Lucro
  const lucroTotal = receitaTotal - custoTotalLote;
  const lucroUnitario = lucroTotal / Number(quantidade || 1);

  // Margem
  const margem = receitaTotal > 0 ? (lucroTotal / receitaTotal) * 100 : 0;

  return (
    <div>
      <div className="navegacao-mes">
        <h1 className="titulo">Precificação de Lote</h1>
      </div>

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}
      >
        {/* FORMULÁRIO DE CUSTOS (LOTE) */}
        <div className="card">
          <h2
            style={{
              fontSize: "16px",
              marginBottom: "16px",
              color: "var(--texto-suave)",
            }}
          >
            Custos do Lote
          </h2>

          <div className="campo">
            <label>Nome do Produto / Lote</label>
            <input
              type="text"
              placeholder="Ex: Sabonete de Lavanda"
              value={nomeProduto}
              onChange={(e) => setNomeProduto(e.target.value)}
            />
          </div>

          <div className="campo">
            <label>Custo Total dos Insumos (R$)</label>
            <input
              type="number"
              step="0.01"
              value={custoInsumos}
              onChange={(e) => setCustoInsumos(e.target.value)}
            />
            <small style={{ color: "var(--texto-suave)", fontSize: "12px" }}>
              Quanto você gastou com a base, essência, corante, etc.
            </small>
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            <div className="campo" style={{ flex: 1 }}>
              <label>Embalagens (R$)</label>
              <input
                type="number"
                step="0.01"
                value={custoEmbalagem}
                onChange={(e) => setCustoEmbalagem(e.target.value)}
              />
            </div>
            <div className="campo" style={{ flex: 1 }}>
              <label>Frete (R$)</label>
              <input
                type="number"
                step="0.01"
                value={frete}
                onChange={(e) => setFrete(e.target.value)}
              />
            </div>
            <div className="campo" style={{ flex: 1 }}>
              <label>Taxas (R$)</label>
              <input
                type="number"
                step="0.01"
                value={taxas}
                onChange={(e) => setTaxas(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            <div className="campo" style={{ flex: 1 }}>
              <label>Quantidade Produzida</label>
              <input
                type="number"
                min="1"
                value={quantidade}
                onChange={(e) => setQuantidade(e.target.value)}
              />
            </div>
            <div className="campo" style={{ flex: 1 }}>
              <label>Preço de Venda (R$ un)</label>
              <input
                type="number"
                step="0.01"
                value={precoVenda}
                onChange={(e) => setPrecoVenda(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* RESULTADOS */}
        <div
          className="card"
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <h2
              style={{
                fontSize: "16px",
                marginBottom: "16px",
                color: "var(--texto-suave)",
              }}
            >
              Resultados
            </h2>

            <div style={{ marginBottom: "20px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "8px",
                }}
              >
                <span>Custo Total do Lote:</span>
                <strong className="cor-nao-essencial">
                  {formatarDinheiro(custoTotalLote)}
                </strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "8px",
                }}
              >
                <span>Custo por Unidade:</span>
                <strong>{formatarDinheiro(custoUnitario)}</strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  paddingTop: "8px",
                  borderTop: "1px solid var(--borda)",
                }}
              >
                <span style={{ fontWeight: "bold" }}>Receita Total:</span>
                <strong>{formatarDinheiro(receitaTotal)}</strong>
              </div>
            </div>

            <div
              style={{
                background: "var(--superficie-alt)",
                padding: "16px",
                borderRadius: "8px",
                marginBottom: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "8px",
                }}
              >
                <span>Lucro Total:</span>
                <strong
                  className={
                    lucroTotal >= 0 ? "cor-receita" : "cor-nao-essencial"
                  }
                  style={{ fontSize: "18px" }}
                >
                  {formatarDinheiro(lucroTotal)}
                </strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "8px",
                }}
              >
                <span>Lucro por Unidade:</span>
                <strong
                  className={
                    lucroUnitario >= 0 ? "cor-receita" : "cor-nao-essencial"
                  }
                >
                  {formatarDinheiro(lucroUnitario)}
                </strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  paddingTop: "8px",
                  borderTop: "1px solid var(--borda)",
                }}
              >
                <span style={{ fontWeight: "bold" }}>Margem de Lucro:</span>
                <strong
                  className={
                    margem >= 20
                      ? "cor-receita"
                      : margem > 0
                        ? "cor-essencial"
                        : "cor-nao-essencial"
                  }
                >
                  {margem.toFixed(1)}%
                </strong>
              </div>
            </div>

            <div
              style={{
                padding: "12px",
                borderRadius: "8px",
                textAlign: "center",
                background:
                  lucroTotal > 0
                    ? "rgba(22, 163, 74, 0.1)"
                    : "rgba(220, 38, 38, 0.1)",
                color:
                  lucroTotal > 0
                    ? "var(--receita-forte)"
                    : "var(--nao-essencial-forte)",
              }}
            >
              {custoTotalLote === 0
                ? "Insira os custos para ver a análise."
                : lucroTotal > 0
                  ? `Sucesso! Sobra ${formatarDinheiro(lucroUnitario)} por unidade.`
                  : "Atenção! O preço de venda não cobre os custos do lote."}
            </div>
          </div>

          <button
            className="botao botao-primario"
            style={{ marginTop: "16px", width: "100%" }}
            disabled={!nomeProduto || custoTotalLote === 0}
          >
            Salvar Ficha Técnica
          </button>
        </div>
      </div>
    </div>
  );
}
