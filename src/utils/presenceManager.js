// ============================================
// src/utils/presenceManager.js - Gerencia Rich Presence do BOT
// ============================================

const { ActivityType } = require('discord.js');

async function atualizarPresence(client, dados) {
    try {
        if (!dados.emPartida) {
            // Status aguardando partida
            await client.user.setPresence({
                activities: [{
                    name: 'VALORANT',
                    type: ActivityType.Watching,
                    details: `👀 ${dados.nome || 'Alguém'}`,
                    state: '🕐 Aguardando partida...'
                }],
                status: 'idle'
            });
            return;
        }

        // Formata o nome do mapa
        let mapa = dados.mapa;
        if (typeof mapa === 'string') {
            mapa = mapa.replace('/Game/Maps/', '').replace('/', '');
        }
        
        // Calcula K/D
        const kd = dados.deaths > 0 ? (dados.kills / dados.deaths).toFixed(2) : dados.kills;
        
        // Status durante partida
        await client.user.setPresence({
            activities: [{
                name: 'VALORANT',
                type: ActivityType.Playing,
                details: `${dados.nome} • ${dados.agente}`,
                state: `🎯 ${dados.kills}/${dados.deaths}/${dados.assists} (KD: ${kd}) • 🗺️ ${mapa}`
            }],
            status: 'dnd' // Não perturbe
        });
        
    } catch (error) {
        console.error('❌ Erro ao atualizar presence:', error);
    }
}

module.exports = {
    atualizarPresence
};