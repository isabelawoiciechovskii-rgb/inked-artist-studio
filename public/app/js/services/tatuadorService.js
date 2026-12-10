// Camada de serviço: conversa com as rotas /tatuadores do back end
import { requisicao } from "../config/api.js";
import { tatuadoresMock } from "./mockData.js";

export async function listarTatuadores() {
    try { return await requisicao("/tatuadores"); }
    catch { return tatuadoresMock; }
}

export async function buscarTatuador(id) {
    try { return await requisicao("/tatuadores/" + id); }
    catch { return tatuadoresMock.find((t) => t._id === id) || null; }
}

// Pesquisa pelo nome, especialidade ou rua do estúdio
export async function pesquisarTatuadores(termo) {
    const tatuadores = await listarTatuadores();
    const t = termo.trim().toLowerCase();
    if (!t) return tatuadores;
    return tatuadores.filter((tatuador) => {
        const nome = tatuador.UsuarioId?.nome || "";
        const texto = [nome, ...(tatuador.especialidafdes || []), tatuador.estudio?.Rua || ""].join(" ");
        return texto.toLowerCase().includes(t);
    });
}
