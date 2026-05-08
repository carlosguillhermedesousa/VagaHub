/**
 * =====================================================
 * UTILS.JS - Funções Utilitárias
 * =====================================================
 * 
 * Este módulo contém funções auxiliares reutilizáveis
 * para operações comuns como debounce, formatting, etc.
 */

// =====================================================
// DEBOUNCE - Reduz chamadas excessivas de função
// =====================================================
/**
 * Cria uma função debounced que aguarda o tempo especificado
 * antes de executar a função original
 * @param {Function} func - Função a executar
 * @param {number} wait - Tempo de espera em ms
 * @returns {Function} Função debounced
 */
function debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// =====================================================
// THROTTLE - Limita execução de função
// =====================================================
/**
 * Cria uma função throttled que executa no máximo uma vez a cada wait ms
 * @param {Function} func - Função a executar
 * @param {number} wait - Tempo mínimo entre execuções
 * @returns {Function} Função throttled
 */
function throttle(func, wait = 300) {
    let timeout;
    let previous = 0;
    return function executedFunction(...args) {
        const now = Date.now();
        if (now - previous < wait) {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                previous = now;
                func(...args);
            }, wait);
        } else {
            previous = now;
            func(...args);
        }
    };
}

// =====================================================
// FORMATTING - Formatação de dados
// =====================================================

/**
 * Formata data relativa (ex: "há 2 dias")
 * @param {Date|string|number} date - Data a formatar
 * @returns {string} Data relativa
 */
function formatRelativeDate(date) {
    const now = new Date();
    const then = new Date(date);
    const diffMs = now - then;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    const diffWeeks = Math.floor(diffMs / 604800000);
    const diffMonths = Math.floor(diffMs / 2592000000);

    if (diffMins < 1) return 'agora mesmo';
    if (diffMins < 60) return `há ${diffMins}min`;
    if (diffHours < 24) return `há ${diffHours}h`;
    if (diffDays < 7) return `há ${diffDays}d`;
    if (diffWeeks < 4) return `há ${diffWeeks}s`;
    if (diffMonths < 12) return `há ${diffMonths}m`;
    return `há ${Math.floor(diffMonths / 12)}a`;
}

/**
 * Formata data em formato brasileiro (DD/MM/YYYY)
 * @param {Date|string|number} date - Data a formatar
 * @returns {string} Data formatada
 */
function formatDateBR(date) {
    try {
        const d = new Date(date);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}/${month}/${year}`;
    } catch {
        return 'Data inválida';
    }
}

/**
 * Formata salário com separadores de milhar
 * @param {number|string} salary - Salário
 * @returns {string} Salário formatado
 */
function formatSalary(salary) {
    if (!salary) return 'Não informado';
    const num = typeof salary === 'string' ? parseFloat(salary) : salary;
    if (isNaN(num)) return 'Não informado';
    return `$${num.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}`;
}

/**
 * Trunca texto para tamanho máximo
 * @param {string} text - Texto a truncar
 * @param {number} maxLength - Comprimento máximo
 * @returns {string} Texto truncado
 */
function truncateText(text, maxLength = 150) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

/**
 * Remove tags HTML de uma string
 * @param {string} html - String com HTML
 * @returns {string} String sem HTML
 */
function stripHtml(html) {
    const tmp = document.createElement('DIV');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
}

// =====================================================
// ARRAY UTILITIES - Operações com arrays
// =====================================================

/**
 * Remove duplicatas de um array
 * @param {Array} arr - Array
 * @returns {Array} Array sem duplicatas
 */
function getUnique(arr) {
    return [...new Set(arr)];
}

/**
 * Agrupa array por chave específica
 * @param {Array} arr - Array de objetos
 * @param {string} key - Chave para agrupar
 * @returns {Object} Objeto agrupado
 */
function groupBy(arr, key) {
    return arr.reduce((result, item) => {
        const group = item[key];
        if (!result[group]) result[group] = [];
        result[group].push(item);
        return result;
    }, {});
}

/**
 * Conta frequência de valores em array
 * @param {Array} arr - Array
 * @returns {Object} Objeto com contagens
 */
function countFrequency(arr) {
    return arr.reduce((count, item) => {
        count[item] = (count[item] || 0) + 1;
        return count;
    }, {});
}

/**
 * Ordena array de objetos por chave
 * @param {Array} arr - Array de objetos
 * @param {string} key - Chave para ordenar
 * @param {string} order - 'asc' ou 'desc'
 * @returns {Array} Array ordenado
 */
function sortByKey(arr, key, order = 'asc') {
    return [...arr].sort((a, b) => {
        if (order === 'asc') {
            return a[key] > b[key] ? 1 : -1;
        }
        return a[key] < b[key] ? 1 : -1;
    });
}

// =====================================================
// STRING UTILITIES - Operações com strings
// =====================================================

/**
 * Verifica se URL é válida
 * @param {string} url - URL a validar
 * @returns {boolean} URL é válida
 */
function isValidUrl(url) {
    if (!url || typeof url !== 'string') return false;
    try {
        new URL(url, document.baseURI);
        return true;
    } catch {
        return false;
    }
}

/**
 * Normaliza string para busca (remove acentos, etc)
 * @param {string} str - String a normalizar
 * @returns {string} String normalizada
 */
function normalizeSearch(str) {
    if (!str) return '';
    return str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

/**
 * Highlightea termo em texto
 * @param {string} text - Texto original
 * @param {string} term - Termo a destacar
 * @returns {string} Texto com HTML para highlight
 */
function highlightTerm(text, term) {
    if (!term) return text;
    const regex = new RegExp(`(${term})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
}

