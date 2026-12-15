import { createClient, type Session } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }
export function conexao(token?: string) {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new ApiError(503, 'Serviço indisponível. Tente novamente.');
  return createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}), fetch: (input, init) => {
    const headers = new Headers(init?.headers);
    if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
    headers.set('apikey', key);
    return fetch(input, { ...init, headers });
  } } });
}
export function cookie(request: Request, name: string) { return (request.headers.get('cookie') || '').split(';').map(x => x.trim()).find(x => x.startsWith(name + '='))?.slice(name.length + 1); }
export function guardarSessao(headers: Headers, _request: Request, session: Session | null) {
  // A prévia roda embutida em outra página: cookies SameSite=Lax não são enviados nesse contexto, então a sessão usa SameSite=None + Partitioned.
  for (const [name, value, age] of [['ink_access', session?.access_token || '', session?.expires_in || 0], ['ink_refresh', session?.refresh_token || '', session ? 2592000 : 0]] as const) {
    headers.append('Set-Cookie', `${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
    headers.append('Set-Cookie', `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${age}`);
  }
}
export async function autenticar(request: Request, headers: Headers) {
  let token = request.headers.get('authorization')?.replace(/^Bearer /i, '') || cookie(request, 'ink_access');
  let db = conexao(token);
  let result = token ? await db.auth.getUser(token) : null;
  const refresh = cookie(request, 'ink_refresh');
  if ((!result?.data.user || result.error) && refresh) {
    const renewed = await conexao().auth.refreshSession({ refresh_token: refresh });
    if (renewed.data.session) {
      token = renewed.data.session.access_token;
      guardarSessao(headers, request, renewed.data.session);
      db = conexao(token);
      result = await db.auth.getUser(token);
    }
  }
  if (!result?.data.user || result.error) throw new ApiError(401, 'Entre na sua conta para continuar.');
  return { db, user: result.data.user };
}
type Resultado<T> = { data: T; error: { message: string; code?: string } | null };
export function conferir<T>(result: Resultado<T>, nullable: true): T;
export function conferir<T>(result: Resultado<T>): NonNullable<T>;
export function conferir<T>(result: Resultado<T>, nullable = false): T {
  if (result.error) {
    console.error('INK.WALL database error', result.error.code);
    throw new ApiError(result.error.code === '42501' ? 403 : 400, result.error.code === '42501' ? 'Você não tem permissão para esta ação.' : 'Não foi possível salvar ou consultar os dados.');
  }
  if (result.data == null && !nullable) throw new ApiError(404, 'Registro não encontrado ou sem permissão.');
  return result.data;
}

export function camposDefinidos<T extends object>(dados: T): { [K in keyof T]?: Exclude<T[K], undefined> } {
  return Object.fromEntries(Object.entries(dados).filter(([, value]) => value !== undefined)) as { [K in keyof T]?: Exclude<T[K], undefined> };
}
