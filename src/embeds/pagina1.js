// ============================================
// src/embeds/pagina1.js - Visão Geral do Jogador
// ============================================

const { EmbedBuilder } = require('discord.js');
const { criarBarraProgresso } = require('../utils/calculos');

function criarPagina1(jogador, rank, estatisticas, regiao) {
    const embed = new EmbedBuilder()
        .setTitle(`🎮 ${jogador.name}#${jogador.tag}`)
        .setDescription(`📊 Nível **${jogador.account_level}** • 🌎 Região **${regiao.toUpperCase()}**`)
        .setColor(0x0F1923)
        .setTimestamp();
    
    // Card do jogador
    if (jogador.card?.wide) {
        embed.setImage(jogador.card.wide);
    }
    
    // Rank
    if (rank?.current_data) {
        const current = rank.current_data;
        const barra = criarBarraProgresso(current.ranking_in_tier || 0);
        const seta = current.mmr_change_to_last_game > 0 ? '📈' : '📉';
        
        embed.addFields({
            name: '🏆 RANK',
            value: `**${current.currenttierpatched}**\n📊 ${current.ranking_in_tier || 0} RR ${seta} ${Math.abs(current.mmr_change_to_last_game || 0)}\n🎯 Elo: ${current.elo || 0}\n\`${barra}\``,
            inline: false
        });
    }
    
    // Estatísticas gerais
    if (estatisticas?.total) {
        const t = estatisticas.total;
        embed.addFields(
            {
                name: '📊 ESTATÍSTICAS GERAIS',
                value: `🎯 **K/D:** ${t.kd.toFixed(2)}\n🔫 **HS%:** ${t.hsPercent.toFixed(1)}% (${t.headshots} hs)\n💀 **ACS Médio:** ${Math.round(t.acsMedio)}`,
                inline: true
            },
            {
                name: '⠀',
                value: `📈 **Win Rate:** ${t.winRate.toFixed(1)}% (${t.vitorias}V ${t.derrotas}D)\n⏱️ **ADR Médio:** ${t.adrMedio.toFixed(1)}\n🕒 **Partidas:** ${t.partidas}`,
                inline: true
            }
        );
    }
    
    // Rodapé
    embed.setFooter({ 
        text: '📄 Página 1/3 • Visão Geral • Dados via Henrik API',
        iconURL: 'https://i.imgur.com/9xH7qQq.png'
    });
    
    return embed;
}

module.exports = { criarPagina1 };