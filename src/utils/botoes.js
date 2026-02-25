// ============================================
// src/utils/botoes.js - Botões de navegação
// ============================================

const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

function criarBotoesMultiPagina(paginaAtual, totalPaginas, indicePartida, totalPartidas) {
    const row = new ActionRowBuilder();
    
    // Botão anterior página
    row.addComponents(
        new ButtonBuilder()
            .setCustomId('pagina_anterior')
            .setLabel('◀️ PÁGINA')
            .setStyle(ButtonStyle.Primary)
            .setDisabled(paginaAtual === 1)
    );
    
    // Indicador de página
    row.addComponents(
        new ButtonBuilder()
            .setCustomId('indicador_pagina')
            .setLabel(`📄 ${paginaAtual}/${totalPaginas}`)
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(true)
    );
    
    // Botão próxima página
    row.addComponents(
        new ButtonBuilder()
            .setCustomId('pagina_proxima')
            .setLabel('PRÓXIMA ▶️')
            .setStyle(ButtonStyle.Primary)
            .setDisabled(paginaAtual === totalPaginas)
    );
    
    // Se estiver na página 2, adicionar botões de navegação de partidas
    if (paginaAtual === 2) {
        row.addComponents(
            new ButtonBuilder()
                .setCustomId('partida_anterior')
                .setLabel('◀️ PARTIDA')
                .setStyle(ButtonStyle.Secondary)
                .setDisabled(indicePartida === 0),
            new ButtonBuilder()
                .setCustomId('partida_proxima')
                .setLabel('PARTIDA ▶️')
                .setStyle(ButtonStyle.Secondary)
                .setDisabled(indicePartida === totalPartidas - 1)
        );
    }
    
    return row;
}

module.exports = {
    criarBotoesMultiPagina
};