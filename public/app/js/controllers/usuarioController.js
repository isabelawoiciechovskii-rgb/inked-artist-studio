// Controller de perfil: autenticação e edição persistidas na API.
import { usuarioAtual, carregarUsuario, cadastrarUsuario, fazerLogin, atualizarPerfil, sair } from '../services/usuarioService.js';
import { inicial } from '../views/render.js';
const form = document.getElementById('form-usuario');
const cartao = document.getElementById('cartao-usuario');
const erro = document.getElementById('erro');
const aviso = document.getElementById('aviso');
const alternar = document.getElementById('btn-login');
let editando = false;
let login = false;
let ocupado = false;
function desenhar() {
    const usuario = usuarioAtual();
    const mostrarForm = !usuario || editando;
    form.hidden = !mostrarForm;
    cartao.hidden = mostrarForm;
    document.getElementById('campo-senha').hidden = !!usuario;
    document.getElementById('titulo-form').textContent = usuario ? 'Editar perfil' : login ? 'Entrar na conta' : 'Criar perfil';
    alternar.hidden = !!usuario;
    alternar.textContent = login ? 'Criar uma conta' : 'Já tenho conta';
    for (const name of ['nome', 'tipo', 'telefone', 'idade']) form.elements[name].closest('.campo').hidden = login && !usuario;
    form.elements.amail.readOnly = !!usuario;
    form.querySelector('[type=submit]').textContent = usuario ? 'Salvar perfil' : login ? 'Entrar' : 'Salvar perfil';
    if (usuario && editando) {
        for (const name of ['nome','amail','tipo','telefone','idade']) form.elements[name].value = usuario[name] ?? '';
    }
    if (usuario && !editando) {
        document.getElementById('u-avatar').textContent = inicial(usuario.nome);
        document.getElementById('u-nome').textContent = usuario.nome;
        document.getElementById('u-amail').textContent = usuario.amail;
        document.getElementById('u-tipo').textContent = usuario.tipo === 'tatuador' ? 'Tatuador' : 'Cliente (tatuado)';
        document.getElementById('u-telefone').textContent = usuario.telefone || '—';
        document.getElementById('u-idade').textContent = usuario.idade ? usuario.idade + ' anos' : '—';
    }
}
form.addEventListener('submit', async ev => {
    ev.preventDefault(); if (ocupado) return;
    erro.textContent = ''; aviso.textContent = '';
    const dados = Object.fromEntries(new FormData(form));
    dados.idade = dados.idade ? Number(dados.idade) : null;
    if (!dados.amail.includes('@') || (!login && !dados.nome.trim())) { erro.textContent = 'Preencha nome e um e-mail válido.'; return; }
    ocupado = true; form.querySelector('[type=submit]').disabled = true;
    try {
        if (usuarioAtual()) { delete dados.senha; await atualizarPerfil(dados); }
        else if (login) await fazerLogin(dados.amail, dados.senha);
        else {
            const resultado = await cadastrarUsuario(dados);
            aviso.textContent = resultado.mensagem;
            if (resultado.confirmarEmail) login = true;
        }
        editando = false; form.reset(); desenhar();
    } catch (e) { erro.textContent = e.message; }
    finally { ocupado = false; form.querySelector('[type=submit]').disabled = false; }
});
alternar.addEventListener('click', () => { login = !login; erro.textContent = ''; desenhar(); });
document.getElementById('btn-editar').addEventListener('click', () => { editando = true; desenhar(); });
document.getElementById('btn-cancelar').addEventListener('click', () => { editando = false; form.reset(); erro.textContent = ''; desenhar(); });
document.getElementById('btn-sair').addEventListener('click', async () => {
    try { await sair(); login = true; desenhar(); } catch(e) { window.alert(e.message); }
});
try { await carregarUsuario(); } catch(e) { if (!e.message.includes('Entre na sua conta')) erro.textContent = e.message; }
desenhar();
