// ============================================
// src/utils/estatisticas.js - Estatísticas agregadas
// ============================================

function calcularEstatisticasGerais(partidas, puuid) {
    if (!partidas || partidas.length === 0) return null;
    
    let total = {
        kills: 0, deaths: 0, assists: 0,
        headshots: 0, bodyshots: 0, legshots: 0,
        score: 0, vitorias: 0, derrotas: 0,
        totalDamage: 0, rounds: 0
    };
    
    // Estatísticas por agente
    const agentes = {};
    const mapas = {};
    
    partidas.forEach(partida => {
        // Encontra o jogador na partida
        const jogador = partida.players?.all_players?.find(p => p.puuid === puuid);
        if (!jogador) return;
        
        const metadata = partida.metadata || {};
        const stats = jogador.stats || {};
        const team = (jogador.team || '').toLowerCase();
        const venceu = partida.teams?.[team]?.has_won || false;
        
        // Dados da partida
        const kills = stats.kills || 0;
        const deaths = stats.deaths || 0;
        const assists = stats.assists || 0;
        const headshots = stats.headshots || 0;
        const bodyshots = stats.bodyshots || 0;
        const legshots = stats.legshots || 0;
        const score = stats.score || 0;
        const damage = jogador.damage_made || 0;
        const rounds = metadata.rounds_played || 1;
        
        // Totais
        total.kills += kills;
        total.deaths += deaths;
        total.assists += assists;
        total.headshots += headshots;
        total.bodyshots += bodyshots;
        total.legshots += legshots;
        total.score += score;
        total.totalDamage += damage;
        total.rounds += rounds;
        
        if (venceu) total.vitorias++;
        else total.derrotas++;
        
        // Estatísticas por agente
        const agente = jogador.character || 'Desconhecido';
        if (!agentes[agente]) {
            agentes[agente] = {
                partidas: 0, vitorias: 0,
                kills: 0, deaths: 0, assists: 0,
                headshots: 0, totalShots: 0,
                score: 0, damage: 0, rounds: 0
            };
        }
        
        const a = agentes[agente];
        a.partidas++;
        if (venceu) a.vitorias++;
        a.kills += kills;
        a.deaths += deaths;
        a.assists += assists;
        a.headshots += headshots;
        a.totalShots += (headshots + bodyshots + legshots);
        a.score += score;
        a.damage += damage;
        a.rounds += rounds;
        
        // Estatísticas por mapa
        let mapa = metadata.map || 'Desconhecido';
        if (typeof mapa === 'string') {
            mapa = mapa.replace('/Game/Maps/', '').replace('/', '');
        }
        
        if (!mapas[mapa]) {
            mapas[mapa] = {
                partidas: 0, vitorias: 0,
                kills: 0, deaths: 0
            };
        }
        
        const m = mapas[mapa];
        m.partidas++;
        if (venceu) m.vitorias++;
        m.kills += kills;
        m.deaths += deaths;
    });
    
    // Calcular médias
    const totalPartidas = total.vitorias + total.derrotas;
    const kd = total.deaths > 0 ? (total.kills / total.deaths) : total.kills;
    const hsPercent = (total.headshots + total.bodyshots + total.legshots) > 0 
        ? (total.headshots / (total.headshots + total.bodyshots + total.legshots) * 100) 
        : 0;
    const acsMedio = totalPartidas > 0 ? (total.score / totalPartidas) : 0;
    const adrMedio = total.rounds > 0 ? (total.totalDamage / total.rounds) : 0;
    const winRate = totalPartidas > 0 ? (total.vitorias / totalPartidas * 100) : 0;
    
    // Calcular estatísticas por agente
    Object.values(agentes).forEach(a => {
        a.kd = a.deaths > 0 ? (a.kills / a.deaths) : a.kills;
        a.hsPercent = a.totalShots > 0 ? (a.headshots / a.totalShots * 100) : 0;
        a.winRate = a.partidas > 0 ? (a.vitorias / a.partidas * 100) : 0;
        a.acsMedio = a.partidas > 0 ? (a.score / a.partidas) : 0;
        a.adrMedio = a.rounds > 0 ? (a.damage / a.rounds) : 0;
    });
    
    // Calcular estatísticas por mapa
    Object.values(mapas).forEach(m => {
        m.kd = m.deaths > 0 ? (m.kills / m.deaths) : m.kills;
        m.winRate = m.partidas > 0 ? (m.vitorias / m.partidas * 100) : 0;
    });
    
    return {
        total: {
            ...total,
            partidas: totalPartidas,
            kd,
            hsPercent,
            acsMedio,
            adrMedio,
            winRate
        },
        agentes,
        mapas
    };
}

module.exports = {
    calcularEstatisticasGerais
};