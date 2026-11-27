import { redirect } from "next/navigation";

export default function Home() {
  const hoje = new Date();
  redirect(`/mes/${hoje.getFullYear()}/${hoje.getMonth() + 1}`);
}
