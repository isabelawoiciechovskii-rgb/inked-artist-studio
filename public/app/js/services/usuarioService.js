// Camada de serviço: rotas /cadastro, /login e /tatuados do back end
import { requisicao } from "../config/api.js";

const CHAVE = "usuarioLogado";

export function usuarioAtual() {
    return JSON.parse(localStorage.getItem(CHAVE) || "null");
}

function guardar(usuario) {
    localStorage.setItem(CHAVE, JSON.stringify(usuario));
    return usuario;
}

export async function cadastrarUsuario(dados) {
    // Usuario: nome, amail, senha, tipo  |  Tatuado: usuarioId, telefone, nome, idade
    const { nome, amail, senha, tipo, telefone, idade } = dados;
    let usuario;
    try {
        usuario = await requisicao("/cadastro", { method: "POST", body: JSON.stringify({ nome, amail, senha, tipo }) });
        if (tipo === "tatuado") {
            await requisicao("/tatuados", { method: "POST", body: JSON.stringify({ usuarioId: usuario._id, telefone, nome, idade }) });
        }
    } catch {
        usuario = { _id: "local-" + Date.now(), nome, amail, tipo }; // API fora do ar: perfil só no navegador
    }
    const { senha: _s, ...semSenha } = usuario;
    return guardar({ ...semSenha, telefone, idade });
}

export async function fazerLogin(email, senha) {
    const resposta = await requisicao("/login", { method: "POST", body: JSON.stringify({ email, senha }) });
    return guardar(resposta.usuario);
}

export function atualizarPerfil(dados) {
    return guardar({ ...usuarioAtual(), ...dados });
}

export function sair() {
    localStorage.removeItem(CHAVE);
}
