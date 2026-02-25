// ============================================
// src/commands/live.js - Monitor de partidas ao vivo
// ============================================

const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { procurarPartidas } = require('../utils/api');
const { calcularEstatisticasPartida } = require('../utils/calculos');
const { atualizarPresence } = require('../utils/presenceManager');

const monitoramentos = new Map();

// Cores para os embeds
const CORES = {
    VITORIA: 0x2ECC71,
    DERROTA: 0xFF4654,
    AGUARDANDO: 0x0F1923,
    LIVE: 0x9B59B6
};

function criarEmbedNovaPartida(jogador, partida, stats) {
    const metadata = partida.metadata;
    const dataInicio = new Date(metadata.game_start * 1000);
    
    // Formata o mapa
    let mapa = metadata.map;
    if (typeof mapa === 'string') {
        mapa = mapa.replace('/Game/Maps/', '').replace('/', '');
    }
    
    // Cria barra de progresso visual para HS%
    const hsPercent = stats.hsPercent || 0;
    const hsBarra = '█'.repeat(Math.floor(hsPercent / 10)) + '░'.repeat(10 - Math.floor(hsPercent / 10));
    
    const embed = new EmbedBuilder()
        .setTitle(`🎮 NOVA PARTIDA DETECTADA - ${jogador.nome}#${jogador.tag}`)
        .setDescription(`${stats.venceu ? '✅' : '❌'} **${stats.agente}** em **${mapa}**`)
        .setColor(stats.venceu ? CORES.VITORIA : CORES.DERROTA)
        .addFields(
            { name: '🕒 Início', value: `<t:${metadata.game_start}:R>`, inline: true },
            { name: '🗺️ Mapa', value: mapa, inline: true },
            { name: '🤖 Agente', value: stats.agente, inline: true },
            { name: '📊 KDA', value: `**${stats.kills}/${stats.deaths}/${stats.assists}**`, inline: true },
            { name: '🎯 ACS', value: `${stats.score}`, inline: true },
            { name: '📈 ADR', value: `${stats.adr.toFixed(1)}`, inline: true },
            { name: '🔫 Headshots', value: `**${stats.hsPercent.toFixed(1)}%** (${stats.headshots} hs)\n\`${hsBarra}\``, inline: false }
        )
        .setFooter({ text: `Monitoramento a cada 30s • ID: ${metadata.matchid.substring(0, 8)}` })
        .setTimestamp();
    
    return embed;
}

