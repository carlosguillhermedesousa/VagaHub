# 📚 Guia de Desenvolvimento - VagaHub

## Estrutura do Projeto

### Arquitetura Modular
O projeto é estruturado em módulos independentes que se comunicam através de instâncias globais:

```
utils.js ← Funções utilitárias reutilizáveis
   ↓
storage.js ← Gerenciamento de LocalStorage
api.js ← Consumo de APIs externas
filters.js ← Lógica de filtros e busca
   ↓
ui.js ← Renderização da interface
   ↓
main.js ← Orquestração e inicialização
```

## Módulos Detalhados

### 1. utils.js - Utilitários

**Responsabilidades:**
- Funções de formatting (datas, salários, texto)
- Operações com arrays e strings
- DOM utilities
- Cache simples

**Principais Funções:**

```javascript
// Debounce
Utils.debounce(function, waitTime)

// Formatting
Utils.formatRelativeDate(date)
Utils.formatDateBR(date)
Utils.formatSalary(salary)
Utils.truncateText(text, maxLength)
Utils.stripHtml(html)

// Arrays
Utils.getUnique(array)
Utils.groupBy(array, key)
Utils.countFrequency(array)
Utils.sortByKey(array, key, order)

// Strings
Utils.normalizeSearch(string)
Utils.highlightTerm(text, term)
Utils.isValidUrl(url)

// DOM
Utils.createElement(tag, attributes, content)
Utils.removeElement(element, duration)
Utils.smoothScroll(target, duration)

// Cache
new Utils.SimpleCache(ttl)
```

**Exemplos de Uso:**

```javascript
// Debounce de busca
const debouncedSearch = Utils.debounce((query) => {
    console.log('Buscar:', query);
}, 300);

// Formatar data relativa
const dateStr = Utils.formatRelativeDate(new Date('2024-01-15'));
// Retorna: "há 2 dias"

// Contar frequência
const freq = Utils.countFrequency(['a', 'b', 'a', 'c', 'a']);
// Retorna: { a: 3, b: 1, c: 1 }
```

### 2. storage.js - Persistência de Dados

**Responsabilidades:**
- Gerenciar favoritos
- Histórico de pesquisas
- Preferências do usuário
- Cache com TTL
- Gestão de espaço

**Principais Métodos:**

```javascript
// Favoritos
Storage.addFavorite(job)
Storage.removeFavorite(job)
Storage.toggleFavorite(job)
Storage.isFavorite(job)
Storage.getFavorites()
Storage.clearFavorites()

// Histórico
Storage.addSearchHistory(query)
Storage.getSearchHistory()
Storage.removeFromHistory(query)
Storage.clearSearchHistory()

// Filtros
Storage.saveFilters(filters)
Storage.getSavedFilters()
Storage.clearSavedFilters()

// Tema
Storage.setTheme(theme)
Storage.getTheme()

// Cache
Storage.setCache(key, data, ttl)
Storage.getCache(key)
Storage.removeCache(key)
Storage.clearAllCache()

// Utilidades
Storage.clear()
Storage.getStorageSize()
Storage.getStorageUsage()
```

**Estrutura de Dados:**

```javascript
// Favorito
{
    id: "remoteok_123_Tech Corp",
    api: "remoteok",
    title: "Senior Developer",
    company: "Tech Corp",
    location: "Remote",
    // ... outros campos
}

// Item do histórico
{
    query: "React Developer",
    timestamp: 1672531200000
}

// Item do cache
{
    data: { jobs: [...] },
    timestamp: 1672531200000,
    ttl: 3600000
}
```

### 3. api.js - Consumo de APIs

**Responsabilidades:**
- Requisições para as 3 APIs
- Normalização de dados
- Tratamento de erros
- Cache com TTL
- Parsing de dados

**Principais Métodos:**

```javascript
// Fetch individual
API.fetchRemoteOK()
API.fetchRemotive()
API.fetchArbeitnow()

// Fetch paralelo
API.fetchAllJobs()

// Getters
API.getAllJobs()

// Gestão
API.clearCache()

// Análise
API.getStatistics(jobs)
```

**Estrutura de Dados Normalizada:**

```javascript
{
    id: "unique_id",
    api: "remoteok|remotive|arbeitnow",
    title: "Job Title",
    company: "Company Name",
    location: "City, Country",
    type: "full-time|part-time|contract|internship",
    modality: "remote|hybrid|on-site",
    level: "junior|pleno|senior",
    description: "Job description...",
    tags: ["React", "JavaScript", "Node.js"],
    salary: "5000-8000", // Nullable
    url: "https://example.com/job",
    logo: "https://example.com/logo.png", // Nullable
    published: "2024-01-15T10:30:00Z",
    source: "RemoteOK|Remotive|Arbeitnow"
}
```

**Tratamento de Erros:**

```javascript
try {
    const jobs = await API.fetchAllJobs();
} catch (error) {
    if (error.name === 'AbortError') {
        console.error('Timeout na requisição');
    } else {
        console.error('Erro:', error.message);
    }
}
```

