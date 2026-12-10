// Controller da Tela 3: pesquisa de perfis de tatuadores
import { pesquisarTatuadores } from "../services/tatuadorService.js";
import { resultadoHTML } from "../views/render.js";

const campo = document.getElementById("campo-busca");
const resultados = document.getElementById("resultados");

async function pesquisar() {
    const lista = await pesquisarTatuadores(campo.value);
    resultados.innerHTML = lista.length ? lista.map(resultadoHTML).join("") : `<p class="vazio">Nenhum tatuador encontrado</p>`;
}

campo.addEventListener("input", pesquisar);
document.getElementById("form-busca").addEventListener("submit", (ev) => { ev.preventDefault(); pesquisar(); });
pesquisar();
