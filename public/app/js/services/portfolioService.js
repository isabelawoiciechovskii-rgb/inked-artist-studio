// Camada de serviço: conversa com as rotas /portfolios do back end
import { requisicao } from "../config/api.js";

export async function listarPortfolios() {
    return requisicao("/portfolios");
}

export async function listarPortfoliosDoTatuador(tatuadorId) {
    return requisicao("/portfolios?tatuadorId=" + encodeURIComponent(tatuadorId));
}