// =====================================================
// DOM UTILITIES - Operações DOM
// =====================================================

/**
 * Cria elemento HTML com atributos
 * @param {string} tag - Tag HTML
 * @param {Object} attributes - Atributos
 * @param {string|HTMLElement} content - Conteúdo
 * @returns {HTMLElement} Elemento criado
 */
function createElement(tag, attributes = {}, content = '') {
    const element = document.createElement(tag);
    
    Object.entries(attributes).forEach(([key, value]) => {
        if (key === 'class') {
            element.className = value;
        } else if (key === 'style') {
            Object.assign(element.style, value);
        } else {
            element.setAttribute(key, value);
        }
    });

    if (content) {
        if (typeof content === 'string') {
            element.innerHTML = content;
        } else {
            element.appendChild(content);
        }
    }

    return element;
}

/**
 * Remove elemento do DOM com fade out
 * @param {HTMLElement} element - Elemento a remover
 * @param {number} duration - Duração da animação em ms
 */
function removeElement(element, duration = 300) {
    element.style.transition = `opacity ${duration}ms ease`;
    element.style.opacity = '0';
    setTimeout(() => element.remove(), duration);
}

/**
 * Smooth scroll para elemento
 * @param {HTMLElement|string} target - Elemento ou seletor
 * @param {number} duration - Duração em ms
 */
function smoothScroll(target, duration = 300) {
    const element = typeof target === 'string' 
        ? document.querySelector(target) 
        : target;
    
    if (!element) return;

    const start = window.pageYOffset;
    const end = element.getBoundingClientRect().top + start;
    const distance = end - start;
    let startTime = null;

    const animation = (currentTime) => {
        if (startTime === null) startTime = currentTime;
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const position = start + distance * progress;
        window.scrollTo(0, position);

        if (elapsed < duration) {
            requestAnimationFrame(animation);
        }
    };

    requestAnimationFrame(animation);
}

// =====================================================
// CACHE - Sistema de cache simples
// =====================================================
class SimpleCache {
    constructor(ttl = 3600000) { // 1 hora por padrão
        this.cache = new Map();
        this.ttl = ttl;
    }

    set(key, value) {
        this.cache.set(key, {
            value,
            timestamp: Date.now()
        });
    }

    get(key) {
        const item = this.cache.get(key);
        if (!item) return null;

        if (Date.now() - item.timestamp > this.ttl) {
            this.cache.delete(key);
            return null;
        }

        return item.value;
    }

    has(key) {
        return this.get(key) !== null;
    }

    clear() {
        this.cache.clear();
    }

    delete(key) {
        this.cache.delete(key);
    }
}

// =====================================================
// EXPORTS (para uso nos outros módulos)
// =====================================================
const Utils = {
    debounce,
    throttle,
    formatRelativeDate,
    formatDateBR,
    formatSalary,
    truncateText,
    stripHtml,
    getUnique,
    groupBy,
    countFrequency,
    sortByKey,
    isValidUrl,
    normalizeSearch,
    highlightTerm,
    createElement,
    removeElement,
    smoothScroll,
    SimpleCache
};
