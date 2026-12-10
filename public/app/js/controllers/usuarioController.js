// Controller da tela Perfil do usuário
import { usuarioAtual, cadastrarUsuario, atualizarPerfil, sair } from "../services/usuarioService.js";
import { inicial } from "../views/render.js";

const form = document.getElementById("form-usuario");
const cartao = document.getElementById("cartao-usuario");
const erro = document.getElementById("erro");
let editando = false;

function desenhar() {
    const usuario = usuarioAtual();
    const mostrarForm = !usuario || editando;
    form.hidden = !mostrarForm;
    cartao.hidden = mostrarForm;
    document.getElementById("campo-senha").hidden = !!usuario;
    document.getElementById("titulo-form").textContent = usuario ? "Editar perfil" : "Criar perfil";
    if (usuario && editando) {
        form.nome.value = usuario.nome || ""; form.amail.value = usuario.amail || "";
        form.tipo.value = usuario.tipo || "tatuado"; form.telefone.value = usuario.telefone || ""; form.idade.value = usuario.idade || "";
    }
    if (usuario && !editando) {
        document.getElementById("u-avatar").textContent = inicial(usuario.nome);
        document.getElementById("u-nome").textContent = usuario.nome;
        document.getElementById("u-amail").textContent = usuario.amail;
        document.getElementById("u-tipo").textContent = usuario.tipo === "tatuador" ? "Tatuador" : "Cliente (tatuado)";
        document.getElementById("u-telefone").textContent = usuario.telefone || "—";
        document.getElementById("u-idade").textContent = usuario.idade ? usuario.idade + " anos" : "—";
    }
}

form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    erro.textContent = "";
    const dados = Object.fromEntries(new FormData(form));
    dados.idade = dados.idade ? Number(dados.idade) : undefined;
    if (!dados.nome.trim() || !dados.amail.includes("@")) return (erro.textContent = "Preencha nome e um e-mail válido.");
    if (!usuarioAtual() && (dados.senha || "").length < 6) return (erro.textContent = "A senha precisa ter pelo menos 6 caracteres.");
    if (usuarioAtual()) { delete dados.senha; atualizarPerfil(dados); }
    else await cadastrarUsuario(dados);
    editando = false; form.reset(); desenhar();
});

document.getElementById("btn-editar").addEventListener("click", () => { editando = true; desenhar(); });
document.getElementById("btn-cancelar").addEventListener("click", () => { editando = false; form.reset(); desenhar(); });
document.getElementById("btn-sair").addEventListener("click", () => { sair(); desenhar(); });
desenhar();
