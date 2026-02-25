// ============================================
// src/index.js - ARQUIVO PRINCIPAL ATUALIZADO
// ============================================

const { Client, GatewayIntentBits, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Criar cliente
const bot = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// Coleção de comandos
bot.commands = new Collection();

// ============================================
// CARREGAR COMANDOS
// ============================================
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

console.log('📂 Carregando comandos...');

for (const file of commandFiles) {
    try {
        const filePath = path.join(commandsPath, file);
        const comando = require(filePath);
        
        if (comando.data && comando.data.name) {
            bot.commands.set(comando.data.name, comando);
            console.log(`   ✅ ${comando.data.name}`);
            
            // Se for o comando parar, configura a referência do monitoramento
            if (comando.data.name === 'parar' && comando.setMonitoramentos) {
                const liveCommand = bot.commands.get('live');
                if (liveCommand && liveCommand.monitoramentos) {
                    comando.setMonitoramentos(liveCommand.monitoramentos);
                }
            }
        }
    } catch (error) {
        console.error(`   ❌ Erro ao carregar ${file}:`, error.message);
    }
}

// ============================================
// CARREGAR EVENTOS
// ============================================
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

console.log('\n📂 Carregando eventos...');

for (const file of eventFiles) {
    try {
        const filePath = path.join(eventsPath, file);
        const evento = require(filePath);
        
        if (evento.once) {
            bot.once(evento.name, (...args) => evento.execute(...args, bot));
        } else {
            bot.on(evento.name, (...args) => evento.execute(...args, bot));
        }
        console.log(`   ✅ ${evento.name}`);
    } catch (error) {
        console.error(`   ❌ Erro ao carregar ${file}:`, error.message);
    }
}

// ============================================
// TRATAMENTO DE ERROS NÃO CAPTURADOS
// ============================================
process.on('unhandledRejection', error => {
    console.error('❌ Erro não tratado:', error);
});

process.on('uncaughtException', error => {
    console.error('❌ Exceção não capturada:', error);
});

// ============================================
// LOGIN
// ============================================
console.log('\n🚀 Iniciando bot...');
bot.login(process.env.DISCORD_TOKEN).catch(error => {
    console.error('❌ Erro ao fazer login:', error.message);
});