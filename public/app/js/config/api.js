// Camada de configuração: endereço da API (boilerplate-api) e chamada HTTP base
export const API_URL = "/api/public";

export async function requisicao(rota, opcoes = {}) {
    const resposta = await fetch(API_URL + rota, {
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        ...opcoes,
    });
    const dados = await resposta.json().catch(() => ({ erro: "Serviço indisponível. Tente novamente." }));
    if (!resposta.ok) throw new Error(dados.erro || "Erro na requisição");
    return dados;
}