### 4. filters.js - Filtros e Busca

**Responsabilidades:**
- Aplicar filtros
- Busca e busca fuzzy
- Ordenação
- Paginação
- Estatísticas

**Principais Métodos:**

```javascript
// Setters de filtro
Filters.setSearchTerm(term)
Filters.setTechnologies(techs)
Filters.setLocation(location)
Filters.setEmploymentTypes(types)
Filters.setModalities(modalities)
Filters.setLevels(levels)
Filters.setApis(apis)
Filters.setSortBy(sortBy)

// Aplicar filtros
Filters.applyFilters(jobs)

// Busca avançada
Filters.advancedSearch(criteria)
Filters.fuzzySearch(query, jobs)

// Agregação
Filters.getTopTechnologies(limit)
Filters.getAvailableTechnologies()
Filters.getAvailableLocations()
Filters.getAvailableCompanies()
Filters.getCountsByCategory()

// Paginação
Filters.paginate(page, perPage)

// Utilidades
Filters.resetFilters()
Filters.getFilters()
Filters.hasActiveFilters()
Filters.getFilterStatus()
```

**Exemplo de Uso Completo:**

```javascript
// Configurar filtros
Filters.setSearchTerm('React Developer');
Filters.setTechnologies(['React', 'JavaScript']);
Filters.setModalities(['remote']);
Filters.setEmploymentTypes(['full-time']);
Filters.setSortBy('recent');

// Aplicar
const filtered = Filters.applyFilters(API.getAllJobs());

// Paginar
const page = Filters.paginate(1, 12);
console.log(page.items); // Primeiros 12 resultados
console.log(page.totalPages); // Total de páginas
```

### 5. ui.js - Interface do Usuário

**Responsabilidades:**
- Renderização de componentes
- Gestão de eventos
- Atualização do DOM
- Notificações
- Modal

**Principais Métodos:**

```javascript
// Inicialização
UI.initializeEventListeners()

// Renderização
UI.renderJobs(jobs)
UI.createJobCard(job)
UI.updateDashboard(jobs)
UI.updateStatistics()

// Modal
UI.openJobModal(job)
UI.closeModal()

// Favoritos
UI.toggleJobFavorite(job, button)
UI.toggleModalFavorite()
UI.showFavorites()

// Filtros
UI.applyFilters()
UI.clearAllFilters()
UI.handleSearch(event)

// Notificações
UI.showToast(message, type, duration)

// Loading
UI.showLoading()
UI.hideLoading()

// UI toggles
UI.toggleDarkMode()
UI.toggleSidebar()
UI.closeSidebar()

// Compartilhamento
UI.shareJob()
UI.copyToClipboard(text)

// Paginação
UI.loadMoreJobs()
```

**Exemplo de Toast:**

```javascript
// Sucesso
UI.showToast('Vaga adicionada aos favoritos!', 'success', 3000);

// Erro
UI.showToast('Erro ao descarregar', 'error', 3000);

// Aviso
UI.showToast('Cache limpo', 'warning', 3000);

// Info
UI.showToast('Filtros aplicados', 'info', 3000);
```

### 6. main.js - Orquestração

**Responsabilidades:**
- Inicializar a aplicação
- Coordenar módulos
- Auto-refresh
- Exportações

**Principais Métodos:**

```javascript
// Ciclo de vida
App.initialize()
App.loadJobs()
App.startAutoRefresh(interval)
App.stopAutoRefresh()
App.refreshJobs()

// Export
App.exportJSON()
App.exportCSV()

// Debug
App.getDebugInfo()
```

**Fluxo de Inicialização:**

```
DOMContentLoaded
    ↓
App.initialize()
    ├─ initializeTheme()
    ├─ UI.initializeEventListeners()
    ├─ App.loadJobs()
    │   ├─ API.fetchAllJobs()
    │   ├─ Filters.applyFilters()
    │   ├─ UI.renderJobs()
    │   └─ UI.updateDashboard()
    └─ startAutoRefresh()
```

## Padrões de Código

### 1. Error Handling

```javascript
try {
    const data = await API.fetchWithTimeout(url, 8000);
    // Processar dados
} catch (error) {
    if (error.name === 'AbortError') {
        // Tratamento específico para timeout
    } else {
        // Tratamento genérico
        console.error('Erro:', error.message);
        UI.showToast('Erro na operação', 'error');
    }
}
```

### 2. Debounce em Buscas

```javascript
// Evita excesso de requisições
document.getElementById('searchInput').addEventListener(
    'input',
    Utils.debounce((e) => {
        Filters.setSearchTerm(e.target.value);
        const filtered = Filters.applyFilters();
        UI.renderJobs(filtered);
    }, 300)
);
```

### 3. Cache Management

```javascript
// Verifica cache primeiro
const cacheKey = 'jobs_search_react';
let jobs = Storage.getCache(cacheKey);

if (!jobs) {
    // Se não tem cache, busca
    jobs = await API.fetchAllJobs();
    // Armazena por 1 hora
    Storage.setCache(cacheKey, jobs, 3600000);
}
```

