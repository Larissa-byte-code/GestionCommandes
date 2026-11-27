import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router";
import { ClientCreatePage } from "./features/Clients/pages/ClientCreatePage";
import { ClientEditPage } from "./features/Clients/pages/ClientEditPage";
import { ClientsPage } from "./features/Clients/pages/ClientsPage";
import { clientPaths } from "./features/Clients/paths";
import { ProduitsPage } from "./features/Produits/pages/ProduitsPage";
import {
  ProduitCreatePage,
  ProduitEditPage,
} from "./features/Produits/pages/ProduitFormPage";
import { ProduitDetailsPage } from "./features/Produits/pages/ProduitDetailsPage";
import { CommandeDetailsPage } from "./features/Commandes/pages/CommandeDetailsPage";
import { CommandeCreatePage } from "./features/Commandes/pages/CommandeCreatePage";
import { CommandeEditPage } from "./features/Commandes/pages/CommandeEditPage";
import { CommandesPage } from "./features/Commandes/pages/CommandesPage";
import { ToastProvider } from "./components/ui/Toast";

function NotFound() {
  return (
    <main>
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
      <ToastProvider>
        <Routes>
          <Route
            path="/"
            element={<Navigate to={clientPaths.list} replace />}
          />
          <Route path={clientPaths.list} element={<ClientsPage />} />
          <Route path={clientPaths.create} element={<ClientCreatePage />} />
          <Route
            path={`${clientPaths.list}/:id/edit`}
            element={<ClientEditPage />}
          />
          <Route path="*" element={<NotFound />} />
          <Route path="produits" element={<ProduitsPage />} />
          <Route path="produits/nouveau" element={<ProduitCreatePage />} />
          <Route path="produits/:id" element={<ProduitDetailsPage />} />
          <Route path="produits/:id/modifier" element={<ProduitEditPage />} />

          <Route path="commandes" element={<CommandesPage />} />
          <Route path="commandes/nouvelle" element={<CommandeCreatePage />} />
          <Route
            path="commandes/:id/modifier"
            element={<CommandeEditPage />}
          />
          <Route path="commandes/:id" element={<CommandeDetailsPage />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
