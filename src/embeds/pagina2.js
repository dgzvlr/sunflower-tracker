// ============================================
// src/embeds/pagina2.js - COM IMAGEM DO MAPA
// ============================================

const { EmbedBuilder } = require('discord.js');
const { getMapImageUrl } = require('../utils/images');  // ← IMPORTAR FUNÇÃO

function criarPagina2(jogador, stats, indice, total) {
    const embed = new EmbedBuilder()
        .setTitle(`🎮 ${jogador.name}#${jogador.tag}`)
        .setColor(stats.venceu ? 0x2ECC71 : 0xFF4654)
        .setTimestamp();
    
    // AUTHOR com agente (aparece no topo com ícone)
    if (stats.agentImage) {
        embed.setAuthor({
            name: `${stats.agente} • ${stats.kills}/${stats.deaths}/${stats.assists}`,
            iconURL: stats.agentImage
        });
    }
    
    // ============================================
    // 🆕 IMAGEM DO MAPA - no espaço em branco!
    // ============================================
    const mapImageUrl = getMapImageUrl(stats.mapa, 'splash');  // Pega imagem do mapa
    if (mapImageUrl) {
        embed.setImage(mapImageUrl);  // Coloca a imagem no espaço principal
    }
    
    // Data e resultado
    const dataStr = stats.data 
        ? stats.data.toLocaleString('pt-BR', { 
            day: '2-digit', 
            month: '2-digit', 
            hour: '2-digit', 
            minute: '2-digit' 
          })
        : 'Data desconhecida';
    
    embed.addFields(
        {
            name: `📅 PARTIDA ${indice + 1}/${total}`,
            value: `**${dataStr}**\n${stats.venceu ? '✅ VITÓRIA' : '❌ DERROTA'}`,
            inline: false
        },
        {
            name: '🗺️ MAPA',
            value: `**${stats.mapa}**\n${stats.modo}`,
            inline: true
        },
        {
            name: '📊 DESEMPENHO',
            value: `**ACS:** ${stats.score}\n**ADR:** ${stats.adr.toFixed(1)}`,
            inline: true
        }
    );
    
    // HS% com barra visual
    const hsBarra = '█'.repeat(Math.floor(stats.hsPercent / 10)) + '░'.repeat(10 - Math.floor(stats.hsPercent / 10));
    
    embed.addFields({
        name: '🔫 HEADSHOTS',
        value: `**${stats.hsPercent.toFixed(1)}%** (${stats.headshots} hs)\n\`${hsBarra}\``,
        inline: false
    });
    
    // Distribuição de dano
    const totalShots = stats.headshots + stats.bodyshots + stats.legshots;
    const hsP = totalShots > 0 ? ((stats.headshots / totalShots) * 100).toFixed(1) : 0;
    const bodyP = totalShots > 0 ? ((stats.bodyshots / totalShots) * 100).toFixed(1) : 0;
    const legP = totalShots > 0 ? ((stats.legshots / totalShots) * 100).toFixed(1) : 0;
    
    embed.addFields({
        name: '💥 DISTRIBUIÇÃO DE DANO',
        value: `🎯 Head: ${hsP}% (${stats.headshots})\n👕 Body: ${bodyP}% (${stats.bodyshots})\n🦵 Leg: ${legP}% (${stats.legshots})`,
        inline: false
    });
    
    // Rodapé
    embed.setFooter({
        text: `📄 Página 2/3 • Detalhes da Partida • Dados via Henrik API`,
        iconURL: 'https://i.imgur.com/9xH7qQq.png'
    });
    
    return embed;
}

module.exports = { criarPagina2 };