/**
 * =====================================================
 * API.JS - Consumo de APIs de Vagas
 * =====================================================
 *
 * Módulo para integração com as três APIs:
 * - RemoteOK
 * - Remotive
 * - Arbeitnow
 */

class JobApiManager {
    constructor() {
        this.cache = new Utils.SimpleCache(3600000); // 1 hora de cache
        this.apis = {
            remoteok: {
                url: 'https://remoteok.com/api',
                name: 'RemoteOK',
                color: '#4A90E2'
            },
            remotive: {
                url: 'https://remotive.com/api/remote-jobs',
                name: 'Remotive',
                color: '#7B68EE'
            },
            arbeitnow: {
                url: 'https://www.arbeitnow.com/api/job-board-api',
                name: 'Arbeitnow',
                color: '#FF6B6B'
            }
        };
        this.timeout = 8000;
        this.allJobs = [];
    }

    // =====================================================
    // FETCH COM TIMEOUT
    // =====================================================

    /**
     * Faz fetch com timeout
     * @param {string} url - URL
     * @param {number} timeout - Timeout em ms
     * @returns {Promise} Promise com resposta
     */
    async fetchWithTimeout(url, timeout = 8000) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        try {
            const response = await fetch(url, {
                signal: controller.signal,
                headers: {
                    'Accept': 'application/json'
                }
            });
            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            clearTimeout(timeoutId);
            if (error.name === 'AbortError') {
                throw new Error('Timeout na requisição');
            }
            throw error;
        }
    }

    // =====================================================
    // REMOTEOK
    // =====================================================

    /**
     * Busca vagas na RemoteOK
     * @returns {Promise} Array de vagas
     */
    async fetchRemoteOK() {
        const cacheKey = 'remoteok_jobs';
        const cached = this.cache.get(cacheKey);
        if (cached) return cached;

        try {
            const data = await this.fetchWithTimeout(this.apis.remoteok.url);
            
            // RemoteOK retorna array direto
            const jobs = Array.isArray(data) ? data : [];

            const mapped = jobs
                .filter(job => job && job.id) // Remove inválidos
                .map(job => ({
                    id: job.id.toString(),
                    api: 'remoteok',
                    title: this.getField(job, ['title', 'job_title', 'position', 'name'], 'Sem título'),
                    company: this.getField(job, ['company_name', 'company', 'employer', 'company_short'], 'Empresa não informada'),
                    location: this.parseLocation(
                        this.getField(job, ['location', 'job_location', 'region', 'country'], 'Remoto')
                    ),
                    type: this.parseJobType(this.getField(job, ['job_type', 'type', 'employment_type'], '')),
                    modality: this.parseModality(job),
                    level: this.parseLevel(this.getField(job, ['title', 'position', 'name'], '')),
                    description: this.parseDescription(
                        this.getField(job, ['description', 'job_description', 'summary', 'content'], '')
                    ),
                    tags: this.parseTags(job),
                    salary: this.getField(job, ['salary_range', 'salary', 'compensation'], null) || null,
                    url: this.getField(job, ['url', 'job_url', 'link'], ''),
                    logo: this.getField(job, ['company_logo', 'logo', 'company_logo_url'], null) || null,
                    published: this.getField(job, ['date_posted', 'created_at', 'posted_date'], new Date().toISOString()) || new Date().toISOString(),
                    source: 'RemoteOK'
                }));

            this.cache.set(cacheKey, mapped);
            return mapped;
        } catch (error) {
            console.error('Erro ao buscar RemoteOK:', error);
            return [];
        }
    }

    // =====================================================
    // REMOTIVE
    // =====================================================

    /**
     * Busca vagas na Remotive
     * @returns {Promise} Array de vagas
     */
    async fetchRemotive() {
        const cacheKey = 'remotive_jobs';
        const cached = this.cache.get(cacheKey);
        if (cached) return cached;

        try {
            const data = await this.fetchWithTimeout(this.apis.remotive.url);
            
            const jobs = data.jobs || [];

            const mapped = jobs
                .filter(job => job && job.id)
                .map(job => ({
                    id: job.id.toString(),
                    api: 'remotive',
                    title: this.getField(job, ['title', 'job_title', 'position', 'name'], 'Sem título'),
                    company: this.getField(job, ['company_name', 'company', 'employer', 'company_short'], 'Empresa não informada'),
                    location: this.parseLocation(
                        this.getField(job, ['location', 'job_location', 'region', 'country'], 'Remoto')
                    ),
                    type: this.parseJobType(this.getField(job, ['employment_type', 'type', 'job_type'], '')),
                    modality: 'remote', // Remotive é apenas remoto
                    level: this.parseLevel(this.getField(job, ['title', 'position', 'name'], '')),
                    description: this.parseDescription(
                        this.getField(job, ['description', 'job_description', 'summary', 'content'], '')
                    ),
                    tags: this.parseTags(job),
                    salary: null,
                    url: this.getField(job, ['url', 'job_url', 'link'], ''),
                    logo: this.getField(job, ['company_logo_url', 'company_logo', 'logo', 'company_image'], null) || null,
                    published: this.getField(job, ['publication_date', 'created_at', 'posted_date'], new Date().toISOString()) || new Date().toISOString(),
                    source: 'Remotive'
                }));

            this.cache.set(cacheKey, mapped);
            return mapped;
        } catch (error) {
            console.error('Erro ao buscar Remotive:', error);
            return [];
        }
    }

    // =====================================================
    // ARBEITNOW
    // =====================================================

    /**
     * Busca vagas na Arbeitnow
     * @returns {Promise} Array de vagas
     */
    async fetchArbeitnow() {
        const cacheKey = 'arbeitnow_jobs';
        const cached = this.cache.get(cacheKey);
        if (cached) return cached;

        try {
            const data = await this.fetchWithTimeout(this.apis.arbeitnow.url);
            
            const jobs = Array.isArray(data) ? data : (data.data || []);

            const mapped = jobs
                .filter(job => job && job.id)
                .map(job => ({
                    id: job.id.toString(),
                    api: 'arbeitnow',
                    title: this.getField(job, ['title', 'job_title', 'position', 'name'], 'Sem título'),
                    company: this.getField(job, ['company_name', 'company', 'employer', 'company_short'], 'Empresa não informada'),
                    location: this.parseLocation(
                        this.getField(job, ['location', 'job_location', 'region', 'country'], 'Não informado')
                    ),
                    type: this.parseJobType(this.getField(job, ['job_type', 'type', 'employment_type'], '')),
                    modality: this.parseModality(job),
                    level: this.parseLevel(this.getField(job, ['title', 'position', 'name'], '')),
                    description: this.parseDescription(
                        this.getField(job, ['description', 'job_description', 'summary', 'content'], '')
                    ),
                    tags: this.parseTags(job),
                    salary: null,
                    url: this.getField(job, ['url', 'job_url', 'link'], ''),
                    logo: null,
                    published: this.getField(job, ['published_at', 'created_at', 'posted_date'], new Date().toISOString()) || new Date().toISOString(),
                    source: 'Arbeitnow'
                }));

            this.cache.set(cacheKey, mapped);
            return mapped;
        } catch (error) {
            console.error('Erro ao buscar Arbeitnow:', error);
            return [];
        }
    }

    // =====================================================
    // FETCH TODAS AS APIs
    // =====================================================

    /**
     * Busca vagas de todas as APIs simultaneamente
     * @returns {Promise} Array com todas as vagas
     */
    async fetchAllJobs() {
        try {
            const [remoteOkJobs, remotiveJobs, arbeitnowJobs] = await Promise.allSettled([
                this.fetchRemoteOK(),
                this.fetchRemotive(),
                this.fetchArbeitnow()
            ]);

            const jobs = [
                remoteOkJobs.status === 'fulfilled' ? remoteOkJobs.value : [],
                remotiveJobs.status === 'fulfilled' ? remotiveJobs.value : [],
                arbeitnowJobs.status === 'fulfilled' ? arbeitnowJobs.value : []
            ].flat();

            // Debug log
            if (jobs.length > 0) {
                console.log('✓ Amostra de vaga extraída:', {
                    title: jobs[0].title,
                    company: jobs[0].company,
                    location: jobs[0].location,
                    api: jobs[0].api
                });
            }

            this.allJobs = jobs;
            Storage.setLastUpdate();
            Storage.setCache('all_jobs', jobs);

            return jobs;
        } catch (error) {
            console.error('Erro ao buscar todas as APIs:', error);
            return [];
        }
    }

    /**
     * Obtém todas as vagas (cached)
     * @returns {Array} Array de vagas
     */
    getAllJobs() {
        return this.allJobs || Storage.getCache('all_jobs') || [];
    }

    // =====================================================
    // FUNCOES AUXILIARES DE EXTRAÇÃO
    // =====================================================

    /**
     * Extrai valor tentando múltiplos nomes de campo
     * @param {Object} obj - Objeto
     * @param {Array} fieldNames - Nomes de campos para tentar
     * @param {string} defaultValue - Valor padrão
     * @returns {string} Valor encontrado ou padrão
     */
    getField(obj, fieldNames, defaultValue = '') {
        if (!obj || typeof obj !== 'object') return defaultValue;
        
        for (const field of fieldNames) {
            const value = obj[field];
            if (value && typeof value === 'string' && value.trim()) {
                return value.trim();
            }
        }
        
        return defaultValue;
    }

    // =====================================================
    // PARSING DE DADOS
    // =====================================================

    /**
     * Faz parsing de localização
     * @param {string} location - Localização bruta
     * @returns {string} Localização parseada
     */
    parseLocation(location) {
        if (!location) return 'Não informado';
        const lower = location.toLowerCase();
        if (lower.includes('remoto') || lower.includes('remote')) return 'Remoto';
        if (lower.includes('online')) return 'Remoto';
        return location.split(',')[0].trim();
    }

    /**
     * Faz parsing do tipo de emprego
     * @param {string} type - Tipo bruto
     * @returns {string} Tipo parseado
     */
    parseJobType(type) {
        if (!type) return 'full-time';
        const lower = type.toLowerCase();
        if (lower.includes('part') || lower.includes('part-time')) return 'part-time';
        if (lower.includes('contract') || lower.includes('freelance')) return 'contract';
        if (lower.includes('intern') || lower.includes('estágio')) return 'internship';
        if (lower.includes('temporary')) return 'contract';
        return 'full-time';
    }

    /**
     * Faz parsing da modalidade de trabalho
     * @param {Object|string} job - Dados da vaga ou string
     * @returns {string} Modalidade
     */
    parseModality(job) {
        const text = typeof job === 'string' ? job : JSON.stringify(job).toLowerCase();
        
        if (text.includes('remoto') || text.includes('remote') || text.includes('100% remote')) {
            return 'remote';
        }
        if (text.includes('híbrido') || text.includes('hybrid') || text.includes('hybrid')) {
            return 'hybrid';
        }
        if (text.includes('on-site') || text.includes('onsite') || text.includes('office')) {
            return 'on-site';
        }
        return 'remote'; // Padrão para plataformas remotas
    }

    /**
     * Faz parsing do nível da vaga
     * @param {string} text - Texto para análise
     * @returns {string} Nível
     */
    parseLevel(text) {
        if (!text) return 'pleno';
        const lower = text.toLowerCase();
        
        if (lower.includes('junior') || lower.includes('jr.') || lower.includes('jr ')) {
            return 'junior';
        }
        if (lower.includes('senior') || lower.includes('sr.') || lower.includes('sr ') || lower.includes('lead')) {
            return 'senior';
        }
        if (lower.includes('intern')) {
            return 'junior';
        }
        return 'pleno';
    }

    /**
     * Faz parsing da descrição
     * @param {string} description - Descrição bruta
     * @returns {string} Descrição parseada
     */
    parseDescription(description) {
        if (!description) return 'Sem descrição disponível';
        if (typeof description !== 'string') {
            description = JSON.stringify(description);
        }
        let desc = Utils.stripHtml(description);
        desc = desc.replace(/\n\n+/g, '\n').trim();
        return Utils.truncateText(desc, 500);
    }

    /**
     * Extrai tags/tecnologias da vaga
     * @param {Object} job - Dados da vaga
     * @returns {Array} Array de tags
     */
    parseTags(job) {
        const tags = new Set();
        
        // Busca em campos conhecidos (com múltiplas variações de nomes)
        const fieldsToSearch = [
            this.getField(job, ['title', 'job_title', 'position', 'name'], ''),
            this.getField(job, ['description', 'job_description', 'summary', 'content'], ''),
            this.getField(job, ['tags', 'skills', 'required_skills', 'technologies'], ''),
            job.tags ? (Array.isArray(job.tags) ? job.tags.join(' ') : job.tags) : '',
            job.skills ? (Array.isArray(job.skills) ? job.skills.join(' ') : job.skills) : '',
            job.required_skills ? (Array.isArray(job.required_skills) ? job.required_skills.join(' ') : job.required_skills) : '',
            job.technologies ? (Array.isArray(job.technologies) ? job.technologies.join(' ') : job.technologies) : ''
        ];

        const techKeywords = [
            'JavaScript', 'TypeScript', 'Python', 'Java', 'C#', 'C++', 'PHP', 'Ruby', 'Go', 'Kotlin',
            'Rust', 'Swift', 'Objective-C', 'Scala', 'Haskell', 'Perl',
            'React', 'Vue', 'Angular', 'Svelte', 'Next.js', 'Nuxt', 'Remix',
            'Node.js', 'Express', 'NestJS', 'Fastify', 'Koa',
            'Django', 'Flask', 'FastAPI', 'Pyramid', 'Tornado',
            'Spring', 'Spring Boot', '.NET', 'ASP.NET', 'Entity Framework',
            'Laravel', 'Symfony', 'Yii', 'CakePHP', 'CodeIgniter',
            'SQL', 'NoSQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'MariaDB',
            'Redis', 'Memcached', 'Elasticsearch', 'Cassandra',
            'Docker', 'Kubernetes', 'docker-compose', 'Docker Swarm',
            'AWS', 'Azure', 'GCP', 'Google Cloud', 'Heroku', 'DigitalOcean',
            'Git', 'GitLab', 'GitHub', 'Bitbucket', 'SVN',
            'DevOps', 'CI/CD', 'Jenkins', 'GitLab CI', 'GitHub Actions', 'CircleCI',
            'REST API', 'GraphQL', 'gRPC', 'SOAP', 'WebSocket',
            'HTML', 'CSS', 'Sass', 'Less', 'Tailwind CSS', 'Bootstrap',
            'Webpack', 'Babel', 'Vite', 'Parcel', 'Rollup', 'esbuild',
            'Testing', 'Jest', 'Mocha', 'Chai', 'Pytest', 'RSpec', 'JUnit',
            'React Native', 'Flutter', 'Ionic', 'Xamarin', 'iOS', 'Android',
            'Machine Learning', 'AI', 'TensorFlow', 'PyTorch', 'Keras', 'Scikit-learn',
            'Data Science', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn',
            'Linux', 'Unix', 'Windows', 'macOS', 'Bash', 'Shell',
            'Agile', 'Scrum', 'Kanban', 'Jira', 'Confluence',
            'Mobile', 'Web', 'Frontend', 'Backend', 'Full-stack', 'DevOps',
            'Architect', 'Senior', 'Lead', 'Manager', 'Team Lead'
        ];

        fieldsToSearch.forEach(field => {
            if (!field) return;
            const text = typeof field === 'string' ? field : JSON.stringify(field);
            
            techKeywords.forEach(tech => {
                if (text.toLowerCase().includes(tech.toLowerCase())) {
                    tags.add(tech);
                }
            });
        });

        // Se não achou muitas tags, adiciona alguns padrões
        if (tags.size < 2) {
            if (job.modality === 'remote' || this.getField(job, ['location', 'job_location'], '').toLowerCase().includes('remoto')) {
                tags.add('Remoto');
            }
            // Adiciona tipo se possível
            const jobType = this.getField(job, ['job_type', 'type', 'employment_type'], '');
            if (jobType) {
                tags.add(this.formatJobType(jobType));
            }
        }

        return Array.from(tags).slice(0, 8); // Limita a 8 tags
    }

    /**
     * Formata tipo de emprego para tag
     * @param {string} type - Tipo bruto
     * @returns {string} Tipo formatado
     */
    formatJobType(type) {
        const typeMap = {
            'full-time': 'Full-time',
            'part-time': 'Part-time',
            'contract': 'Contrato',
            'internship': 'Estágio',
            'fulltime': 'Full-time',
            'parttime': 'Part-time'
        };
        const lower = type.toLowerCase().replace(/[\s-]/g, '');
        return Object.keys(typeMap).find(k => lower.includes(k.replace(/[\s-]/g, ''))) 
            ? typeMap[Object.keys(typeMap).find(k => lower.includes(k.replace(/[\s-]/g, '')))]
            : 'Vaga';
    }

    // =====================================================
    // UTILIDADES
    // =====================================================

    /**
     * Limpa cache de todas as APIs
     */
    clearCache() {
        this.cache.clear();
    }

    // =====================================================
    // DEBUG
    // =====================================================

    /**
     * Debug: exibe amostra bruta de uma API
     * @param {string} apiName - 'remoteok', 'remotive' ou 'arbeitnow'
     */
    async debugApi(apiName = 'remoteok') {
        try {
            let data;
            
            switch(apiName.toLowerCase()) {
                case 'remoteok':
                    data = await this.fetchWithTimeout(this.apis.remoteok.url);
                    if (Array.isArray(data) && data.length > 0) {
                        console.log('RemoteOK - Primeira vaga bruta:', JSON.stringify(data[0], null, 2));
                    }
                    break;
                    
                case 'remotive':
                    data = await this.fetchWithTimeout(this.apis.remotive.url);
                    if (data.jobs && data.jobs.length > 0) {
                        console.log('Remotive - Primeira vaga bruta:', JSON.stringify(data.jobs[0], null, 2));
                    }
                    break;
                    
                case 'arbeitnow':
                    data = await this.fetchWithTimeout(this.apis.arbeitnow.url);
                    const jobs = Array.isArray(data) ? data : (data.data || []);
                    if (jobs.length > 0) {
                        console.log('Arbeitnow - Primeira vaga bruta:', JSON.stringify(jobs[0], null, 2));
                    }
                    break;
            }
        } catch (error) {
            console.error('Erro ao debugar API:', error);
        }
    }

    /**
     * Obtém estatísticas das vagas
     * @param {Array} jobs - Array de vagas
     * @returns {Object} Objeto com estatísticas
     */
    getStatistics(jobs = this.allJobs) {
        const stats = {
            total: jobs.length,
            byApi: {},
            byModality: {},
            byType: {},
            byLevel: {},
            topTechs: {},
            remote: 0,
            hybrid: 0,
            onSite: 0
        };

        jobs.forEach(job => {
            // Por API
            stats.byApi[job.api] = (stats.byApi[job.api] || 0) + 1;

            // Por modalidade
            stats.byModality[job.modality] = (stats.byModality[job.modality] || 0) + 1;
            if (job.modality === 'remote') stats.remote++;
            if (job.modality === 'hybrid') stats.hybrid++;
            if (job.modality === 'on-site') stats.onSite++;

            // Por tipo
            stats.byType[job.type] = (stats.byType[job.type] || 0) + 1;

            // Por nível
            stats.byLevel[job.level] = (stats.byLevel[job.level] || 0) + 1;

            // Tecnologias
            job.tags.forEach(tag => {
                stats.topTechs[tag] = (stats.topTechs[tag] || 0) + 1;
            });
        });

        return stats;
    }
}

// =====================================================
// INSTÂNCIA GLOBAL
// =====================================================
const API = new JobApiManager();
