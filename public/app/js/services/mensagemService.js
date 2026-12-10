// Conversas privadas persistidas no servidor; orçamento segue POST /orcamento.
import { requisicao } from "../config/api.js";

export function listarMensagens(tatuadorId, clienteId) {
    const query = new URLSearchParams({ tatuadorId });
    if (clienteId) query.set("clienteId", clienteId);
    return requisicao("/mensagens?" + query);
}

export function enviarMensagem(tatuadorId, texto, clienteId) {
    return requisicao("/mensagens", { method: "POST", body: JSON.stringify({ tatuadorId, texto, ...(clienteId ? { clienteId } : {}) }) });
}

// Mesma fórmula do back end: tamanhoCm * multiplicadorDetalhe * adicionalCor
export function calcularOrcamento({ tamanhoCm, detalhamento, colorida }) {
    return requisicao("/orcamento", { method: "POST", body: JSON.stringify({ tamanhoCm, detalhamento, colorida }) });
}
