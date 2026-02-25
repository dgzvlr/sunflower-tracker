// ============================================
// deploy-commands.js - Registra comandos no Discord
// ============================================

const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Verifica se as variáveis de ambiente estão configuradas
if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID) {
    console.error('❌ ERRO: DISCORD_TOKEN e CLIENT_ID são obrigatórios no .env');
    process.exit(1);
}

const commands = [];
const commandsPath = path.join(__dirname, 'src', 'commands');

// Verifica se a pasta de comandos existe
if (!fs.existsSync(commandsPath)) {
    console.error(`❌ ERRO: Pasta de comandos não encontrada: ${commandsPath}`);
    process.exit(1);
}

// Carrega todos os comandos
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

console.log(`📂 Encontrados ${commandFiles.length} arquivos de comando...`);

for (const file of commandFiles) {
    try {
        const filePath = path.join(commandsPath, file);
        const comando = require(filePath);
        
        if (comando.data) {
            commands.push(comando.data.toJSON());
            console.log(`✅ Comando carregado: ${comando.data.name}`);
        } else {
            console.warn(`⚠️ Comando ${file} não tem 'data' property`);
        }
    } catch (error) {
        console.error(`❌ Erro ao carregar ${file}:`, error.message);
    }
}

if (commands.length === 0) {
    console.error('❌ Nenhum comando válido encontrado!');
    process.exit(1);
}

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
    try {
        console.log(`📡 Registrando ${commands.length} comandos...`);
        
        // Se tiver GUILD_ID, registra apenas no servidor de teste (recomendado)
        if (process.env.GUILD_ID) {
            console.log(`🔧 Registrando APENAS no servidor: ${process.env.GUILD_ID}`);
            await rest.put(
                Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
                { body: commands }
            );
            console.log(`✅ Comandos registrados no servidor de teste!`);
            console.log(`🎮 Use os comandos IMEDIATAMENTE no servidor!`);
        } 
        // Se não tiver GUILD_ID, registra globalmente (pode levar até 1 hora)
        else {
            console.log(`🌍 Registrando GLOBALMENTE (pode levar até 1 hora)...`);
            await rest.put(
                Routes.applicationCommands(process.env.CLIENT_ID),
                { body: commands }
            );
            console.log(`✅ Comandos registrados globalmente!`);
        }
        
        console.log(`📋 Comandos registrados: ${commands.map(c => c.name).join(', ')}`);
        
    } catch (error) {
        console.error('❌ Erro ao registrar comandos:', error);
        
        // Mensagens de erro mais amigáveis
        if (error.code === 50001) {
            console.error('❌ O bot não tem permissão para registrar comandos!');
            console.error('   Verifique se o token está correto e se o bot está no servidor.');
        } else if (error.code === 50035) {
            console.error('❌ Dados inválidos! Verifique CLIENT_ID e GUILD_ID.');
        }
    }
})();