import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TaskFlow | Seu trabalho em ordem",
  description: "Organize tarefas, prioridades e prazos em um só lugar.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            document.documentElement.dataset.theme = localStorage.getItem("taskflow-theme") === "dark" ? "dark" : "light";
          }
          catch {
            document.documentElement.dataset.theme = "light";
          }
        ` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
