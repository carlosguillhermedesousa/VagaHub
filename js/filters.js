/**
 * =====================================================
 * FILTERS.JS - Lógica de Filtros e Busca
 * =====================================================
 *
 * Módulo para gerenciar filtros avançados,
 * buscas e ordenação de vagas
 */

class FilterManager {
    constructor() {
        this.filters = {
            searchTerm: '',
            technologies: [],
            city: '',
            state: '',
            country: '',
            employmentTypes: [],
            modalities: [],
            levels: [],
            apis: ['remoteok', 'remotive', 'arbeitnow'],
            sortBy: 'recent'
        };
        this.originalJobs = [];
        this.filteredJobs = [];
    }

    // =====================================================
    // SETTERS DE FILTROS
    // =====================================================

    /**
     * Define termo de busca
     * @param {string} term - Termo de busca
     */
    setSearchTerm(term) {
        this.filters.searchTerm = Utils.normalizeSearch(term);
    }

    /**
     * Define tecnologias a filtrar
     * @param {Array} techs - Array de tecnologias
     */
    setTechnologies(techs) {
        this.filters.technologies = techs.map(t => Utils.normalizeSearch(t));
    }

    /**
     * Define localização
     * @param {string} location - Localização
     */
    setLocation(location) {
        this.filters.location = Utils.normalizeSearch(location);
    }

    /**
     * Define cidade
     * @param {string} city - Cidade
     */
    setCity(city) {
        this.filters.city = Utils.normalizeSearch(city);
    }

    /**
     * Define estado
     * @param {string} state - Estado
     */
    setState(state) {
        this.filters.state = Utils.normalizeSearch(state);
    }

    /**
     * Define país
     * @param {string} country - País
     */
    setCountry(country) {
        this.filters.country = Utils.normalizeSearch(country);
    }

    /**
     * Define tipos de emprego
     * @param {Array} types - Array de tipos
     */
    setEmploymentTypes(types) {
        this.filters.employmentTypes = types;
    }

    /**
     * Define modalidades
     * @param {Array} modalities - Array de modalidades
     */
    setModalities(modalities) {
        this.filters.modalities = modalities;
    }

    /**
     * Define níveis
     * @param {Array} levels - Array de níveis
     */
    setLevels(levels) {
        this.filters.levels = levels;
    }

    /**
     * Define APIs a incluir
     * @param {Array} apis - Array de APIs
     */
    setApis(apis) {
        this.filters.apis = apis;
    }

    /**
     * Define ordenação
     * @param {string} sortBy - Campo para ordenar
     */
    setSortBy(sortBy) {
        this.filters.sortBy = sortBy;
    }

    // =====================================================
    // GETTERS DE FILTROS
    // =====================================================

    /**
     * Obtém todos os filtros
     * @returns {Object} Objeto com filtros
     */
    getFilters() {
        return { ...this.filters };
    }

    /**
     * Reseta todos os filtros ao estado padrão
     */
    resetFilters() {
        this.filters = {
            searchTerm: '',
            technologies: [],
            location: '',
            employmentTypes: [],
            modalities: [],
            levels: [],
            apis: ['remoteok', 'remotive', 'arbeitnow'],
            sortBy: 'recent'
        };
    }

    // =====================================================
    // FILTRAGEM
    // =====================================================

    /**
     * Aplica filtros ao array de vagas
     * @param {Array} jobs - Array de vagas original
     * @returns {Array} Array filtrado e ordenado
     */
    applyFilters(jobs = this.originalJobs) {
        this.originalJobs = jobs;
        let filtered = [...jobs];

        // Filtro 1: By Search Term
        if (this.filters.searchTerm) {
            filtered = this.filterBySearchTerm(filtered);
        }

        // Filtro 2: By API
        if (this.filters.apis.length > 0) {
            filtered = filtered.filter(job => 
                this.filters.apis.includes(job.api)
            );
        }

        // Filtro 3: By Employment Types
        if (this.filters.employmentTypes.length > 0) {
            filtered = filtered.filter(job =>
                this.filters.employmentTypes.includes(job.type)
            );
        }

        // Filtro 4: By Modalities
        if (this.filters.modalities.length > 0) {
            filtered = filtered.filter(job =>
                this.filters.modalities.includes(job.modality)
            );
        }

        // Filtro 5: By Levels
        if (this.filters.levels.length > 0) {
            filtered = filtered.filter(job =>
                this.filters.levels.includes(job.level)
            );
        }

        // Filtro 6: By Location (City, State, Country)
        if (this.filters.city || this.filters.state || this.filters.country) {
            filtered = this.filterByLocation(filtered);
        }

        // Filtro 7: By Technologies
        if (this.filters.technologies.length > 0) {
            filtered = this.filterByTechnologies(filtered);
        }

        // Sort
        filtered = this.sortJobs(filtered);

        this.filteredJobs = filtered;
        return filtered;
    }

