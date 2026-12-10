// Camada de configuração: endereço da API (boilerplate-api) e chamada HTTP base
export const API_URL = "http://localhost:3000";

export async function requisicao(rota, opcoes = {}) {
    const resposta = await fetch(API_URL + rota, {
        headers: { "Content-Type": "application/json" },
        ...opcoes,
    });
    const dados = await resposta.json();
    if (!resposta.ok) throw new Error(dados.erro || "Erro na requisição");
    return dados;
}
