// ============================================
// teste_tracker_final.js - COM HEADERS DE NAVEGADOR
// ============================================

const axios = require('axios');
require('dotenv').config();

// Sua chave
const API_KEY = '083cf6c4-aff3-4104-98fe-d4fbbcc9683d'; // ← COLE A MESMA QUE FUNCIONOU NO NAVEGADOR

async function testarTracker() {
    console.log('🔍 TESTANDO API DO TRACKER.GG (COM HEADERS REAIS)');
    console.log('='.repeat(60));
    
    const nome = 'JOTTA3A';
    const tag = '307';
    
    console.log(`\n📌 Buscando perfil de ${nome}#${tag}...`);
    
    try {
        const url = `https://api.tracker.gg/api/v2/valorant/standard/profile/riot/${nome}%23${tag}`;
        
        // HEADERS IDÊNTICOS AOS DO NAVEGADOR CHROME
        const headers = {
            'TRN-Api-Key': API_KEY,
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'application/json, text/plain, */*',
            'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
            'Accept-Encoding': 'gzip, deflate, br',
            'Referer': 'https://tracker.gg/',
            'Origin': 'https://tracker.gg',
            'Connection': 'keep-alive',
            'Sec-Fetch-Dest': 'empty',
            'Sec-Fetch-Mode': 'cors',
            'Sec-Fetch-Site': 'same-site',
            'Pragma': 'no-cache',
            'Cache-Control': 'no-cache'
        };
        
        console.log(`📡 Enviando requisição com headers de navegador...`);
        
        const response = await axios.get(url, { headers });
        
        if (response.status === 200) {
            console.log('✅ CONEXÃO BEM-SUCEDIDA!');
            
            const data = response.data.data;
            
            // Mostra informações básicas
            console.log(`\n📊 PERFIL ENCONTRADO:`);
            console.log(`Nome: ${data.platformInfo?.platformUserHandle}`);
            
            // Estatísticas
            if (data.segments && data.segments.length > 0) {
                const stats = data.segments[0].stats;
                console.log(`\n📈 ESTATÍSTICAS:`);
                console.log(`🎯 K/D: ${stats.kd?.value || 'N/A'}`);
                console.log(`🎮 Partidas: ${stats.matches?.value || 'N/A'}`);
                console.log(`🔫 Headshots: ${stats.headshots?.value || 'N/A'}`);
                console.log(`🏆 Vitórias: ${stats.wins?.value || 'N/A'}`);
                console.log(`📊 Win Rate: ${stats.wins?.value ? ((stats.wins.value / stats.matches?.value) * 100).toFixed(1) + '%' : 'N/A'}`);
            }
            
            // Salva resposta completa
            const fs = require('fs');
            fs.writeFileSync('tracker_sucesso.json', JSON.stringify(data, null, 2));
            console.log('\n💾 Dados salvos em tracker_sucesso.json');
        }
        
    } catch (error) {
        console.log('\n❌ ERRO:');
        if (error.response) {
            console.log(`Status: ${error.response.status}`);
            console.log(`Headers da resposta:`, error.response.headers);
            console.log(`Mensagem: ${error.response.data}`);
        } else {
            console.log(error.message);
        }
    }
    
    console.log('\n' + '='.repeat(60));
}

testarTracker();