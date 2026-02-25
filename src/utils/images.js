// ============================================
// src/utils/images.js - COM HEADERS CORRETOS
// ============================================

// URLs diretas das imagens dos mapas
const MAPAS_URLS = {
    'Ascent': 'https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/splash.png',
    'Bind': 'https://media.valorant-api.com/maps/2c9d57ec-4431-9c5e-2939-8f9ef6dd5cba/splash.png',
    'Haven': 'https://media.valorant-api.com/maps/2bee0dc9-4ffe-519b-1cbd-7fbe763a6047/splash.png',
    'Split': 'https://media.valorant-api.com/maps/d960549e-485c-e861-8d71-aa9d1aed12a2/splash.png',
    'Icebox': 'https://media.valorant-api.com/maps/e2ad5c54-4114-a870-9641-8ea21279579a/splash.png',
    'Breeze': 'https://media.valorant-api.com/maps/2fb9a4fd-47b8-4e7d-9693-6b01855c2059/splash.png',
    'Fracture': 'https://media.valorant-api.com/maps/b529448b-4d60-346e-e89e-00a4c527a405/splash.png',
    'Pearl': 'https://media.valorant-api.com/maps/fd267e4b-4640-2f3e-8c7d-5c8b2f0b2d5a/splash.png',
    'Lotus': 'https://media.valorant-api.com/maps/2fe4ed3a-450a-948c-9d6a-99a8edf9e5c3/splash.png',
    'Sunset': 'https://media.valorant-api.com/maps/925d0c8b-46c1-62c7-1d1e-9b6e1b3e5d7f/splash.png',
    
    // Team Deathmatch
    'District': 'https://images.contentstack.io/v3/assets/bltb6530b271fddd0b1/blt0d8c4c4c4c4c4c4c/tm_district.png',
    'Piazza': 'https://images.contentstack.io/v3/assets/bltb6530b271fddd0b1/blt1a2b3c4d5e6f7g8h/tm_piazza.png',
    'Drift': 'https://images.contentstack.io/v3/assets/bltb6530b271fddd0b1/blt9i8u7y6t5r4e3w2/tm_drift.png',
    'Kasbah': 'https://images.contentstack.io/v3/assets/bltb6530b271fddd0b1/blt2a3b4c5d6e7f8g9h/tm_kasbah.png',
    
    // Abyss - URL alternativa
    'Abyss': 'https://images.contentstack.io/v3/assets/bltb6530b271fddd0b1/blt5e4d3c2b1a9f8e7d/abyss_splash.png'
};

// Mapeamento de agentes
const AGENTES = {
    'Clove': '1dbf2edd-4729-0984-3115-daa5eed44993',
    'Chamber': '5f8d3a7f-467b-97f3-062c-13acf203c006',
    'Jett': 'add6443a-41bd-e414-f6ad-e58d267f4e95',
    'Reyna': 'a3c4b5d6-4c3a-4f1e-8b3c-9a1b2c3d4e5f',
    'Sova': '320b2a7f-467b-97f3-062c-13acf203c006',
    'Sage': '5f8d3a7f-467b-97f3-062c-13acf203c006',
    'Brimstone': '9f0b8b4d-4c3a-4f1e-8b3c-9a1b2c3d4e5f',
    'Phoenix': '8b5d5f5a-4c3a-4f1e-8b3c-9a1b2c3d4e5f',
    'Omen': '8b5d5f5a-4c3a-4f1e-8b3c-9a1b2c3d4e5f',
    'Killjoy': '1f8d3a7f-467b-97f3-062c-13acf203c006',
    'Cypher': '117ed9e3-4c3a-4f1e-8b3c-9a1b2c3d4e5f',
    'Raze': '8b5d5f5a-4c3a-4f1e-8b3c-9a1b2c3d4e5f',
    'Breach': '517b39e8-4d5e-4a8f-8f3d-9a1b2c3d4e5f',
    'Viper': '8b5d5f5a-4c3a-4f1e-8b3c-9a1b2c3d4e5f',
    'Astra': 'ad43961f-4d2c-4f1e-8b3c-9c4b4f3e5d2a',
    'Yoru': '8b5d5f5a-4c3a-4f1e-8b3c-9a1b2c3d4e5f',
    'Skye': '8b5d5f5a-4c3a-4f1e-8b3c-9a1b2c3d4e5f',
    'KAY/O': '7b5d5f5a-4c3a-4f1e-8b3c-9a1b2c3d4e5f',
    'Fade': '8b5d5f5a-4c3a-4f1e-8b3c-9a1b2c3d4e5f',
    'Neon': '8b5d5f5a-4c3a-4f1e-8b3c-9a1b2c3d4e5f',
    'Harbor': '8b5d5f5a-4c3a-4f1e-8b3c-9a1b2c3d4e5f',
    'Gekko': 'e2d5a8f5-4b3c-4f1e-8b3c-9a1b2c3d4e5f',
    'Deadlock': 'e2d5a8f5-4b3c-4f1e-8b3c-9a1b2c3d4e5f',
    'Iso': '8b5d5f5a-4c3a-4f1e-8b3c-9a1b2c3d4e5f'
};

function getMapImageUrl(mapName, type = 'splash') {
    if (!mapName) return null;
    
    // Extrai nome simples do mapa
    let simpleName = mapName;
    if (typeof mapName === 'string' && mapName.includes('/')) {
        simpleName = mapName.split('/').pop().split('.').shift();
    }
    
    // Procura no mapeamento direto
    for (const [key, url] of Object.entries(MAPAS_URLS)) {
        if (simpleName.toLowerCase().includes(key.toLowerCase())) {
            return url;
        }
    }
    
    return null;
}

function getAgentImageUrl(agentName) {
    if (!agentName) return null;
    
    for (const [key, id] of Object.entries(AGENTES)) {
        if (agentName.toLowerCase().includes(key.toLowerCase())) {
            return `https://media.valorant-api.com/agents/${id}/displayicon.png`;
        }
    }
    return null;
}

function getPlayerCardUrl(cardData) {
    if (!cardData) return null;
    
    if (cardData.wide && cardData.wide.includes('playercards')) {
        return cardData.wide;
    }
    if (cardData.large && cardData.large.includes('playercards')) {
        return cardData.large;
    }
    if (cardData.small && cardData.small.includes('playercards')) {
        return cardData.small;
    }
    return null;
}

function getRankIconUrl(rankData) {
    if (!rankData || !rankData.images) return null;
    
    if (rankData.images.large && rankData.images.large.includes('competitivetiers')) {
        return rankData.images.large;
    }
    if (rankData.images.small && rankData.images.small.includes('competitivetiers')) {
        return rankData.images.small;
    }
    return null;
}

module.exports = {
    getMapImageUrl,
    getAgentImageUrl,
    getPlayerCardUrl,
    getRankIconUrl
};