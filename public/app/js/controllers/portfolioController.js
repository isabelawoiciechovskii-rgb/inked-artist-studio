// Controller da Tela 2: portfólio com filtro por estilo e detalhe da peça
import { buscarTatuador, listarTatuadores } from "../services/tatuadorService.js";
import { listarPortfoliosDoTatuador } from "../services/portfolioService.js";
import { pecaHTML } from "../views/render.js";

const id = new URLSearchParams(location.search).get("id");
const tatuador = id ? await buscarTatuador(id) : (await listarTatuadores())[0];
const portfolios = tatuador ? await listarPortfoliosDoTatuador(tatuador._id) : [];
const grade = document.getElementById("grade");
const modal = document.getElementById("modal");
let estiloAtivo = "Todos";

document.getElementById("nome-tatuador").textContent = tatuador?.UsuarioId?.nome || "";
document.getElementById("link-conversa").href = "conversa.html?id=" + (tatuador?._id || "");

function desenhar() {
    const lista = estiloAtivo === "Todos" ? portfolios : portfolios.filter((p) => p.estilo === estiloAtivo);
    grade.innerHTML = lista.length ? lista.map(pecaHTML).join("") : `<p class="vazio">Nada nesse estilo</p>`;
}

const estilos = ["Todos", ...new Set(portfolios.map((p) => p.estilo).filter(Boolean))];
const filtros = document.getElementById("filtros");
filtros.innerHTML = estilos.map((e) => `<button class="${e === estiloAtivo ? "ativo" : ""}" data-estilo="${e}">${e}</button>`).join("");
filtros.addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    estiloAtivo = b.dataset.estilo;
    filtros.querySelectorAll("button").forEach((x) => x.classList.toggle("ativo", x === b));
    desenhar();
});

grade.addEventListener("click", (ev) => {
    const el = ev.target.closest(".peca"); if (!el) return;
    const i = portfolios.findIndex((p) => p._id === el.dataset.id);
    const p = portfolios[i];
    document.getElementById("modal-peca").innerHTML = pecaHTML(p, i);
    document.getElementById("modal-titulo").textContent = p.titulo;
    document.getElementById("modal-descricao").textContent = p.descricao || "";
    modal.classList.add("aberto");
});
modal.addEventListener("click", (ev) => { if (ev.target === modal || ev.target.dataset.fechar !== undefined) modal.classList.remove("aberto"); });

desenhar();
