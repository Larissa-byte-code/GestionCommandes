import { useAsync } from '../../../lib/useAsync'
import { produitService } from '../services/produitService'

export function useProduit(id: number) {
  return useAsync(() => produitService.getById(id), [id])
}