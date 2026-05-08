/**
 * =====================================================
 * STORAGE.JS - Gerenciamento de LocalStorage
 * =====================================================
 *
 * Módulo para gerenciar favoritos, histórico de pesquisas
 * e cache de dados no LocalStorage do navegador
 */

class StorageManager {
    constructor() {
        this.prefix = 'vagahub_';
        this.keys = {
            favorites: 'favorites',
            searchHistory: 'search_history',
            filters: 'filters',
            lastUpdate: 'last_update',
            theme: 'theme'
        };
    }

    // =====================================================
    // FAVORITOS
    // =====================================================

    /**
     * Adiciona vaga aos favoritos
     * @param {Object} job - Dados da vaga
     * @returns {boolean} Sucesso da operação
     */
    addFavorite(job) {
        try {
            const favorites = this.getFavorites();
            const jobId = this.getJobId(job);
            
            // Evita duplicatas
            if (favorites.some(fav => this.getJobId(fav) === jobId)) {
                return false;
            }

            favorites.push(job);
            this.setItem(this.keys.favorites, favorites);
            return true;
        } catch (error) {
            console.error('Erro ao adicionar favorito:', error);
            return false;
        }
    }

    /**
     * Remove vaga dos favoritos
     * @param {Object|string} job - Dados da vaga ou ID
     * @returns {boolean} Sucesso da operação
     */
    removeFavorite(job) {
        try {
            const favorites = this.getFavorites();
            const jobId = typeof job === 'string' ? job : this.getJobId(job);
            
            const filtered = favorites.filter(fav => this.getJobId(fav) !== jobId);
            this.setItem(this.keys.favorites, filtered);
            return filtered.length < favorites.length;
        } catch (error) {
            console.error('Erro ao remover favorito:', error);
            return false;
        }
    }

    /**
     * Obtém todos os favoritos
     * @returns {Array} Array de vagas favoritadas
     */
    getFavorites() {
        return this.getItem(this.keys.favorites) || [];
    }

    /**
     * Verifica se vaga é favorita
     * @param {Object|string} job - Dados da vaga ou ID
     * @returns {boolean} Se é favorita
     */
    isFavorite(job) {
        const favorites = this.getFavorites();
        const jobId = typeof job === 'string' ? job : this.getJobId(job);
        return favorites.some(fav => this.getJobId(fav) === jobId);
    }

    /**
     * Toggle favorito
     * @param {Object} job - Dados da vaga
     * @returns {boolean} Novo estado (true = adicionado, false = removido)
     */
    toggleFavorite(job) {
        const isFav = this.isFavorite(job);
        if (isFav) {
            this.removeFavorite(job);
            return false;
        } else {
            this.addFavorite(job);
            return true;
        }
    }

    /**
     * Limpa todos os favoritos
     */
    clearFavorites() {
        this.setItem(this.keys.favorites, []);
    }

    // =====================================================
    // HISTÓRICO DE PESQUISAS
    // =====================================================

    /**
     * Adiciona pesquisa ao histórico
     * @param {string} query - Termo de busca
     * @param {number} maxHistory - Máximo de itens no histórico
     */
    addSearchHistory(query, maxHistory = 20) {
        try {
            if (!query || query.trim().length === 0) return;

            let history = this.getSearchHistory();
            const normalizedQuery = query.toLowerCase().trim();

            // Remove se já existe (evita duplicatas)
            history = history.filter(
                h => h.query.toLowerCase() !== normalizedQuery
            );

            // Adiciona novo item no início
            history.unshift({
                query,
                timestamp: Date.now()
            });

            // Limita tamanho do histórico
            history = history.slice(0, maxHistory);

            this.setItem(this.keys.searchHistory, history);
        } catch (error) {
            console.error('Erro ao adicionar ao histórico:', error);
        }
    }

    /**
     * Obtém histórico de pesquisas
     * @returns {Array} Array de pesquisas anteriores
     */
    getSearchHistory() {
        return this.getItem(this.keys.searchHistory) || [];
    }

    /**
     * Limpa histórico de pesquisas
     */
    clearSearchHistory() {
        this.setItem(this.keys.searchHistory, []);
    }

    /**
     * Remove item específico do histórico
     * @param {string} query - Termo a remover
     */
    removeFromHistory(query) {
        const history = this.getSearchHistory();
        const filtered = history.filter(h => h.query !== query);
        this.setItem(this.keys.searchHistory, filtered);
    }

    // =====================================================
    // FILTROS
    // =====================================================

    /**
     * Salva estado dos filtros
     * @param {Object} filters - Objeto com filtros
     */
    saveFilters(filters) {
        try {
            this.setItem(this.keys.filters, filters);
        } catch (error) {
            console.error('Erro ao salvar filtros:', error);
        }
    }

    /**
     * Obtém filtros salvos
     * @returns {Object} Objeto com filtros
     */
    getSavedFilters() {
        return this.getItem(this.keys.filters) || {};
    }

    /**
     * Limpa filtros salvos
     */
    clearSavedFilters() {
        this.setItem(this.keys.filters, {});
    }

    // =====================================================
    // TEMA
    // =====================================================

    /**
     * Define preferência de tema
     * @param {string} theme - 'dark' ou 'light'
     */
    setTheme(theme) {
        try {
            this.setItem(this.keys.theme, theme);
        } catch (error) {
            console.error('Erro ao salvar tema:', error);
        }
    }

    /**
     * Obtém preferência de tema
     * @returns {string} Tema preferido
     */
    getTheme() {
        return this.getItem(this.keys.theme) || 'dark';
    }

