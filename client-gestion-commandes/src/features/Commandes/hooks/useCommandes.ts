import { useCallback, useState } from 'react'
import { useAsync } from '../../../lib/useAsync'
import { commandeService } from '../services/commandeService'

export function useCommandes(clientId?: number) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSizeState] = useState(20)
  const { data, loading, error, reload } = useAsync(() => commandeService.list(page, pageSize, clientId), [page, pageSize, clientId])
  const setPageSize = useCallback((n: number) => { setPageSizeState(n); setPage(1) }, [])
  return { commandes: data?.items ?? [], totalCount: data?.totalCount ?? 0, loading, error, reload, page, pageSize, setPage, setPageSize }
}