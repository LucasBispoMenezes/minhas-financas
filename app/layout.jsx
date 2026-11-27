import Link from "next/link";
import "./globals.css";

export const metadata = {
  title: "Minhas Finanças",
  description: "Controle financeiro pessoal",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>
        <div className="layout-app">
          <aside className="sidebar">
            <div className="logo">Minhas Finanças</div>
            <Link href="/">📊 Lançamentos</Link>
            <Link href="/categorias">🏷️ Categorias</Link>
            <Link href="/cartoes">💳 Cartões</Link>
            <Link href="/investimentos">📈 Investimentos</Link>
            <Link href="/calculadora">🧮 Calculadora</Link>
          </aside>
          <main className="conteudo-principal">{children}</main>
        </div>
      </body>
    </html>
  );
}
