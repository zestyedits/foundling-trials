/**
 * Thin wrapper over Supabase's RPC endpoint. No SDK, no build-time env wiring.
 *
 * These two values are safe in client source by design: the publishable key only
 * grants what RLS allows, and every ft_ table has RLS on with zero policies. The
 * only way in is the security-definer functions below, and the therapist ones all
 * demand a bcrypt-checked passcode server side.
 */
const SUPABASE_URL = "https://mezymbfnjebkevjgxiyn.supabase.co";
const SUPABASE_KEY = "sb_publishable_urGJ24KJ78R5gdY5-n_LbQ_lWhfE-bc";

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
    },
    body: JSON.stringify(args),
  });

  if (!res.ok) {
    let detail = `${res.status}`;
    try {
      const body = await res.json();
      detail = body?.message || detail;
    } catch {
      /* non-JSON error body, keep the status */
    }
    throw new Error(detail);
  }

  return (await res.json()) as T;
}

export type JoinResult = { id: string; label: string; done: boolean } | null;

export type SessionRow = {
  id: string;
  code: string;
  client_label: string;
  created_at: string;
  started_at: string | null;
  completed_at: string | null;
  flagged: boolean;
  data: Record<string, any>;
};

/* ---- player ---- */

export const join = (code: string) => rpc<JoinResult>("ft_join", { p_code: code });

export const save = (id: string, patch: Record<string, unknown>) =>
  rpc<null>("ft_save", { p_id: id, p_patch: patch });

export const complete = (id: string) => rpc<null>("ft_complete", { p_id: id });

/* ---- therapist ---- */

export const adminList = (pass: string) => rpc<SessionRow[]>("ft_admin_list", { p_pass: pass });

export const adminCreate = (pass: string, label: string) =>
  rpc<{ id: string; code: string }>("ft_admin_create", { p_pass: pass, p_label: label });

export const adminDelete = (pass: string, id: string) =>
  rpc<null>("ft_admin_delete", { p_pass: pass, p_id: id });

export const adminSetPass = (pass: string, next: string) =>
  rpc<null>("ft_admin_setpass", { p_pass: pass, p_new: next });
