// Camada de visualização: transforma os dados em HTML
export const inicial = (nome = "?") => nome.trim().charAt(0).toUpperCase();
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fundos = ["#e10600", "#161616", "#f3efe9", "#8f0400", "#2a2a2a"];

export function pecaHTML(p, i = 0) {
    const fundo = fundos[i % fundos.length];
    const cor = fundo === "#f3efe9" || fundo === "#e10600" ? "#0b0b0b" : "#f3efe9";
    const arte = p.imagemUrl
        ? `<img src="${esc(p.imagemUrl)}" alt="${esc(p.titulo)}" loading="lazy">`
        : `<div class="arte" style="background:${fundo};color:${cor}">${esc(p.titulo)}</div>`;
    return `<div class="peca" data-id="${esc(p._id)}">${arte}
        <div class="info"><strong>${esc(p.titulo)}</strong><small>${esc(p.estilo || "")}</small></div></div>`;
}

export function resultadoHTML(t) {
    const nome = t.UsuarioId?.nome || "Tatuador";
    return `<a class="resultado" href="index.html?id=${esc(t._id)}">
        <div class="avatar pequeno">${inicial(nome)}</div>
        <div class="dados"><strong>${esc(nome)}</strong><p>${esc(t.bio || "")}</p>
        <div>${(t.especialidafdes || []).map((e) => `<span class="tag">${esc(e)}</span>`).join("")}</div></div>
        <span class="btn">Ver perfil</span></a>`;
}

export function mensagemHTML(m) {
    const hora = new Date(m.data).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    const classe = m.autor === "tatuado" ? "enviada" : "recebida";
    return `<div class="msg ${classe}">${esc(m.texto)}<time>${hora}</time></div>`;
}
