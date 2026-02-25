// ============================================
// src/commands/perfil.js - CORRIGIDO
// ============================================

const { SlashCommandBuilder } = require('discord.js');
const { procurarJogador, procurarRank, procurarPartidas } = require('../utils/api');
const { calcularEstatisticasPartida } = require('../utils/calculos');
const { calcularEstatisticasGerais } = require('../utils/estatisticas');
const { criarPagina1, criarPagina2, criarPagina3 } = require('../embeds');
const { criarBotoesMultiPagina } = require('../utils/botoes');  // ← IMPORT CORRETO

const sessaoCache = new Map();

module.exports = {
    data: new SlashCommandBuilder()
        .setName('perfil')
        .setDescription('Mostra estatísticas completas do jogador (múltiplas páginas)')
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
        .addIntegerOption(option =>
            option.setName('partidas')
                .setDescription('Número de partidas (máx: 10)')
                .setRequired(false)
                .setMinValue(1)
                .setMaxValue(10)),
    
    async execute(interaction) {
        const nome = interaction.options.getString('nome');
        const tag = interaction.options.getString('tag');
        const regiao = interaction.options.getString('regiao') || 'na';
        const numPartidas = interaction.options.getInteger('partidas') || 5;
        
        await interaction.deferReply();
        
        try {
            // Buscar dados
            const jogador = await procurarJogador(nome, tag);
            if (!jogador) {
                return interaction.editReply(`❌ Jogador **${nome}#${tag}** não encontrado!`);
            }
            
            const rank = await procurarRank(regiao, nome, tag);
            const partidas = await procurarPartidas(regiao, nome, tag, numPartidas);
            
            if (!partidas || partidas.length === 0) {
                return interaction.editReply(`📊 Nenhuma partida encontrada para **${nome}#${tag}**`);
            }
            
            // Calcular estatísticas
            const statsPartida0 = calcularEstatisticasPartida(partidas[0], jogador.puuid);
            const estatisticasGerais = calcularEstatisticasGerais(partidas, jogador.puuid);
            
            // Salvar no cache
            sessaoCache.set(interaction.user.id, {
                jogador,
                rank,
                partidas,
                statsPartidas: partidas.map(p => calcularEstatisticasPartida(p, jogador.puuid)),
                estatisticasGerais,
                regiao,
                paginaAtual: 1,
                indicePartida: 0
            });
            
            // Criar primeira página
            const embed = criarPagina1(jogador, rank, estatisticasGerais, regiao);
            const botoes = criarBotoesMultiPagina(1, 3, 0, partidas.length);
            
            await interaction.editReply({
                embeds: [embed],
                components: [botoes]
            });
            
        } catch (error) {
            console.error('❌ Erro no comando perfil:', error);
            await interaction.editReply('❌ Erro ao buscar dados. Tente novamente.');
        }
    },
    
    sessaoCache
};