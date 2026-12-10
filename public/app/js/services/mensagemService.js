// Camada de serviço da conversa.
// O back end ainda não tem rota de mensagens, então elas ficam salvas no navegador.
// O orçamento usa a regra de POST /orcamento (tatuagemRoutes.js).
const CHAVE = "mensagens_";

export function listarMensagens(tatuadorId) {
    return JSON.parse(localStorage.getItem(CHAVE + tatuadorId) || "[]");
}

export function enviarMensagem(tatuadorId, texto, autor = "tatuado") {
    const mensagens = listarMensagens(tatuadorId);
    const mensagem = { tatuadorId, autor, texto, data: new Date().toISOString() };
    mensagens.push(mensagem);
    localStorage.setItem(CHAVE + tatuadorId, JSON.stringify(mensagens));
    return mensagem;
}

// Mesma fórmula do back end: tamanhoCm * multiplicadorDetalhe * adicionalCor
export function calcularOrcamento({ tamanhoCm, detalhamento, colorida }) {
    const multiplicadorDetalhe = detalhamento === "alto" ? 2 : detalhamento === "medio" ? 1.5 : 1;
    const adicionalCor = colorida ? 1.3 : 1;
    const valorEstimado = tamanhoCm * multiplicadorDetalhe * adicionalCor;
    return { tamanhoCm, detalhamento, colorida, valorEstimado: Number(valorEstimado.toFixed(2)) };
}
