// Controller da Tela 1: perfil do tatuador
import { buscarTatuador, listarTatuadores } from "../services/tatuadorService.js";
import { listarPortfoliosDoTatuador } from "../services/portfolioService.js";
import { pecaHTML, inicial } from "../views/render.js";

const id = new URLSearchParams(location.search).get("id");
const tatuador = id ? await buscarTatuador(id) : (await listarTatuadores())[0];

if (tatuador) {
    const nome = tatuador.UsuarioId?.nome || "Tatuador";
    const portfolios = await listarPortfoliosDoTatuador(tatuador._id);
    document.title = nome + " | INK.WALL";
    document.getElementById("avatar").textContent = inicial(nome);
    document.getElementById("nome").textContent = nome;
    document.getElementById("usuario").textContent = "@" + nome.toLowerCase().replace(/\s+/g, ".");
    document.getElementById("bio").textContent = tatuador.bio || "";
    document.getElementById("estudio").textContent = tatuador.estudio ? `📍 ${tatuador.estudio.Rua}, ${tatuador.estudio.endereco}` : "";
    document.getElementById("especialidades").innerHTML = (tatuador.especialidafdes || []).map((e) => `<span class="tag">${e}</span>`).join("");
    document.getElementById("total-trabalhos").textContent = portfolios.length;
    document.getElementById("destaques").innerHTML = (tatuador.especialidafdes || []).map((e) => `<div class="destaque"><i>${inicial(e)}</i>${e}</div>`).join("");
    document.getElementById("grade").innerHTML = portfolios.length ? portfolios.map(pecaHTML).join("") : `<p class="vazio">Nenhum trabalho ainda</p>`;
    document.getElementById("link-portfolio").href = "portfolio.html?id=" + tatuador._id;
    document.getElementById("link-conversa").href = "conversa.html?id=" + tatuador._id;
} else {
    document.getElementById("nome").textContent = "Tatuador não encontrado";
}
