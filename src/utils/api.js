const axios = require('axios');
require('dotenv').config();

const HENRIK_API_KEY = process.env.HENRIK_API_KEY;
const BASE_URL = 'https://api.henrikdev.xyz/valorant';

const headers = {
    'Authorization': HENRIK_API_KEY
};

/**
 * Busca informações básicas de um jogador
 * @param {string} nome - Nome do jogador
 * @param {string} tag - Tag do jogador
 * @returns {Promise<Object|null>}
 */
async function procurarJogador(nome, tag) {
    try {
        const url = `${BASE_URL}/v1/account/${nome}/${tag}`;
        console.log(`📡 Buscando jogador: ${url}`);
        
        const response = await axios.get(url, { headers, timeout: 10000 });
        
        if (response.status === 200) {
            console.log(`✅ Jogador encontrado: ${nome}#${tag}`);
            return response.data.data;
        }
        return null;
    } catch (error) {
        console.error(`❌ Erro ao buscar jogador:`, error.message);
        return null;
    }
}

/**
 * Busca rank do jogador
 * @param {string} regiao - Região (na, br, eu, ap, kr)
 * @param {string} nome - Nome do jogador
 * @param {string} tag - Tag do jogador
 * @returns {Promise<Object|null>}
 */
async function procurarRank(regiao, nome, tag) {
    try {
        const url = `${BASE_URL}/v2/mmr/${regiao}/${nome}/${tag}`;
        console.log(`📡 Buscando rank: ${url}`);
        
        const response = await axios.get(url, { headers, timeout: 10000 });
        
        if (response.status === 200) {
            return response.data.data;
        }
        return null;
    } catch (error) {
        console.log(`ℹ️ Rank não encontrado (pode não ter partidas ranqueadas)`);
        return null;
    }
}

/**
 * Busca partidas recentes
 * @param {string} regiao - Região
 * @param {string} nome - Nome do jogador
 * @param {string} tag - Tag do jogador
 * @param {number} quantidade - Número de partidas (max 10)
 * @returns {Promise<Array>}
 */
async function procurarPartidas(regiao, nome, tag, quantidade = 5) {
    try {
        const url = `${BASE_URL}/v3/matches/${regiao}/${nome}/${tag}?size=${quantidade}`;
        console.log(`📡 Buscando partidas: ${url}`);
        
        const response = await axios.get(url, { headers, timeout: 10000 });
        
        if (response.status === 200) {
            return response.data.data || [];
        }
        return [];
    } catch (error) {
        console.error(`❌ Erro ao buscar partidas:`, error.message);
        return [];
    }
}

module.exports = {
    procurarJogador,
    procurarRank,
    procurarPartidas
};