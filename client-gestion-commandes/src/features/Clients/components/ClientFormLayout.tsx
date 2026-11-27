import type { ReactNode } from "react";
import { Link } from "react-router";
import { clientPaths } from "../paths";

interface ClientFormLayoutProps {
  title: string;
  error?: string | null;
  children: ReactNode;
}

export function ClientFormLayout({
  title,
  error,
  children,
}: ClientFormLayoutProps) {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
        <Link
          to={clientPaths.list}
          className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline"
        >
          ← Retour à la liste
        </Link>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {children}
        </section>
      </div>
    </main>
  );
}
