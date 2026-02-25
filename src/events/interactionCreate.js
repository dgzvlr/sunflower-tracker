// ============================================
// src/events/interactionCreate.js - ATUALIZADO
// ============================================

const { criarPagina1, criarPagina2, criarPagina3 } = require('../embeds');
const { criarBotoesMultiPagina } = require('../utils/botoes');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction, bot) {
        try {
            // ============================================
            // COMANDOS SLASH
            // ============================================
            if (interaction.isChatInputCommand()) {
                const comando = bot.commands.get(interaction.commandName);
                if (!comando) return;
                
                console.log(`📢 Comando executado: /${interaction.commandName} por ${interaction.user.tag}`);
                await comando.execute(interaction);
                return;
            }
            
            // ============================================
            // BOTÕES
            // ============================================
            if (interaction.isButton()) {
                // Botão de parar monitoramento (do comando live)
                if (interaction.customId === 'parar_monitoramento') {
                    const liveCommand = bot.commands.get('live');
                    if (liveCommand && liveCommand.pararMonitoramento) {
                        await liveCommand.pararMonitoramento(interaction);
                    } else {
                        await interaction.reply({ 
                            content: '❌ Comando não disponível', 
                            ephemeral: true 
                        });
                    }
                    return;
                }
                
                // Botões de navegação do perfil
                const perfilCommand = bot.commands.get('perfil');
                if (!perfilCommand?.sessaoCache) return;
                
                const cache = perfilCommand.sessaoCache;
                const dados = cache.get(interaction.user.id);
                
                if (!dados) {
                    await interaction.reply({ 
                        content: '❌ Sessão expirada! Use /perfil novamente.', 
                        ephemeral: true 
                    });
                    return;
                }
                
                let { paginaAtual, indicePartida } = dados;
                
                // Navegação entre páginas
                if (interaction.customId === 'pagina_anterior') {
                    paginaAtual = Math.max(1, paginaAtual - 1);
                } else if (interaction.customId === 'pagina_proxima') {
                    paginaAtual = Math.min(3, paginaAtual + 1);
                } else if (interaction.customId === 'partida_anterior') {
                    indicePartida = Math.max(0, indicePartida - 1);
                } else if (interaction.customId === 'partida_proxima') {
                    indicePartida = Math.min(dados.partidas.length - 1, indicePartida + 1);
                } else {
                    return;
                }
                
                // Atualizar cache
                dados.paginaAtual = paginaAtual;
                dados.indicePartida = indicePartida;
                cache.set(interaction.user.id, dados);
                
                // Criar embed da página atual
                let embed;
                if (paginaAtual === 1) {
                    embed = criarPagina1(dados.jogador, dados.rank, dados.estatisticasGerais, dados.regiao);
                } else if (paginaAtual === 2) {
                    embed = criarPagina2(dados.jogador, dados.statsPartidas[indicePartida], indicePartida, dados.partidas.length);
                } else {
                    embed = criarPagina3(dados.jogador, dados.estatisticasGerais);
                }
                
                // Criar botões
                const botoes = criarBotoesMultiPagina(paginaAtual, 3, indicePartida, dados.partidas.length);
                
                await interaction.update({
                    embeds: [embed],
                    components: [botoes]
                });
            }
            
        } catch (error) {
            console.error(`❌ Erro no interactionCreate:`, error);
            
            // Tenta responder com erro
            try {
                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp({ 
                        content: '❌ Ocorreu um erro ao processar sua ação.', 
                        ephemeral: true 
                    });
                } else {
                    await interaction.reply({ 
                        content: '❌ Ocorreu um erro ao processar sua ação.', 
                        ephemeral: true 
                    });
                }
            } catch (e) {
                console.error('❌ Erro ao enviar mensagem de erro:', e);
            }
        }
    }
};