    /**
     * Filtra por termo de busca em múltiplos campos
     * @param {Array} jobs - Array de vagas
     * @returns {Array} Array filtrado
     */
    filterBySearchTerm(jobs) {
        const term = this.filters.searchTerm;
        if (!term) return jobs;

        return jobs.filter(job => {
            const searchFields = [
                job.title,
                job.company,
                job.description,
                job.location,
                ...job.tags
            ].map(field => Utils.normalizeSearch(field || ''));

            return searchFields.some(field => field.includes(term));
        });
    }

    /**
     * Filtra por localização (cidade, estado, país)
     * @param {Array} jobs - Array de vagas
     * @returns {Array} Array filtrado
     */
    filterByLocation(jobs) {
        const { city, state, country } = this.filters;
        if (!city && !state && !country) return jobs;

        return jobs.filter(job => {
            const jobLocation = Utils.normalizeSearch(job.location);
            
            // Verifica se qualquer um dos filtros de localização corresponde
            const matchesCity = !city || jobLocation.includes(city);
            const matchesState = !state || jobLocation.includes(state);
            const matchesCountry = !country || jobLocation.includes(country);
            
            return matchesCity && matchesState && matchesCountry;
        });
    }

    /**
     * Filtra por tecnologias
     * @param {Array} jobs - Array de vagas
     * @returns {Array} Array filtrado
     */
    filterByTechnologies(jobs) {
        const techs = this.filters.technologies;
        if (techs.length === 0) return jobs;

        return jobs.filter(job => {
            const jobTechs = job.tags.map(t => Utils.normalizeSearch(t));
            return techs.some(tech => jobTechs.some(jt => jt.includes(tech)));
        });
    }

    /**
     * Ordena vagas
     * @param {Array} jobs - Array de vagas
     * @returns {Array} Array ordenado
     */
    sortJobs(jobs) {
        const sortBy = this.filters.sortBy;
        const sorted = [...jobs];

        switch (sortBy) {
            case 'recent':
                sorted.sort((a, b) => {
                    const dateA = new Date(a.published);
                    const dateB = new Date(b.published);
                    return dateB - dateA;
                });
                break;

            case 'company':
                sorted.sort((a, b) =>
                    a.company.localeCompare(b.company)
                );
                break;

            case 'title':
                sorted.sort((a, b) =>
                    a.title.localeCompare(b.title)
                );
                break;

            default:
                // recent por padrão
                sorted.sort((a, b) => {
                    const dateA = new Date(a.published);
                    const dateB = new Date(b.published);
                    return dateB - dateA;
                });
        }

        return sorted;
    }

    // =====================================================
    // BUSCA AVANÇADA
    // =====================================================

    /**
     * Busca avançada com múltiplos critérios
     * @param {Object} criteria - Critérios de busca
     * @returns {Array} Array filtrado
     */
    advancedSearch(criteria) {
        let results = this.originalJobs;

        if (criteria.title) {
            results = results.filter(job =>
                Utils.normalizeSearch(job.title).includes(Utils.normalizeSearch(criteria.title))
            );
        }

        if (criteria.company) {
            results = results.filter(job =>
                Utils.normalizeSearch(job.company).includes(Utils.normalizeSearch(criteria.company))
            );
        }

        if (criteria.description) {
            results = results.filter(job =>
                Utils.normalizeSearch(job.description).includes(Utils.normalizeSearch(criteria.description))
            );
        }

        if (criteria.location) {
            results = results.filter(job =>
                Utils.normalizeSearch(job.location).includes(Utils.normalizeSearch(criteria.location))
            );
        }

        return results;
    }

    /**
     * Busca com fuzzy matching (busca aproximada)
     * @param {string} query - Termo de busca
     * @param {Array} jobs - Array de vagas
     * @returns {Array} Array com resultados
     */
    fuzzySearch(query, jobs = this.originalJobs) {
        if (!query) return jobs;

        const normalizedQuery = Utils.normalizeSearch(query).split(' ');

        return jobs
            .map(job => {
                let score = 0;
                const searchText = Utils.normalizeSearch(
                    `${job.title} ${job.company} ${job.description}`
                );

                // Pontuação por correspondência
                normalizedQuery.forEach(word => {
                    if (searchText.includes(word)) {
                        score += 2;
                    }
                    if (Utils.normalizeSearch(job.title).includes(word)) {
                        score += 5;
                    }
                    if (Utils.normalizeSearch(job.company).includes(word)) {
                        score += 4;
                    }
                });

                return { job, score };
            })
            .filter(item => item.score > 0)
            .sort((a, b) => b.score - a.score)
            .map(item => item.job);
    }

