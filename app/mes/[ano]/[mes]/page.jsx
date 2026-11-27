import Link from "next/link";
import { db } from "@/lib/db";
import { listarLancamentos, obterTotais } from "@/lib/queries";
import { formatarDinheiro } from "@/lib/format";
import ModalLancamento from "@/app/components/ModalLancamento";
import BotaoExcluir from "@/app/components/BotaoExcluir";

const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export default async function MesPage({ params }) {
  // 1. Recebe os parâmetros da URL (Next 15 exige await)
  const { ano: anoStr, mes: mesStr } = await params;
  const ano = Number(anoStr);
  const mes = Number(mesStr);

  // 2. Busca os dados no banco (Server Component)
  const categorias = db.prepare("SELECT * FROM categorias ORDER BY nome").all();
  const lancamentos = listarLancamentos(ano, mes);
  const totais = obterTotais(ano, mes);

  // 3. Lógica para os botões de navegação (Mês anterior e próximo)
  const dataAtual = new Date(ano, mes - 1, 1);

  const mesAnterior = new Date(dataAtual);
  mesAnterior.setMonth(mesAnterior.getMonth() - 1);

  const mesProximo = new Date(dataAtual);
  mesProximo.setMonth(mesProximo.getMonth() + 1);

  const linkAnterior = `/mes/${mesAnterior.getFullYear()}/${mesAnterior.getMonth() + 1}`;
  const linkProximo = `/mes/${mesProximo.getFullYear()}/${mesProximo.getMonth() + 1}`;

  // 4. Link para o mês atual
  const hoje = new Date();
  const linkHoje = `/mes/${hoje.getFullYear()}/${hoje.getMonth() + 1}`;

  return (
    <div>
      {/* Cabeçalho e Navegação */}
      <div className="navegacao-mes">
        <h1 className="titulo">
          {MESES[mes - 1]} {ano}
        </h1>
        <div className="controles">
          <Link href={linkAnterior} className="botao botao-fantasma">
            ← Anterior
          </Link>
          <Link href={linkHoje} className="botao">
            Hoje
          </Link>
          <Link href={linkProximo} className="botao botao-fantasma">
            Próximo →
          </Link>
        </div>
      </div>

      {/* Cards de Totais */}
      <div className="totais">
        <div className="total-card">
          <div className="rotulo">Entradas</div>
          <div className="valor cor-receita">
            {formatarDinheiro(totais.receitas)}
          </div>
        </div>
        <div className="total-card">
          <div className="rotulo">Essenciais</div>
          <div className="valor cor-essencial">
            {formatarDinheiro(totais.essenciais)}
          </div>
        </div>
        <div className="total-card">
          <div className="rotulo">Não essenciais</div>
          <div className="valor cor-nao-essencial">
            {formatarDinheiro(totais.nao_essenciais)}
          </div>
        </div>
        <div className="total-card">
          <div className="rotulo">Sobra</div>
          <div
            className={`valor ${totais.sobra >= 0 ? "cor-sobra" : "cor-sobra-neg"}`}
          >
            {formatarDinheiro(totais.sobra)}
          </div>
        </div>
      </div>

      {/* Barra de Ações (Título da tabela + Botão Novo) */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
        }}
      >
        <h2 style={{ fontSize: "18px", fontWeight: "600" }}>Lançamentos</h2>

        {/* Passamos as categorias e o mês/ano atual para o Modal */}
        <ModalLancamento categorias={categorias} ano={ano} mes={mes} />
      </div>

      {/* Tabela de Lançamentos */}
      <div className="tabela-wrapper">
        <table className="tabela">
          <thead>
            <tr>
              <th>Descrição</th>
              <th>Valor</th>
              <th>Categoria</th>
              <th className="centro">Parcela</th>
              <th>Cartão</th>
              <th className="direita">Ações</th>
            </tr>
          </thead>
          <tbody>
            {lancamentos.length === 0 ? (
              <tr>
                <td
                  colSpan="6"
                  style={{ textAlign: "center", padding: "20px" }}
                >
                  Nenhum lançamento neste mês.
                </td>
              </tr>
            ) : (
              lancamentos.map((l) => {
                // Formatação da parcela (ex: 3/10)
                const parcela =
                  l.total_parcelas > 1 ? (
                    <span className="badge">
                      {l.parcela_atual}/{l.total_parcelas}
                    </span>
                  ) : (
                    "-"
                  );

                // Classe de cor do valor baseada no tipo
                let corValor = "";
                if (l.tipo === "receita") corValor = "cor-receita";
                else if (l.categoria_tipo === "essencial")
                  corValor = "cor-essencial";
                else if (l.categoria_tipo === "nao_essencial")
                  corValor = "cor-nao-essencial";

                return (
                  <tr key={l.id}>
                    <td>{l.descricao}</td>
                    <td className={corValor}>{formatarDinheiro(l.valor)}</td>
                    <td>{l.categoria_nome}</td>
                    <td className="centro">{parcela}</td>
                    <td>{l.cartao || "-"}</td>
                    <td className="direita">
                      <BotaoExcluir lancamento={l} />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
