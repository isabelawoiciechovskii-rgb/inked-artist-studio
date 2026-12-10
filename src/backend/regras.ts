import { z } from 'zod';
export const cadastroSchema = z.object({ nome: z.string().trim().min(1).max(100), amail: z.email().max(254), senha: z.string().min(6).max(128), tipo: z.enum(['tatuado', 'tatuador']), telefone: z.string().max(30).default(''), idade: z.number().int().min(18).max(120).nullable().optional() });
export const perfilSchema = cadastroSchema.omit({ senha: true }).partial();
export const loginSchema = z.object({ email: z.email().max(254), senha: z.string().min(1).max(128) });
export const orcamentoSchema = z.object({ tamanhoCm: z.number().positive().max(200), detalhamento: z.enum(['baixo', 'medio', 'alto']), colorida: z.boolean() });
export function calcularOrcamento(input: unknown) {
  const dados = orcamentoSchema.parse(input);
  const multiplicadorDetalhe = dados.detalhamento === 'alto' ? 2 : dados.detalhamento === 'medio' ? 1.5 : 1;
  return { ...dados, valorEstimado: Number((dados.tamanhoCm * multiplicadorDetalhe * (dados.colorida ? 1.3 : 1)).toFixed(2)) };
}
export function origemPermitida(request: Request) {
  return ['GET', 'HEAD'].includes(request.method) || request.headers.get('origin') === new URL(request.url).origin;
}
export const tatuadorSchema = z.object({ bio: z.string().max(3000).default(''), especialidafdes: z.array(z.string().min(1).max(80)).max(30).default([]), estudio: z.object({ endereco: z.number().optional(), Rua: z.string().max(200).optional(), latitude: z.number().min(-90).max(90).optional(), longitude: z.number().min(-180).max(180).optional() }).default({}) });
export const portfolioSchema = z.object({ tatuadorId: z.string().min(1).max(100), titulo: z.string().trim().min(1).max(200), descricao: z.string().max(4000).default(''), imagemUrl: z.url().max(2000).refine(url => url.startsWith('https://'), 'A imagem precisa usar HTTPS.'), estilo: z.string().max(80).default('') });
export const mensagemSchema = z.object({ tatuadorId: z.string().min(1).max(100), clienteId: z.uuid().optional(), texto: z.string().trim().min(1).max(4000) });
export function podeParticipar(clienteId: string, ownerId: string | null, userId: string) { return clienteId === userId || ownerId === userId; }
