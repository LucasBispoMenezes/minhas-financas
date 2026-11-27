"use client";

import { useState, useTransition } from "react";
import { excluirLancamento } from "@/app/actions";

export default function BotaoExcluir({ lancamento }) {
  const [aberto, setAberto] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [excluirGrupo, setExcluirGrupo] = useState(false);

  const temGrupo = !!lancamento.grupo_parcela_id;

  function handleExcluir() {
    startTransition(async () => {
      await excluirLancamento(lancamento.id, excluirGrupo);
      setAberto(false);
    });
  }

  return (
    <>
      <button
        onClick={() => setAberto(true)}
        className="botao botao-fantasma"
        style={{ color: "var(--erro)", padding: "4px 8px", fontSize: "12px" }}
      >
        Excluir
      </button>

      {aberto && (
        <div className="modal-fundo">
          <div className="modal" style={{ width: "400px" }}>
            <h2>Excluir lançamento?</h2>
            <p style={{ marginBottom: "16px", color: "var(--texto-suave)" }}>
              Você está prestes a excluir{" "}
              <strong>{lancamento.descricao}</strong>.
            </p>

            {temGrupo && (
              <div style={{ marginBottom: "16px" }}>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={excluirGrupo}
                    onChange={(e) => setExcluirGrupo(e.target.checked)}
                  />
                  Excluir todas as {lancamento.total_parcelas} parcelas deste
                  grupo
                </label>
              </div>
            )}

            <div className="acoes">
              <button
                type="button"
                className="botao botao-fantasma"
                onClick={() => setAberto(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="botao botao-perigo"
                onClick={handleExcluir}
                disabled={isPending}
              >
                {isPending ? "Excluindo..." : "Sim, excluir"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
