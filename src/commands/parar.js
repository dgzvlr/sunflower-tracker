// ============================================
// src/commands/parar.js - Para monitoramento
// ============================================

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

// Referência ao mapa de monitoramentos (vai ser importado)
let monitoramentosRef = null;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('parar')
        .setDescription('🛑 Para o monitoramento de um jogador')
        .addStringOption(option =>
            option.setName('jogador')
                .setDescription('Jogador no formato Nome#Tag')
                .setRequired(true)),

    setMonitoramentos: (map) => {
        monitoramentosRef = map;
    },

    async execute(interaction) {
        const jogador = interaction.options.getString('jogador');
        
        if (!monitoramentosRef || !monitoramentosRef.has(jogador)) {
            return interaction.reply({ 
                content: `❌ **${jogador}** não está sendo monitorado.`,
                ephemeral: true 
            });
        }

        const monitor = monitoramentosRef.get(jogador);
        
        // Para o intervalo
        clearInterval(monitor.loopId);
        monitor.ativo = false;
        monitoramentosRef.delete(jogador);

        // Reseta o Rich Presence
        const { atualizarPresence } = require('../utils/presenceManager');
        await atualizarPresence(interaction.client, { emPartida: false });

        const embed = new EmbedBuilder()
            .setTitle('🛑 Monitoramento Encerrado')
            .setDescription(`Monitoramento de **${jogador}** foi parado.`)
            .setColor(0xFF4654)
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};