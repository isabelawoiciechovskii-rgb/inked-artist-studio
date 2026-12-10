// Camada de serviço: conversa com as rotas /portfolios do back end
import { requisicao } from "../config/api.js";
import { portfoliosMock } from "./mockData.js";

export async function listarPortfolios() {
    try { return await requisicao("/portfolios"); }
    catch { return portfoliosMock; }
}

export async function listarPortfoliosDoTatuador(tatuadorId) {
    const portfolios = await listarPortfolios();
    return portfolios.filter((p) => String(p.tatuadorId?._id || p.tatuadorId) === String(tatuadorId));
}
