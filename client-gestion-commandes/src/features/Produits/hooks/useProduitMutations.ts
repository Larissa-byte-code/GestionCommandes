import { useCallback, useState } from "react";
import { toApiError, type FieldErrors } from "../../../lib/errors";
import { produitService } from "../services/produitService";
import type { CreateProduitDTO, UpdateProduitDTO } from "../types/ProduitDTO";

export type MutationResult = { ok: true } | { ok: false; message: string };

export function useProduitMutations() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const run = useCallback(
    async (action: () => Promise<void>): Promise<MutationResult> => {
      setSubmitting(true);
      setError(null);
      setFieldErrors({});
      try {
        await action();
        return { ok: true };
      } catch (e) {
        const err = toApiError(e);
        setError(err.message);
        setFieldErrors(err.fieldErrors);
        return { ok: false, message: err.message };
      } finally {
        setSubmitting(false);
      }
    },
    [],
  );

  const create = useCallback(
    (dto: CreateProduitDTO) => run(() => produitService.create(dto)),
    [run],
  );
  const update = useCallback(
    (id: number, dto: UpdateProduitDTO) =>
      run(() => produitService.update(id, dto)),
    [run],
  );
  const remove = useCallback(
    (id: number) => run(() => produitService.remove(id)),
    [run],
  );

  return { create, update, remove, submitting, error, fieldErrors };
}