### 4. Array Operations

```javascript
// Agrupar vagas por API
const grouped = Utils.groupBy(jobs, 'api');
// { remoteok: [...], remotive: [...], arbeitnow: [...] }

// Contar frequência de tecnologias
const techFreq = Utils.countFrequency(
    jobs.flatMap(j => j.tags)
);
// { React: 45, JavaScript: 38, ... }

// Remover duplicatas
const unique = Utils.getUnique(technologies);

// Ordenar por chave
const sorted = Utils.sortByKey(jobs, 'company', 'asc');
```

## Extensibilidade

### Adicionar Nova API

1. **api.js** - Adicione novo método:

```javascript
async fetchNewAPI() {
    try {
        const data = await this.fetchWithTimeout('https://api.example.com/jobs', 8000);
        
        const mapped = data.map(job => ({
            id: job.id.toString(),
            api: 'newapi',
            title: job.title,
            // ... outros campos
        }));
        
        this.cache.set('newapi_jobs', mapped);
        return mapped;
    } catch (error) {
        console.error('Erro ao buscar NewAPI:', error);
        return [];
    }
}
```

2. **index.html** - Adicione checkbox:

```html
<label class="filter-checkbox">
    <input type="checkbox" value="newapi" class="filter" data-type="api" checked>
    <span>NewAPI</span>
</label>
```

3. **main.js** - Inclua no fetch:

```javascript
const [remoteOkJobs, remotiveJobs, arbeitnowJobs, newApiJobs] = await Promise.allSettled([
    this.fetchRemoteOK(),
    this.fetchRemotive(),
    this.fetchArbeitnow(),
    this.fetchNewAPI() // Novo
]);
```

### Adicionar Novo Filtro

1. **index.html** - Adicione input:

```html
<input type="text" id="languageFilter" class="filter-input" placeholder="Linguagem...">
```

2. **filters.js** - Adicione setter e filtro:

```javascript
setLanguage(lang) {
    this.filters.language = Utils.normalizeSearch(lang);
}

// No applyFilters()
if (this.filters.language) {
    filtered = filtered.filter(job => {
        return job.tags.some(tag => 
            Utils.normalizeSearch(tag).includes(this.filters.language)
        );
    });
}
```

3. **ui.js** - Adicione event listener:

```javascript
document.getElementById('languageFilter').addEventListener('input', () => {
    const language = document.getElementById('languageFilter').value;
    Filters.setLanguage(language);
    UI.applyFilters();
});
```

## Performance Tips

### 1. Lazy Loading
```javascript
// Carrega images apenas quando visíveis
const img = document.createElement('img');
img.loading = 'lazy';
```

### 2. Debounce/Throttle
```javascript
// Limita chamadas em scroll intenso
window.addEventListener('scroll', Utils.throttle(() => {
    // Ação
}, 200));
```

### 3. DOM Batching
```javascript
// Usar DocumentFragment para múltiplas inserts
const fragment = document.createDocumentFragment();
jobs.forEach(job => {
    fragment.appendChild(this.createJobCard(job));
});
container.appendChild(fragment);
```

### 4. Cache Strategy
```javascript
// Estratégia de cache em camadas
const jobs = Storage.getCache('jobs')  // L1: Memória
    || API.getAll()                      // L2: API
```

## Testing

### Console Debug

```javascript
// Ver todas as vagas
VagaHub.API.getAllJobs()

// Testar filtros
VagaHub.Filters.fuzzySearch('react developer')

// Ver armazenamento
VagaHub.Storage.getFavorites()
VagaHub.Storage.getSearchHistory()

// Limpar dados
VagaHub.clearCache()
VagaHub.clearFavorites()

// Exportar dados
VagaHub.exportJSON()
VagaHub.exportCSV()

// Stats
VagaHub.stats()
```

## Browser DevTools

### Network
- Verifique requisições para as 3 APIs
- Analise tamanho de respostas
- Monitore cache headers

### Storage
- LocalStorage em Application > Storage
- Veja dados prefixados com `vagahub_`
- Monitore tamanho total

### Performance
- Timeline de renderização
- Profiling de funções
- Memory heap analysis

## Boas Práticas

1. **Use async/await** ao invés de promises aninhadas
2. **Sempre use try/catch** em requisições
3. **Valide dados** antes de renderizar
4. **Use debounce** em input listeners
5. **Cache inteligentemente** com TTL apropriado
6. **Limpe listeners** ao remover elementos
7. **Normalize dados** ao receber de APIs
8. **Trate erros** graciosamente com feedback visual

## Contribuindo

Para estender o projeto:

1. Mantenha a estrutura modular
2. Use padrões de naming consistentes
3. Adicione comentários em funções complexas
4. Teste no console antes de commitar
5. Atualize README com novas features

---

**Desenvolvido com ❤️ usando HTML5, CSS3 e JavaScript ES6+**