    // =====================================================
    // CACHE DE DADOS
    // =====================================================

    /**
     * Salva dados em cache com TTL
     * @param {string} key - Chave do cache
     * @param {any} data - Dados a cachear
     * @param {number} ttl - Tempo de vida em ms (0 = sem expiração)
     */
    setCache(key, data, ttl = 3600000) {
        try {
            const cacheData = {
                data,
                timestamp: Date.now(),
                ttl
            };
            this.setItem(`cache_${key}`, cacheData);
        } catch (error) {
            console.error('Erro ao cachear dados:', error);
        }
    }

    /**
     * Obtém dados do cache se ainda válido
     * @param {string} key - Chave do cache
     * @returns {any} Dados em cache ou null
     */
    getCache(key) {
        try {
            const cacheData = this.getItem(`cache_${key}`);
            if (!cacheData) return null;

            const { data, timestamp, ttl } = cacheData;

            // Verifica expiração
            if (ttl > 0 && Date.now() - timestamp > ttl) {
                this.removeCache(key);
                return null;
            }

            return data;
        } catch (error) {
            console.error('Erro ao obter cache:', error);
            return null;
        }
    }

    /**
     * Remove dados do cache
     * @param {string} key - Chave do cache
     */
    removeCache(key) {
        try {
            localStorage.removeItem(this.prefix + `cache_${key}`);
        } catch (error) {
            console.error('Erro ao remover cache:', error);
        }
    }

    /**
     * Limpa todos os caches
     */
    clearAllCache() {
        try {
            Object.keys(localStorage).forEach(key => {
                if (key.includes(this.prefix + 'cache_')) {
                    localStorage.removeItem(key);
                }
            });
        } catch (error) {
            console.error('Erro ao limpar cache:', error);
        }
    }

    // =====================================================
    // ÚLTIMO UPDATE
    // =====================================================

    /**
     * Define timestamp do último update de vagas
     */
    setLastUpdate() {
        try {
            this.setItem(this.keys.lastUpdate, Date.now());
        } catch (error) {
            console.error('Erro ao registrar update:', error);
        }
    }

    /**
     * Obtém timestamp do último update
     * @returns {number} Timestamp ou 0
     */
    getLastUpdate() {
        return this.getItem(this.keys.lastUpdate) || 0;
    }

    /**
     * Calcula tempo desde último update
     * @returns {string} Tempo relativo
     */
    getTimeSinceUpdate() {
        const lastUpdate = this.getLastUpdate();
        if (!lastUpdate) return 'nunca';

        const diffMs = Date.now() - lastUpdate;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'agora';
        if (diffMins < 60) return `${diffMins}min atrás`;
        if (diffHours < 24) return `${diffHours}h atrás`;
        if (diffDays < 7) return `${diffDays}d atrás`;
        return `${Math.floor(diffDays / 7)}s atrás`;
    }

    // =====================================================
    // UTILIDADES INTERNAS
    // =====================================================

    /**
     * Gera ID único para uma vaga
     * @param {Object} job - Dados da vaga
     * @returns {string} ID único
     */
    getJobId(job) {
        return `${job.api || 'unknown'}_${job.id || job.title}_${job.company || ''}`;
    }

    /**
     * Define item no localStorage
     * @param {string} key - Chave
     * @param {any} value - Valor
     */
    setItem(key, value) {
        try {
            const fullKey = this.prefix + key;
            localStorage.setItem(fullKey, JSON.stringify(value));
        } catch (error) {
            if (error.name === 'QuotaExceededError') {
                console.warn('LocalStorage cheio, limpando cache antigo');
                this.clearAllCache();
                localStorage.setItem(this.prefix + key, JSON.stringify(value));
            } else {
                console.error('Erro ao salvar no localStorage:', error);
            }
        }
    }

    /**
     * Obtém item do localStorage
     * @param {string} key - Chave
     * @returns {any} Valor ou null
     */
    getItem(key) {
        try {
            const fullKey = this.prefix + key;
            const value = localStorage.getItem(fullKey);
            return value ? JSON.parse(value) : null;
        } catch (error) {
            console.error('Erro ao ler localStorage:', error);
            return null;
        }
    }

    /**
     * Remove item do localStorage
     * @param {string} key - Chave
     */
    removeItem(key) {
        try {
            const fullKey = this.prefix + key;
            localStorage.removeItem(fullKey);
        } catch (error) {
            console.error('Erro ao remover do localStorage:', error);
        }
    }

    /**
     * Limpa tudo
     */
    clear() {
        try {
            Object.keys(localStorage).forEach(key => {
                if (key.startsWith(this.prefix)) {
                    localStorage.removeItem(key);
                }
            });
        } catch (error) {
            console.error('Erro ao limpar localStorage:', error);
        }
    }

    /**
     * Obtém tamanho do localStorage em KB
     * @returns {number} Tamanho em KB
     */
    getStorageSize() {
        let size = 0;
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith(this.prefix)) {
                size += (localStorage.getItem(key) || '').length;
            }
        });
        return Math.round(size / 1024 * 100) / 100;
    }

    /**
     * Obtém uso do localStorage em percentual
     * @returns {number} Percentual de uso (estimado)
     */
    getStorageUsage() {
        return this.getStorageSize() / 5000 * 100; // Estimativa: 5MB limite
    }
}

// =====================================================
// INSTÂNCIA GLOBAL
// =====================================================
const Storage = new StorageManager();
