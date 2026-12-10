import { ZodError } from 'zod';
import { ApiError } from './conexao.server';
import { origemPermitida } from './regras';
import { executar } from './servicos.server';
export async function atender(request: Request) {
  const headers = new Headers({ 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8' });
  try {
    if (!origemPermitida(request)) throw new ApiError(403, 'Origem da requisição não permitida.');
    const dados = await executar(request, headers);
    return Response.json(dados, { headers, status: request.method === 'POST' && /\/(cadastro|tatuadores|portfolios|mensagens)$/.test(new URL(request.url).pathname) ? 201 : 200 });
  } catch (error) {
    const status = error instanceof ApiError ? error.status : error instanceof ZodError || error instanceof SyntaxError ? 400 : 500;
    const erro = error instanceof ApiError ? error.message : status === 400 ? 'Confira os dados preenchidos.' : 'Não foi possível concluir. Tente novamente.';
    if (status === 500) console.error('INK.WALL request failed', error);
    return Response.json({ erro }, { status, headers });
  }
}
