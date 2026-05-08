/**
 * =====================================================
 * MAIN.JS - Orquestração e Inicialização da Aplicação
 * =====================================================
 *
 * Módulo principal que coordena todos os outros módulos
 * e gerencia o ciclo de vida da aplicação
 */

class JobSearchApp {
    constructor() {
        this.isInitialized = false;
        this.refreshInterval = null;
    }

    /**
     * Inicializa a aplicação
     */
    async initialize() {
        try {
            console.log('🚀 Iniciando VagaHub...');

            // 1. Configura tema salvo
            this.initializeTheme();

            // 2. Inicializa event listeners da UI
            UI.initializeEventListeners();

            // 3. Carrega vagas de todas as APIs
            await this.loadJobs();

            // 4. Marca como inicializado
            this.isInitialized = true;

            console.log('✅ VagaHub inicializado com sucesso!');

            // 5. Inicia refresh automático (a cada 30 minutos)
            this.startAutoRefresh(1800000);

            // 6. Mostra mensagem de boas-vindas
            UI.showToast('Bem-vindo ao VagaHub! 🎉', 'success', 4000);

        } catch (error) {
            console.error('❌ Erro ao inicializar:', error);
            UI.showToast('Erro ao carregar vagas. Tente novamente.', 'error', 5000);
            UI.hideLoading();
        }
    }

    /**
     * Carrega vagas de todas as APIs
     */
    async loadJobs() {
        UI.showLoading();

        try {
            console.log('📥 Carregando vagas das APIs...');
            
            // Busca vagas
            const jobs = await API.fetchAllJobs();

            if (jobs.length === 0) {
                UI.showToast('Nenhuma vaga encontrada neste momento', 'warning', 4000);
                UI.hideLoading();
                return;
            }

            // Aplica filtros padrão
            Filters.applyFilters(jobs);

            // Renderiza
            UI.currentPage = 1;
            UI.renderJobs(jobs);
            UI.updateDashboard(jobs);

            UI.hideLoading();

            // Stats
            const stats = API.getStatistics(jobs);
            console.log(`📊 Carregadas ${jobs.length} vagas:`, stats);

            UI.showToast(`${jobs.length} vagas carregadas com sucesso! ⚡`, 'success', 3000);

        } catch (error) {
            console.error('Erro ao carregar vagas:', error);
            UI.showToast('Erro ao conectar com as APIs', 'error', 5000);
            UI.hideLoading();
        }
    }

    /**
     * Inicializa tema do usuário
     */
    initializeTheme() {
        const savedTheme = Storage.getTheme();
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    /**
     * Inicia auto-refresh de vagas
     * @param {number} interval - Intervalo em ms
     */
    startAutoRefresh(interval = 1800000) {
        this.refreshInterval = setInterval(() => {
            console.log('🔄 Atualizando vagas automaticamente...');
            this.loadJobs();
        }, interval);
    }

    /**
     * Para auto-refresh
     */
    stopAutoRefresh() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
        }
    }

    /**
     * Recarrega vagas manualmente
     */
    async refreshJobs() {
        await this.loadJobs();
    }

    /**
     * Exporta vagas em JSON
     */
    exportJSON() {
        const jobs = Filters.filteredJobs || API.getAllJobs();
        const dataStr = JSON.stringify(jobs, null, 2);
        this.downloadFile(dataStr, 'vagahub-vagas.json', 'application/json');
    }

    /**
     * Exporta vagas em CSV
     */
    exportCSV() {
        const jobs = Filters.filteredJobs || API.getAllJobs();
        
        if (jobs.length === 0) {
            UI.showToast('Nenhuma vaga para exportar', 'warning');
            return;
        }

        // Headers
        const headers = ['Título', 'Empresa', 'Localização', 'Tipo', 'Modalidade', 'Nível', 'API', 'Publicada'];
        
        // Dados
        const rows = jobs.map(job => [
            this.escapeCSV(job.title),
            this.escapeCSV(job.company),
            this.escapeCSV(job.location),
            job.type,
            job.modality,
            job.level,
            job.api,
            Utils.formatDateBR(job.published)
        ]);

        // Monta CSV
        const csv = [headers, ...rows]
            .map(row => row.map(cell => `"${cell}"`).join(','))
            .join('\n');

        this.downloadFile(csv, 'vagahub-vagas.csv', 'text/csv');
        UI.showToast('Vagas exportadas em CSV', 'success');
    }

    /**
     * Escapa caracteres especiais para CSV
     * @param {string} str - String
     * @returns {string} String escapada
     */
    escapeCSV(str) {
        if (!str) return '';
        return str.replace(/"/g, '""').replace(/\n/g, ' ');
    }

    /**
     * Faz download de arquivo
     * @param {string} content - Conteúdo
     * @param {string} filename - Nome do arquivo
     * @param {string} mimeType - Tipo MIME
     */
    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    }

    /**
     * Obtém informações debug
     */
    getDebugInfo() {
        return {
            app: {
                initialized: this.isInitialized,
                totalJobs: API.getAllJobs().length,
                filteredJobs: Filters.filteredJobs.length,
                favorites: Storage.getFavorites().length
            },
            storage: {
                size: Storage.getStorageSize(),
                usage: Storage.getStorageUsage().toFixed(2) + '%'
            },
            theme: Storage.getTheme(),
            lastUpdate: Storage.getTimeSinceUpdate(),
            userAgent: navigator.userAgent
        };
    }
}

// =====================================================
// INSTÂNCIA GLOBAL
// =====================================================
const App = new JobSearchApp();

// =====================================================
// INICIALIZAÇÃO AO CARREGAR PÁGINA
// =====================================================

document.addEventListener('DOMContentLoaded', () => {
    App.initialize();
});

// =====================================================
// SERVICE WORKER (PARA PWA)
// =====================================================

// Registra service worker se disponível
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        console.log('✓ Service Worker suportado no navegador');
        // Aqui entraria o código de registro do SW
        // navigator.serviceWorker.register('sw.js');
    });
}

// =====================================================
// GLOBAL UTILITIES PARA DEBUG
// =====================================================

// Expõe funções globais para debug no console
window.VagaHub = {
    App,
    API,
    UI,
    Storage,
    Filters,
    Utils,
    
    // Funções úteis
    exportJSON: () => App.exportJSON(),
    exportCSV: () => App.exportCSV(),
    clearCache: () => {
        API.clearCache();
        Storage.clearAllCache();
        console.log('✓ Cache limpo');
    },
    clearFavorites: () => {
        Storage.clearFavorites();
        console.log('✓ Favoritos limpos');
    },
    clearHistory: () => {
        Storage.clearSearchHistory();
        console.log('✓ Histórico limpo');
    },
    debug: () => App.getDebugInfo(),
    refresh: () => App.refreshJobs(),
    stats: () => API.getStatistics(API.getAllJobs()),
    
    // Debug de APIs
    debugAPI: (name = 'remoteok') => {
        console.log(`📋 Debugando ${name}... Veja abaixo os dados brutos:`);
        API.debugApi(name);
    }
};

// Mensagem de boas-vindas no console
console.log(
    `%c🎯 VagaHub - Busca Inteligente de Empregos
%cDigite: VagaHub.debug() para informações
VagaHub.debugAPI('remoteok') para ver dados brutos
VagaHub.exportJSON() para exportar JSON
VagaHub.exportCSV() para exportar CSV
VagaHub.refresh() para recarregar vagas
VagaHub.stats() para ver estatísticas`,
    'color: #6366f1; font-size: 16px; font-weight: bold;',
    'color: #94a3b8; font-size: 12px;'
);
