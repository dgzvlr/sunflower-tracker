module.exports = {
    name: 'ready',
    once: true,
    execute(bot) {
        console.log(`✅ BOT ONLINE!`);
        console.log(`🤖 Nome: ${bot.user.tag}`);
        console.log(`🆔 ID: ${bot.user.id}`);
        console.log(`📡 Servidores: ${bot.guilds.cache.size}`);
        
        // Status personalizado
        bot.user.setActivity('/perfil', { type: 2 }); // 2 = WATCHING
    }
};