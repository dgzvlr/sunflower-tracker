// ============================================
// src/embeds/index.js - Exporta todas as páginas
// ============================================

const { criarPagina1 } = require('./pagina1');
const { criarPagina2 } = require('./pagina2');
const { criarPagina3 } = require('./pagina3');

module.exports = {
    criarPagina1,
    criarPagina2,
    criarPagina3
};