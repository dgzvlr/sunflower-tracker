// ============================================
// debug_imagens.js - Verificar URLs das imagens
// ============================================

const { procurarJogador, procurarRank, procurarPartidas } = require('./src/utils/api');

async function debugImagens() {
    console.log('🔍 DEBUG DE IMAGENS');
    console.log('='.repeat(50));
    
    // Buscar jogador
    const jogador = await procurarJogador('JOTTA3A', '307');
    
    if (!jogador) {
        console.log('❌ Jogador não encontrado');
        return;
    }
    
    console.log('\n📌 DADOS DO JOGADOR:');
    console.log(`Nome: ${jogador.name}#${jogador.tag}`);
    console.log(`Nível: ${jogador.account_level}`);
    
    // Verificar CARD
    console.log('\n🖼️ CARD DO JOGADOR:');
    if (jogador.card) {
        console.log('card.small:', jogador.card.small);
        console.log('card.large:', jogador.card.large);
        console.log('card.wide:', jogador.card.wide);
    } else {
        console.log('❌ Nenhum card encontrado');
    }
    
    // Buscar rank
    const rank = await procurarRank('na', 'JOTTA3A', '307');
    
    console.log('\n🏆 RANK:');
    if (rank?.current_data) {
        console.log(`Rank: ${rank.current_data.currenttierpatched}`);
        console.log('Imagens do rank:', rank.current_data.images);
    } else {
        console.log('❌ Rank não encontrado');
    }
    
    // Buscar partidas
    const partidas = await procurarPartidas('na', 'JOTTA3A', '307', 1);
    
    console.log('\n📊 PARTIDA:');
    if (partidas && partidas.length > 0) {
        const partida = partidas[0];
        
        // Encontrar jogador na partida
        const jogadorPartida = partida.players.all_players.find(p => p.puuid === jogador.puuid);
        
        if (jogadorPartida) {
            console.log('Agente:', jogadorPartida.character);
            console.log('Assets do agente:', jogadorPartida.assets);
            console.log('Team:', jogadorPartida.team);
            
            // Estatísticas
            console.log('Stats:', jogadorPartida.stats);
        }
        
        // Metadata da partida
        console.log('Mapa:', partida.metadata.map);
        console.log('Modo:', partida.metadata.mode);
    }
    
    console.log('\n' + '='.repeat(50));
}

debugImagens();