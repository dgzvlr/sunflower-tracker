const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { criarEmbedPerfil } = require('../utils/estatisticas');
const { calcularEstatisticasPartida } = require('../utils/calculos');

/**
 * Cria os botões de navegação
 * @param {number} indiceAtual - Índice atual (0-based)
 * @param {number} total - Total de partidas
 * @returns {ActionRowBuilder}
 */
function criarBotoesNavegacao(indiceAtual, total) {
    const row = new ActionRowBuilder();
    
    // Botão anterior
    row.addComponents(
        new ButtonBuilder()
            .setCustomId('partida_anterior')
            .setLabel('◀️ ANTERIOR')
            .setStyle(ButtonStyle.Primary)
            .setDisabled(indiceAtual === 0)
    );
    
    // Contador (desabilitado)
    row.addComponents(
        new ButtonBuilder()
            .setCustomId('contador')
            .setLabel(`${indiceAtual + 1}/${total}`)
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(true)
    );
    
    // Botão próximo
    row.addComponents(
        new ButtonBuilder()
            .setCustomId('partida_proxima')
            .setLabel('PRÓXIMA ▶️')
            .setStyle(ButtonStyle.Primary)
            .setDisabled(indiceAtual === total - 1)
    );
    
    return row;
}

/**
 * Manipula interações dos botões
 * @param {Object} cache - Dados em cache (jogador, rank, partidas, etc)
 */
function setupPaginacao(cache) {
    return async (interacao) => {
        if (!interacao.isButton()) return;
        
        const { customId } = interacao;
        const dados = cache.get(interacao.user.id);
        
        if (!dados || !dados.partidas || dados.partidas.length === 0) {
            await interacao.reply({ 
                content: '❌ Sessão expirada. Use /perfil novamente!', 
                ephemeral: true 
            });
            return;
        }
        
        let novoIndice = dados.indiceAtual;
        
        if (customId === 'partida_anterior') {
            novoIndice = Math.max(0, dados.indiceAtual - 1);
        } else if (customId === 'partida_proxima') {
            novoIndice = Math.min(dados.partidas.length - 1, dados.indiceAtual + 1);
        } else {
            return;
        }
        
        // Atualiza índice no cache
        dados.indiceAtual = novoIndice;
        cache.set(interacao.user.id, dados);
        
        // Calcula estatísticas da nova partida
        const stats = calcularEstatisticasPartida(
            dados.partidas[novoIndice], 
            dados.jogador.puuid
        );
        
        if (!stats) {
            await interacao.reply({ 
                content: '❌ Erro ao carregar partida', 
                ephemeral: true 
            });
            return;
        }
        
        // Cria nova embed
        const embed = criarEmbedPerfil({
            jogador: dados.jogador,
            rank: dados.rank,
            partidaAtual: stats,
            indice: novoIndice,
            total: dados.partidas.length,
            interacao
        });
        
        // Atualiza mensagem
        await interacao.update({
            embeds: [embed],
            components: [criarBotoesNavegacao(novoIndice, dados.partidas.length)]
        });
    };
}

module.exports = {
    criarBotoesNavegacao,
    setupPaginacao
};