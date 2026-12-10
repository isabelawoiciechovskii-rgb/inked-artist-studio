// Controller da Tela 4: conversa com o tatuador
import { buscarTatuador, listarTatuadores } from "../services/tatuadorService.js";
import { listarMensagens, enviarMensagem, calcularOrcamento } from "../services/mensagemService.js";
import { mensagemHTML, inicial } from "../views/render.js";

const id = new URLSearchParams(location.search).get("id");
const tatuador = id ? await buscarTatuador(id) : (await listarTatuadores())[0];
const nome = tatuador?.UsuarioId?.nome || "Tatuador";
const caixa = document.getElementById("mensagens");

document.getElementById("avatar").textContent = inicial(nome);
document.getElementById("nome").textContent = nome;
document.getElementById("link-perfil").href = "index.html?id=" + tatuador?._id;

function desenhar() {
    const mensagens = listarMensagens(tatuador._id);
    const boasVindas = { autor: "tatuador", texto: `E aí! Aqui é ${nome}. Me conta sua ideia: tamanho, local do corpo e se é colorida.`, data: new Date().toISOString() };
    caixa.innerHTML = [boasVindas, ...mensagens].map(mensagemHTML).join("");
    caixa.scrollTop = caixa.scrollHeight;
}

function responder(texto) {
    const cm = Number((texto.match(/(\d+)\s*cm/i) || [])[1]);
    let resposta = "Show! Manda uma referência que eu desenho pra você 🖤";
    if (cm) {
        const detalhamento = /alto|muito detalh/i.test(texto) ? "alto" : /medio|médio/i.test(texto) ? "medio" : "baixo";
        const o = calcularOrcamento({ tamanhoCm: cm, detalhamento, colorida: /color/i.test(texto) });
        resposta = `Pra ${o.tamanhoCm}cm, detalhe ${o.detalhamento}${o.colorida ? ", colorida" : ""}: estimativa de R$ ${o.valorEstimado.toFixed(2)}.`;
    }
    setTimeout(() => { enviarMensagem(tatuador._id, resposta, "tatuador"); desenhar(); }, 700);
}

function enviar(texto) {
    if (!texto.trim()) return;
    enviarMensagem(tatuador._id, texto.trim());
    desenhar();
    responder(texto);
}

const campo = document.getElementById("campo-mensagem");
document.getElementById("form-mensagem").addEventListener("submit", (ev) => { ev.preventDefault(); enviar(campo.value); campo.value = ""; });
document.getElementById("atalhos").addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (b) enviar(b.textContent); });
desenhar();
