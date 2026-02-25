// ============================================
// src/embeds/pagina3.js - Estatísticas Avançadas
// ============================================

const { EmbedBuilder } = require('discord.js');

function criarPagina3(jogador, estatisticas) {
    const embed = new EmbedBuilder()
        .setTitle(`📊 ESTATÍSTICAS AVANÇADAS`)
        .setDescription(`🎮 ${jogador.name}#${jogador.tag}`)
        .setColor(0x9B59B6)
        .setTimestamp();
    
    if (!estatisticas) {
        embed.addFields({ name: '❌', value: 'Sem dados suficientes' });
        return embed;
    }
    
    // Top 3 agentes
    const agentes = Object.entries(estatisticas.agentes || {})
        .sort((a, b) => b[1].partidas - a[1].partidas)
        .slice(0, 3);
    
    if (agentes.length > 0) {
        let agentesText = '';
        agentes.forEach(([nome, dados]) => {
            agentesText += `**${nome}** • ${dados.partidas} partidas\n`;
            agentesText += `┗ K/D: ${dados.kd.toFixed(2)} • HS%: ${dados.hsPercent.toFixed(1)}% • WR: ${dados.winRate.toFixed(0)}%\n`;
        });
        
        embed.addFields({
            name: '🤖 PERFORMANCE POR AGENTE',
            value: agentesText,
            inline: false
        });
    }
    
    // Top 3 mapas
    const mapas = Object.entries(estatisticas.mapas || {})
        .sort((a, b) => b[1].partidas - a[1].partidas)
        .slice(0, 3);
    
    if (mapas.length > 0) {
        let mapasText = '';
        mapas.forEach(([nome, dados]) => {
            mapasText += `**${nome}** • ${dados.partidas} partidas\n`;
            mapasText += `┗ K/D: ${dados.kd.toFixed(2)} • WR: ${dados.winRate.toFixed(0)}% (${dados.vitorias}V ${dados.partidas - dados.vitorias}D)\n`;
        });
        
        embed.addFields({
            name: '🗺️ PERFORMANCE POR MAPA',
            value: mapasText,
            inline: false
        });
    }
    
    // Médias por partida
    if (estatisticas.total) {
        const t = estatisticas.total;
        embed.addFields({
            name: '⏱️ MÉDIAS POR PARTIDA',
            value: `**ACS:** ${Math.round(t.acsMedio)}\n**ADR:** ${t.adrMedio.toFixed(1)}\n**Kills:** ${(t.kills / t.partidas).toFixed(1)}\n**Deaths:** ${(t.deaths / t.partidas).toFixed(1)}\n**Assists:** ${(t.assists / t.partidas).toFixed(1)}`,
            inline: false
        });
    }
    
    // Rodapé
    embed.setFooter({
        text: '📄 Página 3/3 • Estatísticas Avançadas • Dados via Henrik API',
        iconURL: 'https://i.imgur.com/9xH7qQq.png'
    });
    
    return embed;
}

module.exports = { criarPagina3 };