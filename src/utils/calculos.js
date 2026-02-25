// ============================================
// src/utils/calculos.js - VERSAO 100% CORRIGIDA
// ============================================

function calcularEstatisticasPartida(partida, puuid) {
    console.log('📊 Calculando estatísticas...');
    
    if (!partida || !partida.players || !partida.players.all_players) {
        console.log('❌ Partida inválida');
        return null;
    }

    // Encontra o jogador na partida
    const jogador = partida.players.all_players.find(p => p.puuid === puuid);
    if (!jogador) {
        console.log('❌ Jogador não encontrado na partida');
        return null;
    }

    const metadata = partida.metadata || {};
    const stats = jogador.stats || {};
    
    // Headshots
    const headshots = stats.headshots || 0;
    const bodyshots = stats.bodyshots || 0;
    const legshots = stats.legshots || 0;
    const totalShots = headshots + bodyshots + legshots;
    
    // HS%
    const hsPercent = totalShots > 0 ? (headshots / totalShots * 100) : 0;
    
    // Dano
    const totalDamage = jogador.damage_made || 0;
    const rounds = metadata.rounds_played || 1;
    const adr = totalDamage / rounds;
    
    // KDA
    const kills = stats.kills || 0;
    const deaths = stats.deaths || 0;
    const assists = stats.assists || 0;
    const score = stats.score || 0;
    
    // Time e resultado
    const team = (jogador.team || '').toLowerCase();
    const teams = partida.teams || {};
    const venceu = teams[team]?.has_won || false;
    
    // Mapa
    let mapa = metadata.map || 'Desconhecido';
    if (typeof mapa === 'string') {
        mapa = mapa.replace('/Game/Maps/', '').replace('/', '');
    }
    
    // Data
    const gameStart = metadata.game_start;
    const dataObj = gameStart ? new Date(gameStart * 1000) : null;
    
    // Agente e imagem
    const agente = jogador.character || 'Desconhecido';
    const agentImage = jogador.assets?.agent?.small || 
                       jogador.assets?.agent?.bust || 
                       jogador.assets?.agent?.full || 
                       null;
    
    console.log('✅ Estatísticas calculadas com sucesso');
    
    return {
        venceu,
        mapa,
        modo: metadata.mode || 'Desconhecido',
        data: dataObj,
        agente,
        agentImage,
        kills,
        deaths,
        assists,
        score,
        hsPercent,
        headshots,
        bodyshots,
        legshots,
        totalDamage,
        adr,
        rounds,
        team
    };
}

function criarBarraProgresso(atual, maximo = 100, tamanho = 14) {
    if (atual <= 0) return '░'.repeat(tamanho) + ' 0%';
    if (atual > maximo) atual = maximo;
    
    const proporcao = atual / maximo;
    const preenchido = Math.floor(tamanho * proporcao);
    const vazio = tamanho - preenchido;
    
    return '█'.repeat(preenchido) + '░'.repeat(vazio) + ` ${atual}%`;
}

// 🔥 EXPORTACAO CORRETA - VERIFIQUE ISSO!
module.exports = {
    calcularEstatisticasPartida: calcularEstatisticasPartida,
    criarBarraProgresso: criarBarraProgresso
};