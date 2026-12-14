const btnModoOscuro = document.getElementById('btnModoOscuro');
const temaGuardado = localStorage.getItem('outify_tema');

if (temaGuardado === 'dark') {
    document.body.classList.add('dark-mode');
}

export function alternarTema() {
    document.body.classList.toggle('dark-mode');
    if (document.body.classList.contains('dark-mode')) {
        localStorage.setItem('outify_tema', 'dark');
    } else {
        localStorage.setItem('outify_tema', 'light');
    }
}

if (btnModoOscuro) {
    btnModoOscuro.addEventListener('click', alternarTema);
}
