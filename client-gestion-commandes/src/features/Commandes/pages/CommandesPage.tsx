import { useState } from 'react'
import { Link } from 'react-router'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { Pagination } from '../../../components/ui/Pagination'
import { EmptyState, ErrorState, Loading } from '../../../components/ui/StateViews'
import { useToast } from '../../../components/ui/Toast'
import { CommandeTable } from '../components/CommandeTable'
import { useCommandeMutations } from '../hooks/useCommandeMutations'
import { useCommandes } from '../hooks/useCommandes'
import type { CommandeSummary } from '../types/Commande'

export function CommandesPage() {
  const list = useCommandes()
  const mutations = useCommandeMutations()
  const toast = useToast()
  const [toDelete, setToDelete] = useState<CommandeSummary | null>(null)

  async function confirmDelete() {
    if (!toDelete) return
    const result = await mutations.remove(toDelete.id)
    if (result.ok) {
      toast.success(`Commande ${toDelete.numero} supprimÃ©e.`)
      if (list.commandes.length === 1 && list.page > 1) list.setPage(list.page - 1)
      else list.reload()
    } else {
      toast.error(result.message)
    }
    setToDelete(null)
  }

  return (
    <>
      <div className="page-head">
        <div><h1>Commandes</h1><p>Suivez les commandes de vos clients.</p></div>
        <Link className="btn btn--primary" to="/commandes/nouvelle">Nouvelle commande</Link>
      </div>
      <div className="card">
        {list.loading && list.commandes.length === 0 ? <Loading label="Chargement des commandesâ€¦" />
          : list.error ? <ErrorState message={list.error} onRetry={list.reload} />
          : list.commandes.length === 0 ? (
            <EmptyState title="Aucune commande pour le moment.">
              <Link className="btn btn--primary" to="/commandes/nouvelle">CrÃ©er la premiÃ¨re commande</Link>
            </EmptyState>
          ) : (
            <>
              <div style={{ opacity: list.loading ? 0.6 : 1 }}><CommandeTable commandes={list.commandes} onDelete={setToDelete} /></div>
              <Pagination page={list.page} pageSize={list.pageSize} totalCount={list.totalCount} onPageChange={list.setPage} onPageSizeChange={list.setPageSize} />
            </>
          )}
      </div>
      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cette commande ?"
        message={toDelete ? `La commande ${toDelete.numero} sera dÃ©finitivement supprimÃ©e.` : ''}
        loading={mutations.submitting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}