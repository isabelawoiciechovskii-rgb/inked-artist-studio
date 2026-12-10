import { describe, expect, it } from 'vitest';
import { calcularOrcamento, cadastroSchema, origemPermitida, podeParticipar } from '@/backend/regras';
describe('Regras do back end original', () => {
  it('10cm com detalhe médio custa 15', () => { expect(calcularOrcamento({ tamanhoCm: 10, detalhamento: 'medio', colorida: false }).valorEstimado).toBe(15); });
  it('15cm colorida com detalhe alto custa 39', () => { expect(calcularOrcamento({ tamanhoCm: 15, detalhamento: 'alto', colorida: true }).valorEstimado).toBe(39); });
  it('detalhe baixo sem cor mantém valor por tamanho', () => { expect(calcularOrcamento({ tamanhoCm: 8, detalhamento: 'baixo', colorida: false }).valorEstimado).toBe(8); });
  it('rejeita tamanho zero e detalhe inválido', () => { expect(() => calcularOrcamento({ tamanhoCm: 0, detalhamento: 'medio', colorida: false })).toThrow(); expect(() => calcularOrcamento({ tamanhoCm: 10, detalhamento: 'extra', colorida: false })).toThrow(); });
  it('mantém amail e senha de pelo menos seis caracteres', () => { const data = { nome: 'Ingrid', amail: 'ingrid@example.com', senha: '123456', tipo: 'tatuado' }; expect(cadastroSchema.parse(data).amail).toBe(data.amail); expect(cadastroSchema.safeParse({ ...data, senha: '12345' }).success).toBe(false); });
  it('aceita somente os dois tipos do model', () => { expect(cadastroSchema.safeParse({ nome: 'Ingrid', amail: 'ingrid@example.com', senha: '123456', tipo: 'admin' }).success).toBe(false); });
  it('bloqueia alterações vindas de outro site', () => { expect(origemPermitida(new Request('https://ink.example/api/public/usuario', { method: 'PUT', headers: { origin: 'https://evil.example' } }))).toBe(false); expect(origemPermitida(new Request('https://ink.example/api/public/usuario', { method: 'PUT', headers: { origin: 'https://ink.example' } }))).toBe(true); });
  it('mantém conversas restritas aos dois participantes', () => { expect(podeParticipar('cliente', 'artista', 'cliente')).toBe(true); expect(podeParticipar('cliente', 'artista', 'artista')).toBe(true); expect(podeParticipar('cliente', 'artista', 'terceiro')).toBe(false); });
});
