// Camada de serviço: rotas /cadastro, /login e /tatuados do back end
import { requisicao } from "../config/api.js";

let usuario = null;

export function usuarioAtual() {
    return usuario;
}

function guardar(usuario) {
    return usuario;
}

export async function cadastrarUsuario(dados) {
    const resultado = await requisicao("/cadastro", { method: "POST", body: JSON.stringify(dados) });
    if (!resultado.confirmarEmail) await carregarUsuario();
    return resultado;
}

export async function fazerLogin(email, senha) {
    const resposta = await requisicao("/login", { method: "POST", body: JSON.stringify({ email, senha }) });
    await carregarUsuario();
    return resposta;
}

export async function atualizarPerfil(dados) {
    usuario = await requisicao("/usuario", { method: "PUT", body: JSON.stringify(dados) });
    return usuario;
}

export async function sair() {
    await requisicao("/logout", { method: "POST", body: "{}" });
    usuario = null;
}

export async function carregarUsuario() {
    usuario = await requisicao("/usuario");
    return usuario;
}