function criarEmbedResumoPartida(jogador, partida, stats, statsAnterior) {
    const metadata = partida.metadata;
    const dataFim = new Date(metadata.game_start * 1000 + (metadata.game_length * 1000));
    const duracaoMin = Math.floor(metadata.game_length / 60);
    const duracaoSeg = metadata.game_length % 60;
    
    // Formata o mapa
    let mapa = metadata.map;
    if (typeof mapa === 'string') {
        mapa = mapa.replace('/Game/Maps/', '').replace('/', '');
    }
    
    // Calcula diferença da partida anterior
    let diffKills = 0, diffDeaths = 0, diffAssists = 0;
    let comparacao = '';
    
    if (statsAnterior) {
        diffKills = stats.kills - statsAnterior.kills;
        diffDeaths = stats.deaths - statsAnterior.deaths;
        diffAssists = stats.assists - statsAnterior.assists;
        
        const killsEmoji = diffKills > 0 ? '📈' : (diffKills < 0 ? '📉' : '➡️');
        const deathsEmoji = diffDeaths > 0 ? '📈' : (diffDeaths < 0 ? '📉' : '➡️');
        
        comparacao = `\n\n**📊 Comparado à última partida:**\n${killsEmoji} Kills: ${diffKills > 0 ? '+' : ''}${diffKills}\n${deathsEmoji} Deaths: ${diffDeaths > 0 ? '+' : ''}${diffDeaths}`;
    }
    
    // Cria barra de progresso visual para HS%
    const hsPercent = stats.hsPercent || 0;
    const hsBarra = '█'.repeat(Math.floor(hsPercent / 10)) + '░'.repeat(10 - Math.floor(hsPercent / 10));
    
    const embed = new EmbedBuilder()
        .setTitle(`📊 PARTIDA FINALIZADA - ${jogador.nome}#${jogador.tag}`)
        .setDescription(`${stats.venceu ? '✅ **VITÓRIA**' : '❌ **DERROTA**'} em **${mapa}**`)
        .setColor(stats.venceu ? CORES.VITORIA : CORES.DERROTA)
        .addFields(
            { name: '⏱️ Duração', value: `${duracaoMin}:${duracaoSeg.toString().padStart(2, '0')}`, inline: true },
            { name: '🗺️ Mapa', value: mapa, inline: true },
            { name: '🤖 Agente', value: stats.agente, inline: true },
            { name: '📊 KDA', value: `**${stats.kills}/${stats.deaths}/${stats.assists}**`, inline: true },
            { name: '🎯 ACS', value: `${stats.score}`, inline: true },
            { name: '📈 ADR', value: `${stats.adr.toFixed(1)}`, inline: true },
            { name: '🔫 Headshots', value: `**${stats.hsPercent.toFixed(1)}%** (${stats.headshots} hs)\n\`${hsBarra}\``, inline: false }
        )
        .setFooter({ text: `Fim da partida • Monitoramento contínuo` })
        .setTimestamp(dataFim);
    
    return embed;
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('live')
        .setDescription('🎮 Monitora partidas ao vivo (atualiza a cada 30s)')
        .addStringOption(option =>
            option.setName('nome')
                .setDescription('Nome do jogador')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('tag')
                .setDescription('Tag do jogador')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('regiao')
                .setDescription('Região')
                .setRequired(false)
                .addChoices(
                    { name: 'América do Norte', value: 'na' },
                    { name: 'Brasil', value: 'br' },
                    { name: 'Europa', value: 'eu' },
                    { name: 'Ásia Pacífico', value: 'ap' },
                    { name: 'Coreia', value: 'kr' }
                ))
        .addBooleanOption(option =>
            option.setName('silencioso')
                .setDescription('Apenas atualiza o Rich Presence, sem notificações no chat')
                .setRequired(false)),

    async execute(interaction) {
        const nome = interaction.options.getString('nome');
        const tag = interaction.options.getString('tag');
        const regiao = interaction.options.getString('regiao') || 'na';
        const silencioso = interaction.options.getBoolean('silencioso') || false;
        
        const chave = `${nome}#${tag}`;
        
        // Verifica se já está monitorando
        if (monitoramentos.has(chave)) {
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('parar_monitoramento')
                        .setLabel('🛑 PARAR MONITORAMENTO')
                        .setStyle(ButtonStyle.Danger)
                );
            
            return interaction.reply({ 
                content: `❌ **${chave}** já está sendo monitorado!`,
                components: [row],
                ephemeral: true 
            });
        }

        await interaction.deferReply();

        try {
            // Busca as últimas 2 partidas para comparação
            const partidas = await procurarPartidas(regiao, nome, tag, 2);
            
            if (!partidas || partidas.length === 0) {
                return interaction.editReply(`❌ Nenhuma partida encontrada para **${chave}**`);
            }

            // Encontra o jogador na última partida
            const ultimaPartida = partidas[0];
            const jogador = ultimaPartida.players.all_players.find(p => 
                p.name.toLowerCase() === nome.toLowerCase() && 
                p.tag.toLowerCase() === tag.toLowerCase()
            );

            if (!jogador) {
                return interaction.editReply(`❌ Jogador não encontrado nas partidas`);
            }

            // Calcula estatísticas da última partida
            const stats = calcularEstatisticasPartida(ultimaPartida, jogador.puuid);
            
            // Se tiver segunda partida, calcula para comparação
            let statsAnterior = null;
            if (partidas.length > 1) {
                const partidaAnterior = partidas[1];
                const jogadorAnterior = partidaAnterior.players.all_players.find(p => p.puuid === jogador.puuid);
                if (jogadorAnterior) {
                    statsAnterior = calcularEstatisticasPartida(partidaAnterior, jogador.puuid);
                }
            }

            // Cria embed de confirmação
            const metadata = ultimaPartida.metadata;
            const dataUltima = new Date(metadata.game_start * 1000);
            
            let mapa = metadata.map;
            if (typeof mapa === 'string') {
                mapa = mapa.replace('/Game/Maps/', '').replace('/', '');
            }

            const embedConfirmacao = new EmbedBuilder()
                .setTitle(`🎮 LIVE MONITOR - ${chave}`)
                .setDescription(`✅ Monitoramento iniciado com sucesso!\n${silencioso ? '🔇 Modo silencioso: apenas Rich Presence' : '🔔 Notificações ativas no chat'}`)
                .setColor(CORES.LIVE)
                .addFields(
                    { name: '🕒 Intervalo', value: '30s', inline: true },
                    { name: '🌎 Região', value: regiao.toUpperCase(), inline: true },
                    { name: '🆔 PUUID', value: `\`${jogador.puuid.substring(0, 8)}...\``, inline: true },
                    { name: '📊 Última partida', value: `${mapa} - <t:${metadata.game_start}:R>`, inline: false },
                    { name: '🤖 Agente', value: stats.agente, inline: true },
                    { name: '📈 KDA', value: `${stats.kills}/${stats.deaths}/${stats.assists}`, inline: true }
                )
                .setFooter({ text: 'O Rich Presence do bot será atualizado automaticamente' })
                .setTimestamp();

            await interaction.editReply({ embeds: [embedConfirmacao] });

            // Inicia monitoramento
            let ultimoMatchId = ultimaPartida.metadata.matchid;
            let ultimasStats = stats;
            let partidaAtiva = null;
            let partidaAtivaInicio = null;
            let avisoEnviado = false;

            // Salva no mapa de monitoramentos
            monitoramentos.set(chave, {
                ativo: true,
                regiao,
                nome,
                tag,
                puuid: jogador.puuid,
                ultimoMatchId,
                ultimasStats,
                partidaAtiva,
                partidaAtivaInicio,
                avisoEnviado,
                canalId: interaction.channelId,
                silencioso,
                interaction
            });

            // Atualiza Rich Presence com status "aguardando"
            await atualizarPresence(interaction.client, {
                nome: chave,
                agente: 'Aguardando',
                kills: 0,
                deaths: 0,
                assists: 0,
                mapa: 'Próxima partida',
                emPartida: false
            });

            // Inicia o loop de verificação (30 segundos)
            const loopId = setInterval(async () => {
                const monitor = monitoramentos.get(chave);
                if (!monitor || !monitor.ativo) {
                    clearInterval(loopId);
                    return;
                }

                try {
                    // Busca novas partidas
                    const novasPartidas = await procurarPartidas(regiao, nome, tag, 1);
                    if (!novasPartidas || novasPartidas.length === 0) return;

                    const novaPartida = novasPartidas[0];
                    const novoMatchId = novaPartida.metadata.matchid;

                    // Se encontrou partida nova
                    if (novoMatchId !== monitor.ultimoMatchId) {
                        // Calcula estatísticas da nova partida
                        const novasStats = calcularEstatisticasPartida(novaPartida, monitor.puuid);
                        
                        if (novasStats) {
                            // Se não tinha partida ativa, é uma NOVA partida começando
                            if (!monitor.partidaAtiva) {
                                monitor.partidaAtiva = novaPartida;
                                monitor.partidaAtivaInicio = Date.now();
                                monitor.avisoEnviado = false;
                                
                                // Atualiza Rich Presence com dados da nova partida
                                await atualizarPresence(interaction.client, {
                                    nome: chave,
                                    agente: novasStats.agente,
                                    kills: novasStats.kills,
                                    deaths: novasStats.deaths,
                                    assists: novasStats.assists,
                                    mapa: novaPartida.metadata.map,
                                    emPartida: true
                                });
                                
                                // Envia aviso de início (se não for silencioso)
                                if (!monitor.silencioso) {
                                    const canal = await interaction.client.channels.fetch(monitor.canalId);
                                    const embedInicio = criarEmbedNovaPartida(
                                        { nome, tag },
                                        novaPartida,
                                        novasStats
                                    );
                                    await canal.send({ embeds: [embedInicio] });
                                }
                                
                                monitor.avisoEnviado = true;
                            }
                            
                            // Se já tinha partida ativa e o match ID mudou, a partida terminou
                            else if (monitor.partidaAtiva && novoMatchId !== monitor.partidaAtiva.metadata.matchid) {
                                // Calcula estatísticas da partida que terminou
                                const statsTermino = calcularEstatisticasPartida(monitor.partidaAtiva, monitor.puuid);
                                
                                // Envia resumo da partida (se não for silencioso)
                                if (!monitor.silencioso) {
                                    const canal = await interaction.client.channels.fetch(monitor.canalId);
                                    const embedResumo = criarEmbedResumoPartida(
                                        { nome, tag },
                                        monitor.partidaAtiva,
                                        statsTermino,
                                        monitor.ultimasStats
                                    );
                                    await canal.send({ embeds: [embedResumo] });
                                }
                                
                                // Atualiza estatísticas anteriores
                                monitor.ultimasStats = statsTermino;
                                monitor.partidaAtiva = novaPartida;
                                monitor.partidaAtivaInicio = Date.now();
                                
                                // Atualiza Rich Presence com nova partida
                                await atualizarPresence(interaction.client, {
                                    nome: chave,
                                    agente: novasStats.agente,
                                    kills: novasStats.kills,
                                    deaths: novasStats.deaths,
                                    assists: novasStats.assists,
                                    mapa: novaPartida.metadata.map,
                                    emPartida: true
                                });
                                
                                // Envia aviso da nova partida
                                if (!monitor.silencioso) {
                                    const canal = await interaction.client.channels.fetch(monitor.canalId);
                                    const embedInicio = criarEmbedNovaPartida(
                                        { nome, tag },
                                        novaPartida,
                                        novasStats
                                    );
                                    await canal.send({ embeds: [embedInicio] });
                                }
                            }
                            
                            monitor.ultimoMatchId = novoMatchId;
                        }
                    }
                    
                    // Se tem partida ativa, atualiza Rich Presence com dados atualizados
                    else if (monitor.partidaAtiva) {
                        const statsAtualizadas = calcularEstatisticasPartida(monitor.partidaAtiva, monitor.puuid);
                        if (statsAtualizadas) {
                            await atualizarPresence(interaction.client, {
                                nome: chave,
                                agente: statsAtualizadas.agente,
                                kills: statsAtualizadas.kills,
                                deaths: statsAtualizadas.deaths,
                                assists: statsAtualizadas.assists,
                                mapa: monitor.partidaAtiva.metadata.map,
                                emPartida: true
                            });
                        }
                    }
                    
                } catch (error) {
                    console.error(`❌ Erro no monitoramento de ${chave}:`, error);
                }
            }, 30000); // 30 segundos

            // Guarda o ID do intervalo
            monitoramentos.get(chave).loopId = loopId;

        } catch (error) {
            console.error('❌ Erro no comando live:', error);
            await interaction.editReply('❌ Erro ao iniciar monitoramento. Tente novamente.');
        }
    },
    
    // Função para parar monitoramento
    pararMonitoramento: async (interaction) => {
        // Implementar se necessário
    }
};