import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router";
import { ClientCreatePage } from "./features/Clients/pages/ClientCreatePage";
import { ClientEditPage } from "./features/Clients/pages/ClientEditPage";
import { ClientsPage } from "./features/Clients/pages/ClientsPage";
import { clientPaths } from "./features/Clients/paths";

function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50">
      <h1 className="text-2xl font-bold text-slate-900">Page introuvable</h1>
      <Link
        to={clientPaths.list}
        className="text-sm font-medium text-indigo-600 hover:underline"
      >
        Retour aux clients
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to={clientPaths.list} replace />} />
        <Route path={clientPaths.list} element={<ClientsPage />} />
        <Route path={clientPaths.create} element={<ClientCreatePage />} />
        <Route
          path={`${clientPaths.list}/:id/edit`}
          element={<ClientEditPage />}
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
