import { useCallback, useState } from "react";
import { toApiError, type FieldErrors } from "../../../lib/errors";
import { commandeService } from "../services/commandeService";
import type { CreateCommandeDTO } from "../types/CreateCommandeDTO";

export type MutationResult = { ok: true } | { ok: false; message: string };

export function useCommandeMutations() {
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
    (dto: CreateCommandeDTO) => run(() => commandeService.create(dto)),
    [run],
  );
  const update = useCallback(
    (id: number, dto: CreateCommandeDTO) =>
      run(() => commandeService.update(id, dto)),
    [run],
  );
  const remove = useCallback(
    (id: number) => run(() => commandeService.remove(id)),
    [run],
  );
  return { create, update, remove, submitting, error, fieldErrors };
}