    // =====================================================
    // AGREGAÇÃO E ESTATÍSTICAS
    // =====================================================

    /**
     * Obtém tecnologias unicamente em vagas filtradas
     * @returns {Array} Array de tecnologias
     */
    getAvailableTechnologies() {
        const techs = new Set();
        this.filteredJobs.forEach(job => {
            job.tags.forEach(tag => techs.add(tag));
        });
        return Array.from(techs).sort();
    }

    /**
     * Obtém localizações únicas em vagas filtradas
     * @returns {Array} Array de localizações
     */
    getAvailableLocations() {
        const locations = new Set();
        this.filteredJobs.forEach(job => {
            locations.add(job.location);
        });
        return Array.from(locations).sort();
    }

    /**
     * Obtém empresas únicas
     * @returns {Array} Array de empresas
     */
    getAvailableCompanies() {
        const companies = new Set();
        this.filteredJobs.forEach(job => {
            companies.add(job.company);
        });
        return Array.from(companies).sort();
    }

    /**
     * Conta vagas por categoria
     * @returns {Object} Objeto com contagens
     */
    getCountsByCategory() {
        return {
            byApi: Utils.countFrequency(this.filteredJobs.map(j => j.api)),
            byType: Utils.countFrequency(this.filteredJobs.map(j => j.type)),
            byModality: Utils.countFrequency(this.filteredJobs.map(j => j.modality)),
            byLevel: Utils.countFrequency(this.filteredJobs.map(j => j.level)),
            byLocation: Utils.countFrequency(this.filteredJobs.map(j => j.location))
        };
    }

    /**
     * Obtém tecnologias mais requisitadas
     * @param {number} limit - Quantidade máxima
     * @returns {Array} Array com tecnologias ordenadas
     */
    getTopTechnologies(limit = 10) {
        const techFreq = {};

        this.filteredJobs.forEach(job => {
            job.tags.forEach(tag => {
                techFreq[tag] = (techFreq[tag] || 0) + 1;
            });
        });

        return Object.entries(techFreq)
            .map(([tech, count]) => ({ tech, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, limit);
    }

    /**
     * Paginação de resultados
     * @param {number} page - Número da página (começa em 1)
     * @param {number} perPage - Itens por página
     * @returns {Object} Objeto com dados de paginação
     */
    paginate(page = 1, perPage = 10) {
        const total = this.filteredJobs.length;
        const totalPages = Math.ceil(total / perPage);
        const start = (page - 1) * perPage;
        const end = start + perPage;
        const items = this.filteredJobs.slice(start, end);

        return {
            items,
            page,
            perPage,
            total,
            totalPages,
            hasNext: page < totalPages,
            hasPrev: page > 1
        };
    }

    // =====================================================
    // VALIDAÇÃO
    // =====================================================

    /**
     * Verifica se filtros estão ativos
     * @returns {boolean} Se há filtros aplicados
     */
    hasActiveFilters() {
        return (
            this.filters.searchTerm.length > 0 ||
            this.filters.technologies.length > 0 ||
            this.filters.city.length > 0 ||
            this.filters.state.length > 0 ||
            this.filters.country.length > 0 ||
            this.filters.employmentTypes.length > 0 ||
            this.filters.modalities.length > 0 ||
            this.filters.levels.length > 0 ||
            this.filters.apis.length < 3
        );
    }

    /**
     * Obtém status dos filtros em texto
     * @returns {string} Descrição dos filtros ativos
     */
    getFilterStatus() {
        const active = [];

        if (this.filters.searchTerm) active.push(`Busca: "${this.filters.searchTerm}"`);
        if (this.filters.technologies.length) active.push(`${this.filters.technologies.length} tecnologia(s)`);
        if (this.filters.location) active.push(`Local: ${this.filters.location}`);
        if (this.filters.employmentTypes.length) active.push(`${this.filters.employmentTypes.length} tipo(s)`);
        if (this.filters.modalities.length) active.push(`${this.filters.modalities.length} modalidade(s)`);
        if (this.filters.levels.length) active.push(`${this.filters.levels.length} nível(is)`);

        if (active.length === 0) return 'Nenhum filtro ativo';
        return active.join(' • ');
    }
}

// =====================================================
// INSTÂNCIA GLOBAL
// =====================================================
const Filters = new FilterManager();
