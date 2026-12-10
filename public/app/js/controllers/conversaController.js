// Conversa privada: sem respostas fictícias do tatuador.
import { buscarTatuador, listarTatuadores } from '../services/tatuadorService.js';
import { listarMensagens, enviarMensagem, calcularOrcamento } from '../services/mensagemService.js';
import { carregarUsuario } from '../services/usuarioService.js';
import { mensagemHTML, inicial } from '../views/render.js';
const caixa = document.getElementById('mensagens');
const campo = document.getElementById('campo-mensagem');
const erro = document.getElementById('erro-conversa');
const form = document.getElementById('form-mensagem');
const seletor = document.getElementById('clientes');
let tatuador;
let usuario;
let souTatuador = false;
let ocupado = false;
async function desenhar() {
    const mensagens = await listarMensagens(tatuador._id);
    if (souTatuador) {
        const clientes = [...new Set(mensagens.map(m => m.clienteId))];
        const selecionado = seletor.value;
        seletor.replaceChildren(...clientes.map((id, i) => {
            const option = document.createElement('option'); option.value = id; option.textContent = 'Cliente ' + (i + 1); return option;
        }));
        if (clientes.includes(selecionado)) seletor.value = selecionado;
        document.getElementById('rotulo-conversas').hidden = !clientes.length;
        campo.disabled = !clientes.length;
    }
    const lista = souTatuador ? mensagens.filter(m => m.clienteId === seletor.value) : mensagens;
    const estavaNoFim = caixa.scrollHeight - caixa.scrollTop - caixa.clientHeight < 80;
    caixa.innerHTML = lista.length ? lista.map(m => mensagemHTML(souTatuador ? { ...m, autor: m.autor === 'tatuador' ? 'tatuado' : 'tatuador' } : m)).join('') : '<p class="vazio">Nenhuma mensagem ainda.</p>';
    if (estavaNoFim) caixa.scrollTop = caixa.scrollHeight;
}
async function enviar(texto) {
    if (!texto.trim() || ocupado || !usuario) return;
    ocupado = true; erro.textContent = ''; form.querySelector('button').disabled = true;
    try {
        await enviarMensagem(tatuador._id, texto.trim(), souTatuador ? seletor.value : undefined);
        campo.value = ''; await desenhar(); caixa.scrollTop = caixa.scrollHeight;
        const cm = Number((texto.match(/(\d+)\s*cm/i) || [])[1]);
        if (cm) {
            const detalhamento = /alto|muito detalh/i.test(texto) ? 'alto' : /medio|médio/i.test(texto) ? 'medio' : 'baixo';
            const o = await calcularOrcamento({ tamanhoCm: cm, detalhamento, colorida: /color/i.test(texto) });
            document.getElementById('estimativa').textContent = `Orçamento automático: R$ ${o.valorEstimado.toFixed(2)}. Aguarde a confirmação do tatuador.`;
        }
    } catch(e) { erro.textContent = e.message; }
    finally { ocupado = false; form.querySelector('button').disabled = false; }
}
form.addEventListener('submit', ev => { ev.preventDefault(); enviar(campo.value); });
document.getElementById('atalhos').addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) enviar(b.textContent); });
seletor.addEventListener('change', () => desenhar().catch(e => { erro.textContent = e.message; }));
try {
    const id = new URLSearchParams(location.search).get('id');
    tatuador = id ? await buscarTatuador(id) : (await listarTatuadores())[0];
    if (!tatuador) throw new Error('Tatuador não encontrado.');
    const nome = tatuador.UsuarioId?.nome || 'Tatuador';
    document.getElementById('avatar').textContent = inicial(nome);
    document.getElementById('nome').textContent = nome;
    document.getElementById('link-perfil').href = 'index.html?id=' + encodeURIComponent(tatuador._id);
    usuario = await carregarUsuario();
    souTatuador = tatuador.UsuarioId?._id === usuario._id;
    await desenhar();
    const timer = setInterval(() => { if (!document.hidden && !ocupado) desenhar().catch(e => { erro.textContent = e.message; }); }, 5000);
    window.addEventListener('pagehide', () => clearInterval(timer), { once: true });
} catch(e) {
    erro.textContent = e.message;
    campo.disabled = true; form.querySelector('button').disabled = true;
    document.getElementById('atalhos').hidden = true;
    if (e.message.includes('Entre na sua conta')) caixa.innerHTML = '<p class="vazio"><a class="btn btn-vermelho" href="perfil-usuario.html">Entrar para conversar</a></p>';
}
