import { z } from 'zod';
import { ApiError, autenticar, conexao, conferir, guardarSessao, camposDefinidos } from './conexao.server';
import { cadastroSchema, loginSchema, perfilSchema, tatuadorSchema, portfolioSchema, mensagemSchema, calcularOrcamento, podeParticipar } from './regras';

export async function executar(request: Request, headers: Headers) {
  const url = new URL(request.url);
  const partes = url.pathname.replace(/^\/api\/public\//, '').split('/');
  const recurso = partes[0]; const id = partes[1]; const method = request.method;
  const body = async () => { const text = await request.text(); if (text.length > 20000) throw new ApiError(413, 'Dados muito grandes.'); return JSON.parse(text || '{}') as unknown; };
  if (recurso === 'orcamento' && method === 'POST') return calcularOrcamento(await body());
  if (recurso === 'cadastro' && method === 'POST') {
    const dados = cadastroSchema.parse(await body());
    const { senha, amail, ...meta } = dados;
    const result = await conexao().auth.signUp({ email: amail, password: senha, options: { data: meta, emailRedirectTo: new URL('/app/perfil-usuario.html', url).href } });
    if (result.error || !result.data.user) {
      const code = result.error?.code;
      console.error('INK.WALL signup failed', code);
      if (code === 'weak_password') throw new ApiError(400, 'Essa senha é muito comum e fácil de adivinhar. Escolha outra, misturando letras, números e símbolos.');
      if (code === 'user_already_exists' || code === 'email_exists') throw new ApiError(400, 'Já existe uma conta com este e-mail. Use "Já tenho conta" para entrar.');
      if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit') throw new ApiError(429, 'Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.');
      if (code === 'email_address_invalid' || code === 'validation_failed') throw new ApiError(400, 'Este e-mail não foi aceito. Confira se está digitado corretamente.');
      throw new ApiError(400, 'Não foi possível cadastrar. Confira os dados ou tente entrar na conta existente.');
    }
    guardarSessao(headers, request, result.data.session);
    return { _id: result.data.user.id, ...meta, amail, confirmarEmail: !result.data.session, mensagem: result.data.session ? 'Perfil criado.' : 'Confira seu e-mail para confirmar o cadastro e depois entre na sua conta.' };
  }
  if (recurso === 'login' && method === 'POST') {
    const dados = loginSchema.parse(await body());
    const result = await conexao().auth.signInWithPassword({ email: dados.email, password: dados.senha });
    if (result.error?.code === 'email_not_confirmed') throw new ApiError(401, 'Seu e-mail ainda não foi confirmado. Abra o link que enviamos para a sua caixa de entrada (olhe também o spam) e depois entre de novo.');
    if (result.error || !result.data.session) throw new ApiError(401, 'E-mail ou senha incorretos.');
    guardarSessao(headers, request, result.data.session);
    return { mensagem: 'Login realizado', usuario: { _id: result.data.user.id, nome: result.data.user.user_metadata['nome'] || 'Usuário' } };
  }
  if (recurso === 'logout' && method === 'POST') {
    const { db } = await autenticar(request, headers);
    await db.auth.signOut(); guardarSessao(headers, request, null); return { mensagem: 'Você saiu da conta.' };
  }
  if ((recurso === 'tatuadores' || recurso === 'portfolios') && method === 'GET') {
    const db = conexao();
    if (recurso === 'tatuadores') {
      let query = db.from('tatuadores').select('_id,UsuarioId,bio,especialidafdes,estudio').order('created_at').limit(100);
      if (id) query = query.eq('_id', id);
      const data = conferir(await query);
      if (id && !data[0]) throw new ApiError(404, 'Tatuador não encontrado');
      return id ? data[0] : data;
    }
    let query = db.from('portfolios').select('_id,tatuadorId,titulo,descricao,imagemUrl,estilo').order('created_at').limit(100);
    if (id) query = query.eq('_id', id);
    const artist = url.searchParams.get('tatuadorId'); if (artist) query = query.eq('tatuadorId', artist);
    const data = conferir(await query);
    if (id && !data[0]) throw new ApiError(404, 'Portfólio não encontrado');
    return id ? data[0] : data;
  }
  const { db, user } = await autenticar(request, headers);
  async function perfil() {
    let data = conferir(await db.from('profiles').select('*').eq('id', user.id).maybeSingle(), true);
    if (!data) data = conferir(await db.from('profiles').insert({ id: user.id, nome: String(user.user_metadata['nome'] || 'Usuário').slice(0,100), amail: user.email || '', tipo: 'tatuado' }).select().single());
    return { _id: data.id, usuarioId: data.id, nome: data.nome, amail: user.email || data.amail, tipo: data.tipo, telefone: data.telefone, idade: data.idade };
  }
  if (recurso === 'usuario' || recurso === 'tatuados') {
    if (id && id !== user.id) throw new ApiError(403, 'Você só pode acessar seu próprio perfil.');
    if (method === 'GET') { const data = await perfil(); return recurso === 'tatuados' && !id ? [data] : data; }
    if (method === 'PUT' || (method === 'POST' && recurso === 'tatuados')) {
      const dados = perfilSchema.parse(await body());
      await perfil();
      if (dados.amail && dados.amail !== user.email) throw new ApiError(400, 'O e-mail de acesso não pode ser alterado nesta tela.');
      conferir(await db.from('profiles').update(camposDefinidos(dados)).eq('id', user.id).select().single());
      if (dados.nome) conferir(await db.from('tatuadores').update({ UsuarioId: { _id: user.id, nome: dados.nome, tipo: 'tatuador' } }).eq('owner_id', user.id), true);
      return perfil();
    }
  }
  if (recurso === 'sessao' && method === 'POST') return perfil();
  if (recurso === 'tatuadores') {
    if (method === 'POST') {
      const dados = tatuadorSchema.parse(await body()); const p = await perfil();
      return conferir(await db.from('tatuadores').insert({ ...dados, owner_id: user.id, UsuarioId: { _id: user.id, nome: p.nome, tipo: 'tatuador' } }).select().single());
    }
    if (!id) throw new ApiError(400, 'Informe o tatuador.');
    if (method === 'PUT') return conferir(await db.from('tatuadores').update(camposDefinidos(tatuadorSchema.partial().parse(await body()))).eq('_id', id).eq('owner_id', user.id).select().single());
    if (method === 'DELETE') { conferir(await db.from('tatuadores').delete().eq('_id', id).eq('owner_id', user.id).select().single()); return { mensagem: 'Tatuador removido' }; }
  }
  if (recurso === 'portfolios') {
    if (method === 'POST') return conferir(await db.from('portfolios').insert(portfolioSchema.parse(await body())).select().single());
    if (!id) throw new ApiError(400, 'Informe o portfólio.');
    if (method === 'PUT') return conferir(await db.from('portfolios').update(camposDefinidos(portfolioSchema.partial().parse(await body()))).eq('_id', id).select().single());
    if (method === 'DELETE') { conferir(await db.from('portfolios').delete().eq('_id', id).select().single()); return { mensagem: 'Portfólio removido' }; }
  }
  if (recurso === 'mensagens') {
    await perfil();
    if (method === 'GET') {
      const artist = z.string().min(1).max(100).parse(url.searchParams.get('tatuadorId'));
      let query = db.from('mensagens').select('_id,tatuadorId,clienteId,autor,texto,data').eq('tatuadorId', artist).order('data', { ascending: false }).limit(200);
      const client = url.searchParams.get('clienteId'); if (client) query = query.eq('clienteId', z.uuid().parse(client));
      return conferir(await query).reverse();
    }
    if (method === 'POST') {
      const dados = mensagemSchema.parse(await body());
      const artist = conferir(await db.from('tatuadores').select('owner_id').eq('_id', dados.tatuadorId).maybeSingle(), true);
      if (!artist) throw new ApiError(404, 'Tatuador não encontrado');
      const isArtist = artist.owner_id === user.id;
      const clienteId = isArtist ? dados.clienteId : user.id;
      if (!clienteId) throw new ApiError(400, 'Escolha a conversa do cliente.');
      if (!podeParticipar(dados.clienteId || clienteId, artist.owner_id, user.id)) throw new ApiError(403, 'Você só pode enviar mensagens na sua conversa.');
      if (!isArtist) conferir(await db.from('conversas').upsert({ tatuadorId: dados.tatuadorId, clienteId }, { onConflict: 'tatuadorId,clienteId', ignoreDuplicates: true }), true);
      return conferir(await db.from('mensagens').insert({ tatuadorId: dados.tatuadorId, clienteId, sender_id: user.id, texto: dados.texto, autor: isArtist ? 'tatuador' : 'tatuado' }).select('_id,tatuadorId,clienteId,autor,texto,data').single());
    }
  }
  throw new ApiError(404, 'Rota não encontrada');
}
