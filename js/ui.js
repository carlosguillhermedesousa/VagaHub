/**
 * =====================================================
 * UI.JS - Gerenciamento da Interface do Usuário
 * =====================================================
 *
 * Módulo para renderizar componentes,
 * atualizar DOM e gerenciar eventos da UI
 */

class UIManager {
    constructor() {
        this.currentPage = 1;
        this.itemsPerPage = 12;
        this.isLoading = false;
        this.modal = null;
        this.currentJobData = null;
        this.viewMode = 'grid'; // 'grid' ou 'list'
    }

    // =====================================================
    // INICIALIZAÇÃO
    // =====================================================

    /**
     * Inicializa todos os eventos da UI
     */
    initializeEventListeners() {
        // Navbar
        document.getElementById('searchInput').addEventListener(
            'input',
            Utils.debounce((e) => this.handleSearch(e), 300)
        );
        document.getElementById('clearSearchBtn').addEventListener('click', () => this.clearSearch());
        document.getElementById('favoritesBadge').addEventListener('click', () => this.showFavorites());
        document.getElementById('toggleDarkMode').addEventListener('click', () => this.toggleDarkMode());
        document.getElementById('toggleSidebar').addEventListener('click', () => this.toggleSidebar());
        document.getElementById('closeSidebar').addEventListener('click', () => this.closeSidebar());

        // Sidebar Filters
        document.querySelectorAll('.filter').forEach(filter => {
            filter.addEventListener('change', () => this.updateFilterUI());
        });
        document.getElementById('sortBy').addEventListener('change', (e) => {
            Filters.setSortBy(e.target.value);
            this.applyFilters();
        });
        document.getElementById('applyFilters').addEventListener('click', () => this.applyFilters());
        document.getElementById('clearFilters').addEventListener('click', () => this.clearAllFilters());

        // Advanced Search
        const advancedSearch = Utils.debounce(() => this.handleAdvancedSearch(), 300);
        document.getElementById('advancedSearch').addEventListener('input', advancedSearch);
        document.getElementById('techSearch').addEventListener('input', advancedSearch);
        
        // Location filters
        document.getElementById('citySearch').addEventListener('input', advancedSearch);
        document.getElementById('stateSearch').addEventListener('input', advancedSearch);
        document.getElementById('countrySearch').addEventListener('input', advancedSearch);

        // View toggle
        document.getElementById('toggleViewBtn').addEventListener('click', () => this.toggleViewMode());

        // Pagination
        document.getElementById('prevPageBtn').addEventListener('click', () => this.goToPage(this.currentPage - 1));
        document.getElementById('nextPageBtn').addEventListener('click', () => this.goToPage(this.currentPage + 1));
        document.getElementById('prevPageTopBtn').addEventListener('click', () => this.goToPage(this.currentPage - 1));
        document.getElementById('nextPageTopBtn').addEventListener('click', () => this.goToPage(this.currentPage + 1));

        // Stats
        document.getElementById('showStats').addEventListener('change', (e) => {
            this.toggleStatistics(e.target.checked);
        });

        // Modal
        this.modal = document.getElementById('jobModal');
        document.querySelector('.modal-close').addEventListener('click', () => this.closeModal());
        document.getElementById('modalShareBtn').addEventListener('click', () => this.shareJob());
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) this.closeModal();
        });

        // Reset button
        document.getElementById('resetSearch').addEventListener('click', () => {
            this.clearAllFilters();
            this.applyFilters();
        });

        // Scroll to top
        const scrollBtn = document.getElementById('scrollToTop');
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                scrollBtn.classList.add('show');
            } else {
                scrollBtn.classList.remove('show');
            }
        });
        scrollBtn.addEventListener('click', () => {
            Utils.smoothScroll(document.body, 300);
        });

        // Infinite scroll
        window.addEventListener('scroll', Utils.throttle(() => this.handleInfiniteScroll(), 200));

        // Sidebar overlay click
        document.addEventListener('click', (e) => {
            const sidebar = document.getElementById('sidebar');
            if (!sidebar.contains(e.target) && !e.target.closest('.mobile-menu-btn')) {
                this.closeSidebar();
            }
        });
    }

    // =====================================================
    // RENDERIZAÇÃO PRINCIPAL
    // =====================================================

    /**
     * Renderiza lista de vagas
     * @param {Array} jobs - Array de vagas
     */
    renderJobs(jobs) {
        const container = document.getElementById('jobsContainer');
        const emptyState = document.getElementById('emptyState');
        const paginationContainer = document.getElementById('paginationContainer');

        if (!jobs || jobs.length === 0) {
            container.innerHTML = '';
            emptyState.style.display = 'flex';
            document.getElementById('resultsCount').textContent = 'Nenhuma vaga encontrada';
            paginationContainer.style.display = 'none';
            return;
        }

        emptyState.style.display = 'none';

        // Aplica classe de visualização
        container.className = `jobs-container ${this.viewMode}-view`;

        // Paginação
        const paged = Filters.paginate(this.currentPage, this.itemsPerPage);
        const resultsText = `Mostrando ${paged.items.length} de ${paged.total} vagas`;
        document.getElementById('resultsCount').textContent = resultsText;

        // Atualiza controles de paginação
        this.updatePaginationControls(paged);

        // Renderiza cards
        container.innerHTML = '';
        paged.items.forEach((job, index) => {
            const card = this.createJobCard(job);
            container.appendChild(card);
            // Animação de entrada
            setTimeout(() => card.classList.add('fade-in'), index * 50);
        });
    }

    /**
     * Cria elemento de card de vaga
     * @param {Object} job - Dados da vaga
     * @returns {HTMLElement} Card da vaga
     */
    createJobCard(job) {
        const isFavorite = Storage.isFavorite(job);
        const jobId = Storage.getJobId(job);

        const card = Utils.createElement('div', { class: 'job-card' });

        if (this.viewMode === 'list') {
            // Estrutura para visualização em tabela
            const header = Utils.createElement('div', { class: 'job-header' });
            
            // Logo
            const logo = Utils.createElement('div', { class: 'job-logo' });
            if (job.logo && Utils.isValidUrl(job.logo)) {
                const img = Utils.createElement('img', { src: job.logo, alt: job.company });
                logo.appendChild(img);
            } else {
                logo.innerHTML = '<i class="fas fa-building"></i>';
            }
            header.appendChild(logo);

            // Favorite button (posicionado absoluto)
            const heartBtn = Utils.createElement('button', { class: `job-heart ${isFavorite ? 'active' : ''}` });
            heartBtn.innerHTML = `<i class="fas fa-heart"></i>`;
            heartBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleJobFavorite(job, heartBtn);
            });
            header.appendChild(heartBtn);

            card.appendChild(header);

            // Conteúdo principal
            const content = Utils.createElement('div', { class: 'job-content' });

            // Title
            const title = Utils.createElement('h3', { class: 'job-title' }, job.title);
            content.appendChild(title);

            // Company
            const company = Utils.createElement('p', { class: 'job-company' }, job.company);
            content.appendChild(company);

            // Meta info
            const meta = Utils.createElement('div', { class: 'job-meta' });
            
            const location = Utils.createElement('span', { class: 'meta-item' });
            location.innerHTML = `<i class="fas fa-map-pin"></i> ${job.location}`;
            meta.appendChild(location);

            const type = Utils.createElement('span', { class: 'meta-item' });
            type.innerHTML = `<i class="fas fa-briefcase"></i> ${this.formatJobType(job.type)}`;
            meta.appendChild(type);

            const date = Utils.createElement('span', { class: 'meta-item' });
            date.innerHTML = `<i class="fas fa-calendar"></i> ${Utils.formatRelativeDate(job.published)}`;
            meta.appendChild(date);

            const api = Utils.createElement('span', { class: 'meta-item api-badge' }, job.api.toUpperCase());
            meta.appendChild(api);

            content.appendChild(meta);

            // Description
            const desc = Utils.createElement('p', { class: 'job-description' }, job.description);
            content.appendChild(desc);

            // Tags
            const tagsDiv = Utils.createElement('div', { class: 'job-tags' });
            job.tags.slice(0, 4).forEach(tag => {
                const tagEl = Utils.createElement('span', { class: 'tag' }, tag);
                tagsDiv.appendChild(tagEl);
            });
            content.appendChild(tagsDiv);

            card.appendChild(content);

            // Ações
            const actions = Utils.createElement('div', { class: 'job-actions' });
            const btn = Utils.createElement('button', { class: 'job-action-btn' }, 'Ver Detalhes');
            btn.addEventListener('click', () => this.openJobModal(job));
            actions.appendChild(btn);
            card.appendChild(actions);

        } else {
            // Estrutura original para visualização em grade
            const header = Utils.createElement('div', { class: 'job-header' });
            
            // Logo
            const logo = Utils.createElement('div', { class: 'job-logo' });
            if (job.logo && Utils.isValidUrl(job.logo)) {
                const img = Utils.createElement('img', { src: job.logo, alt: job.company });
                logo.appendChild(img);
            } else {
                logo.innerHTML = '<i class="fas fa-building"></i>';
            }
            header.appendChild(logo);

            // Favorite button
            const heartBtn = Utils.createElement('button', { class: `job-heart ${isFavorite ? 'active' : ''}` });
            heartBtn.innerHTML = `<i class="fas fa-heart"></i>`;
            heartBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleJobFavorite(job, heartBtn);
            });
            header.appendChild(heartBtn);

            card.appendChild(header);

            // Title
            const title = Utils.createElement('h3', { class: 'job-title' }, job.title);
            card.appendChild(title);

            // Company
            const company = Utils.createElement('p', { class: 'job-company' }, job.company);
            card.appendChild(company);

            // Meta info
            const meta = Utils.createElement('div', { class: 'job-meta' });
            
            const location = Utils.createElement('span', { class: 'meta-item' });
            location.innerHTML = `<i class="fas fa-map-pin"></i> ${job.location}`;
            meta.appendChild(location);

            const type = Utils.createElement('span', { class: 'meta-item' });
            type.innerHTML = `<i class="fas fa-briefcase"></i> ${this.formatJobType(job.type)}`;
            meta.appendChild(type);

            const date = Utils.createElement('span', { class: 'meta-item' });
            date.innerHTML = `<i class="fas fa-calendar"></i> ${Utils.formatRelativeDate(job.published)}`;
            meta.appendChild(date);

            const api = Utils.createElement('span', { class: 'meta-item api-badge' }, job.api.toUpperCase());
            meta.appendChild(api);

            card.appendChild(meta);

            // Tags
            const tagsDiv = Utils.createElement('div', { class: 'job-tags' });
            job.tags.slice(0, 5).forEach(tag => {
                const tagEl = Utils.createElement('span', { class: 'tag' }, tag);
                tagsDiv.appendChild(tagEl);
            });
            card.appendChild(tagsDiv);

            // Description
            const desc = Utils.createElement('p', { class: 'job-description' }, job.description);
            card.appendChild(desc);

            // Footer
            const footer = Utils.createElement('div', { class: 'job-footer' });
            const dateSmall = Utils.createElement('span', { class: 'job-date' }, 
                Utils.formatDateBR(job.published));
            footer.appendChild(dateSmall);

            const btn = Utils.createElement('button', { class: 'job-action-btn' }, 'Ver Detalhes');
            btn.addEventListener('click', () => this.openJobModal(job));
            footer.appendChild(btn);

            card.appendChild(footer);
        }

        // Click event
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.job-heart') && !e.target.closest('.job-action-btn')) {
                this.openJobModal(job);
            }
        });

        return card;
    }

    // =====================================================
    // MODAL
    // =====================================================

    /**
     * Abre modal com detalhes da vaga
     * @param {Object} job - Dados da vaga
     */
    openJobModal(job) {
        this.currentJobData = job;
        const isFavorite = Storage.isFavorite(job);

        // Preenche dados
        document.getElementById('modalTitle').textContent = job.title;
        document.getElementById('modalCompany').textContent = job.company;
        document.getElementById('modalLocation').textContent = `${job.location} • ${this.formatModality(job.modality)}`;
        document.getElementById('modalType').textContent = this.formatJobType(job.type);
        document.getElementById('modalDate').textContent = Utils.formatDateBR(job.published);
        document.getElementById('modalApi').textContent = job.api.toUpperCase();

        // Tags
        const tagsContainer = document.getElementById('modalTags');
        tagsContainer.innerHTML = '';
        job.tags.forEach(tag => {
            const tagEl = Utils.createElement('span', { class: 'tag' }, tag);
            tagsContainer.appendChild(tagEl);
        });

        // Descrição
        const descDiv = document.getElementById('modalDescription');
        descDiv.innerHTML = `<h4>Descrição da Vaga</h4><p>${job.description}</p>`;

        // Salário (se existir)
        const salaryDiv = document.getElementById('modalSalary');
        if (job.salary) {
            salaryDiv.style.display = 'block';
            salaryDiv.innerHTML = `<i class="fas fa-dollar-sign"></i> ${Utils.formatSalary(job.salary)}`;
        } else {
            salaryDiv.style.display = 'none';
        }

        // Favorite button
        const favBtn = document.getElementById('modalFavoriteBtn');
        if (isFavorite) {
            favBtn.classList.add('active');
            favBtn.innerHTML = '<i class="fas fa-heart"></i>';
        } else {
            favBtn.classList.remove('active');
            favBtn.innerHTML = '<i class="far fa-heart"></i>';
        }
        favBtn.onclick = () => this.toggleModalFavorite();

        // Link de aplicação
        const applyBtn = document.getElementById('modalApplyBtn');
        if (job.url && Utils.isValidUrl(job.url)) {
            applyBtn.href = job.url;
            applyBtn.target = '_blank';
            applyBtn.style.pointerEvents = 'auto';
        } else {
            applyBtn.style.pointerEvents = 'none';
            applyBtn.style.opacity = '0.5';
        }

        // Abre modal
        this.modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    /**
     * Fecha modal
     */
    closeModal() {
        this.modal.classList.remove('active');
        document.body.style.overflow = 'auto';
        this.currentJobData = null;
    }

    // =====================================================
    // DASHBOARD
    // =====================================================

    /**
     * Atualiza dashboard com estatísticas
     * @param {Array} jobs - Array de vagas
     */
    updateDashboard(jobs) {
        const stats = API.getStatistics(jobs);

        // Total
        document.getElementById('totalJobs').textContent = jobs.length;

        // Remote
        document.getElementById('remoteCount').textContent = stats.remote;

        // Top tech
        const topTechs = Filters.getTopTechnologies(1);
        const topTech = topTechs.length > 0 ? topTechs[0].tech : '--';
        document.getElementById('topTech').textContent = topTech;

        // Favorites
        document.getElementById('favoritesCount').textContent = Storage.getFavorites().length;
        document.getElementById('favoritesBadge').querySelector('.badge').textContent = 
            Storage.getFavorites().length;
    }

    /**
     * Atualiza seção de estatísticas
     */
    updateStatistics() {
        const stats = API.getStatistics(Filters.filteredJobs);

        // APIs
        const apiStats = document.getElementById('apiStats');
        apiStats.innerHTML = '';
        Object.entries(stats.byApi).forEach(([api, count]) => {
            const item = Utils.createElement('div', { class: 'stat-item' });
            const label = Utils.createElement('span', { class: 'stat-label' }, 
                api.charAt(0).toUpperCase() + api.slice(1));
            const value = Utils.createElement('span', { class: 'stat-value' }, count.toString());
            item.appendChild(label);
            item.appendChild(value);
            apiStats.appendChild(item);
        });

        // Tecnologias
        const techStats = document.getElementById('techStats');
        techStats.innerHTML = '';
        Filters.getTopTechnologies(5).forEach(({ tech, count }) => {
            const item = Utils.createElement('div', { class: 'stat-item' });
            const label = Utils.createElement('span', { class: 'stat-label' }, tech);
            const value = Utils.createElement('span', { class: 'stat-value' }, count.toString());
            item.appendChild(label);
            item.appendChild(value);
            techStats.appendChild(item);
        });

        // Modalidades
        const modalityStats = document.getElementById('modalityStats');
        modalityStats.innerHTML = '';
        Object.entries(stats.byModality).forEach(([modality, count]) => {
            const item = Utils.createElement('div', { class: 'stat-item' });
            const label = Utils.createElement('span', { class: 'stat-label' }, this.formatModality(modality));
            const value = Utils.createElement('span', { class: 'stat-value' }, count.toString());
            item.appendChild(label);
            item.appendChild(value);
            modalityStats.appendChild(item);
        });
    }

    /**
     * Toggle de estatísticas
     * @param {boolean} show - Mostrar ou esconder
     */
    toggleStatistics(show) {
        const section = document.getElementById('statsSection');
        if (show) {
            this.updateStatistics();
            section.style.display = 'block';
        } else {
            section.style.display = 'none';
        }
    }

    // =====================================================
    // FILTROS
    // =====================================================

    /**
     * Atualiza UI dos filtros baseado nos checkboxes
     */
    updateFilterUI() {
        // Coleta valores dos checkboxes
        const employmentTypes = Array.from(
            document.querySelectorAll('.filter[data-type="employment-type"]:checked')
        ).map(el => el.value);

        const modalities = Array.from(
            document.querySelectorAll('.filter[data-type="modality"]:checked')
        ).map(el => el.value);

        const levels = Array.from(
            document.querySelectorAll('.filter[data-type="level"]:checked')
        ).map(el => el.value);

        const apis = Array.from(
            document.querySelectorAll('.filter[data-type="api"]:checked')
        ).map(el => el.value);

        // Atualiza filtros
        Filters.setEmploymentTypes(employmentTypes);
        Filters.setModalities(modalities);
        Filters.setLevels(levels);
        Filters.setApis(apis);
    }

    /**
     * Aplica filtros da sidebar
     */
    applyFilters() {
        this.updateFilterUI();

        // Advanced search
        const advancedText = document.getElementById('advancedSearch').value;
        const techText = document.getElementById('techSearch').value;
        const cityText = document.getElementById('citySearch').value;
        const stateText = document.getElementById('stateSearch').value;
        const countryText = document.getElementById('countrySearch').value;

        Filters.setSearchTerm(advancedText);
        Filters.setTechnologies(techText ? techText.split(',').map(t => t.trim()) : []);
        Filters.setCity(cityText);
        Filters.setState(stateText);
        Filters.setCountry(countryText);

        // Aplica
        this.currentPage = 1;
        const filtered = Filters.applyFilters(API.getAllJobs());
        
        this.renderJobs(filtered);
        this.updateDashboard(filtered);
        this.showToast('Filtros aplicados com sucesso', 'success');
        this.closeSidebar();
    }

    /**
     * Limpa todos os filtros
     */
    clearAllFilters() {
        // Reseta UI
        document.querySelectorAll('.filter').forEach(el => el.checked = false);
        document.getElementById('sortBy').value = 'recent';
        document.getElementById('advancedSearch').value = '';
        document.getElementById('techSearch').value = '';
        document.getElementById('citySearch').value = '';
        document.getElementById('stateSearch').value = '';
        document.getElementById('countrySearch').value = '';

        // Reseta filtros
        Filters.resetFilters();
        
        // Reaplica com tudo
        const all = API.getAllJobs();
        this.currentPage = 1;
        this.renderJobs(all);
        this.updateDashboard(all);
        this.showToast('Filtros limpos', 'info');
    }

    /**
     * Busca avançada
     */
    handleAdvancedSearch() {
        // Atualiza filtros avançados
        const advancedSearch = document.getElementById('advancedSearch').value;
        const techSearch = document.getElementById('techSearch').value;
        const citySearch = document.getElementById('citySearch').value;
        const stateSearch = document.getElementById('stateSearch').value;
        const countrySearch = document.getElementById('countrySearch').value;

        Filters.setSearchTerm(advancedSearch);
        Filters.setTechnologies(techSearch ? techSearch.split(',').map(t => t.trim()) : []);
        Filters.setCity(citySearch);
        Filters.setState(stateSearch);
        Filters.setCountry(countrySearch);

        this.currentPage = 1;
        this.applyFilters();
    }

    // =====================================================
    // BUSCA
    // =====================================================

    /**
     * Manipula busca da navbar
     * @param {Event} e - Event
     */
    handleSearch(e) {
        const term = e.target.value;
        const clearBtn = document.getElementById('clearSearchBtn');

        if (term) {
            clearBtn.style.display = 'block';
        } else {
            clearBtn.style.display = 'none';
        }

        Filters.setSearchTerm(term);
        this.currentPage = 1;
        const filtered = Filters.applyFilters(API.getAllJobs());
        this.renderJobs(filtered);
        this.updateDashboard(filtered);

        // Adiciona ao histórico
        if (term.length > 2) {
            Storage.addSearchHistory(term);
        }
    }

    /**
     * Limpa busca
     */
    clearSearch() {
        document.getElementById('searchInput').value = '';
        document.getElementById('clearSearchBtn').style.display = 'none';
        Filters.setSearchTerm('');
        this.currentPage = 1;
        const all = API.getAllJobs();
        this.renderJobs(all);
        this.updateDashboard(all);
    }

    // =====================================================
    // FAVORITOS
    // =====================================================

    /**
     * Toggle favorito de uma vaga (card)
     * @param {Object} job - Dados da vaga
     * @param {HTMLElement} button - Botão de favorito
     */
    toggleJobFavorite(job, button) {
        const added = Storage.toggleFavorite(job);
        button.classList.toggle('active', added);
        
        if (added) {
            this.showToast(`${job.title} adicionado aos favoritos`, 'success');
        } else {
            this.showToast(`${job.title} removido dos favoritos`, 'info');
        }

        this.updateDashboard(API.getAllJobs());
    }

    /**
     * Toggle favorito do modal
     */
    toggleModalFavorite() {
        if (!this.currentJobData) return;

        const added = Storage.toggleFavorite(this.currentJobData);
        const favBtn = document.getElementById('modalFavoriteBtn');

        if (added) {
            favBtn.classList.add('active');
            favBtn.innerHTML = '<i class="fas fa-heart"></i>';
            this.showToast('Adicionado aos favoritos', 'success');
        } else {
            favBtn.classList.remove('active');
            favBtn.innerHTML = '<i class="far fa-heart"></i>';
            this.showToast('Removido dos favoritos', 'info');
        }

        this.updateDashboard(API.getAllJobs());
    }

    /**
     * Mostra página de favoritos
     */
    showFavorites() {
        const favorites = Storage.getFavorites();
        Filters.applyFilters(favorites);
        this.currentPage = 1;
        this.renderJobs(Filters.filteredJobs);
        this.showToast(`${favorites.length} vaga(s) favoritada(s)`, 'info');
    }

    // =====================================================
    // COMPARTILHAMENTO
    // =====================================================

    /**
     * Compartilha vaga
     */
    shareJob() {
        if (!this.currentJobData) return;

        const job = this.currentJobData;
        const text = `Confira essa vaga: ${job.title} na ${job.company} - VagaHub`;
        const url = window.location.origin;

        if (navigator.share) {
            navigator.share({
                title: job.title,
                text: text,
                url: url
            }).catch(err => {
                if (err.name !== 'AbortError') {
                    this.copyToClipboard(text);
                }
            });
        } else {
            this.copyToClipboard(text);
        }
    }

    /**
     * Copia texto para clipboard
     * @param {string} text - Texto a copiar
     */
    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            this.showToast('Compartilhado para clipboard', 'success');
        }).catch(() => {
            this.showToast('Erro ao compartilhar', 'error');
        });
    }

    // =====================================================
    // SIDEBAR
    // =====================================================

    /**
     * Toggle da sidebar
     */
    toggleSidebar() {
        document.getElementById('sidebar').classList.toggle('active');
    }

    /**
     * Fecha sidebar
     */
    closeSidebar() {
        document.getElementById('sidebar').classList.remove('active');
    }

    // =====================================================
    // DARK MODE
    // =====================================================

    /**
     * Toggle dark mode
     */
    toggleDarkMode() {
        const html = document.documentElement;
        const currentTheme = html.getAttribute('data-theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        html.setAttribute('data-theme', newTheme);
        Storage.setTheme(newTheme);
        this.showToast(`Modo ${newTheme === 'dark' ? 'escuro' : 'claro'} ativado`, 'info');
    }

    // =====================================================
    // INFINITE SCROLL
    // =====================================================

    /**
     * Manipula scroll infinito
     */
    handleInfiniteScroll() {
        const container = document.getElementById('jobsContainer');
        if (!container || container.children.length === 0) return;

        const lastCard = container.lastElementChild;
        const lastCardOffset = lastCard.offsetTop + lastCard.clientHeight;
        const pageOffset = window.pageYOffset + window.innerHeight;

        // Se chegou perto do final, carrega mais
        if (pageOffset >= lastCardOffset - 500) {
            this.loadMoreJobs();
        }
    }

    /**
     * Carrega mais vagas
     */
    loadMoreJobs() {
        const totalPages = Math.ceil(Filters.filteredJobs.length / this.itemsPerPage);
        
        if (this.currentPage < totalPages) {
            this.currentPage++;
            const paged = Filters.paginate(this.currentPage, this.itemsPerPage);
            
            const container = document.getElementById('jobsContainer');
            paged.items.forEach((job) => {
                const card = this.createJobCard(job);
                container.appendChild(card);
                card.classList.add('fade-in');
            });
        }
    }

    // =====================================================
    // LOADING STATE
    // =====================================================

    /**
     * Mostra loading
     */
    showLoading() {
        document.getElementById('loadingContainer').style.display = 'flex';
        this.isLoading = true;
    }

    /**
     * Esconde loading
     */
    hideLoading() {
        document.getElementById('loadingContainer').style.display = 'none';
        this.isLoading = false;
    }

    // =====================================================
    // NOTIFICAÇÕES (TOAST)
    // =====================================================

    /**
     * Mostra notificação toast
     * @param {string} message - Mensagem
     * @param {string} type - Tipo: 'success', 'error', 'warning', 'info'
     * @param {number} duration - Duração em ms
     */
    showToast(message, type = 'info', duration = 3000) {
        const container = document.getElementById('toastContainer');
        const toast = Utils.createElement('div', { class: `toast ${type}` });

        // Ícone
        const iconMap = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };

        const icon = Utils.createElement('i', { class: `fas ${iconMap[type]}` });
        toast.appendChild(icon);

        // Mensagem
        const msg = Utils.createElement('span', {}, message);
        toast.appendChild(msg);

        container.appendChild(toast);

        // Auto remove
        setTimeout(() => {
            toast.style.animation = 'slideInRight 300ms ease reverse';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    // =====================================================
    // FORMATADORES
    // =====================================================

    /**
     * Formata tipo de emprego
     * @param {string} type - Tipo
     * @returns {string} Tipo formatado
     */
    formatJobType(type) {
        const map = {
            'full-time': 'Full-time',
            'part-time': 'Part-time',
            'contract': 'Contrato',
            'internship': 'Estágio'
        };
        return map[type] || type;
    }

    /**
     * Formata modalidade
     * @param {string} modality - Modalidade
     * @returns {string} Modalidade formatada
     */
    formatModality(modality) {
        const map = {
            'remote': 'Remoto',
            'hybrid': 'Híbrido',
            'on-site': 'Presencial'
        };
        return map[modality] || modality;
    }

    // =====================================================
    // VISUALIZAÇÃO E PAGINAÇÃO
    // =====================================================

    /**
     * Alterna entre visualização em grade e lista
     */
    toggleViewMode() {
        const toggleBtn = document.getElementById('toggleViewBtn');
        const icon = toggleBtn.querySelector('i');
        const span = toggleBtn.querySelector('span');

        this.viewMode = this.viewMode === 'grid' ? 'list' : 'grid';

        if (this.viewMode === 'list') {
            icon.className = 'fas fa-list';
            span.textContent = 'Lista';
            toggleBtn.classList.add('active');
        } else {
            icon.className = 'fas fa-th';
            span.textContent = 'Grade';
            toggleBtn.classList.remove('active');
        }

        // Re-renderiza com nova visualização
        this.renderJobs(Filters.filteredJobs);
        this.showToast(`Visualização em ${this.viewMode === 'grid' ? 'grade' : 'lista'} ativada`, 'info');
    }

    /**
     * Atualiza controles de paginação
     * @param {Object} pagination - Dados de paginação
     */
    updatePaginationControls(pagination) {
        const containers = [
            document.getElementById('paginationContainer'),
            document.getElementById('paginationTopContainer')
        ];
        const prevBtns = [
            document.getElementById('prevPageBtn'),
            document.getElementById('prevPageTopBtn')
        ];
        const nextBtns = [
            document.getElementById('nextPageBtn'),
            document.getElementById('nextPageTopBtn')
        ];
        const infos = [
            document.getElementById('paginationInfo'),
            document.getElementById('paginationTopInfo')
        ];

        if (pagination.totalPages <= 1) {
            containers.forEach(container => container.style.display = 'none');
            return;
        }

        containers.forEach(container => container.style.display = 'flex');
        infos.forEach(info => info.textContent = `Página ${pagination.page} de ${pagination.totalPages}`);

        const hasPrev = pagination.hasPrev;
        const hasNext = pagination.hasNext;

        prevBtns.forEach(btn => btn.disabled = !hasPrev);
        nextBtns.forEach(btn => btn.disabled = !hasNext);
    }

    /**
     * Navega para uma página específica
     * @param {number} page - Número da página
     */
    goToPage(page) {
        const totalPages = Math.ceil(Filters.filteredJobs.length / this.itemsPerPage);

        if (page < 1 || page > totalPages) return;

        this.currentPage = page;
        this.renderJobs(Filters.filteredJobs);

        // Scroll para o topo das vagas
        const jobsSection = document.querySelector('.results-header');
        if (jobsSection) {
            jobsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
}

// =====================================================
// INSTÂNCIA GLOBAL
// =====================================================
const UI = new UIManager();
