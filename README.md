# 🎯 VagaHub - Sistema Inteligente de Busca de Empregos

> Plataforma profissional de busca de vagas remotas e presenciais agregando dados de múltiplas APIs

## ✨ Características

### 🎨 Interface Moderna
- **Dark Mode elegante** - Tema escuro otimizado para conforto
- **Design responsivo** - Funciona perfeitamente em desktop, tablet e mobile
- **Animações suaves** - Transições e movimento elegantes
- **Ícones Font Awesome** - Iconografia profissional
- **Loading states** - Indicadores visuais de carregamento

### 🔍 Busca Avançada
- Busca por palavra-chave em tempo real
- Busca por empresa
- Busca por tecnologias/skills
- Busca por localização
- Fuzzy search (busca aproximada)

### 🎛️ Filtros Poderosos
- **Tipo de vaga**: Full-time, Part-time, Contrato, Estágio
- **Modalidade**: Remoto, Híbrido, Presencial
- **Nível**: Júnior, Pleno, Sênior
- **APIs**: RemoteOK, Remotive, Arbeitnow
- **Ordenação**: Recentes, Empresa, Título

### 💾 Recursos Locais
- **Favoritos** - Salvar vagas preferidas com LocalStorage
- **Histórico de busca** - Rastreamento inteligente de pesquisas
- **Cache inteligente** - Dados otimizados para performance
- **Persistência** - Dados salvos mesmo após fechar o navegador

### 📊 Dashboard Inteligente
- Total de vagas encontradas
- Contador de vagas remotas
- Tecnologia mais requisitada
- Contador de favoritos
- Estatísticas por API
- Top tecnologias
- Gráfico de modalidades

### 📱 Funcionalidades Extras
- Scroll infinito para carregamento incremental
- Modal detalhado para cada vaga
- Compartilhamento de vagas
- Botão voltar ao topo
- Toast notifications
- Infinite scroll automático

## 🚀 Como Usar

### Abertura Rápida
1. Extrai os arquivos do projeto
2. Abre `index.html` direto no navegador
3. Pronto! A aplicação carrega automaticamente

### Estrutura de Arquivos
```
vagas/
├── index.html           # Estrutura HTML principal
├── style.css            # Estilos CSS (responsivo + dark mode)
├── README.md            # Este arquivo
└── js/
    ├── main.js          # Orquestração e inicialização
    ├── api.js           # Integração com APIs
    ├── ui.js            # Gerenciamento da interface
    ├── filters.js       # Lógica de filtros e busca
    ├── storage.js       # Gerenciamento de LocalStorage
    └── utils.js         # Funções utilitárias
```

## 📖 Guia de Uso

### Busca Principal
1. Digite termo na barra de busca no topo
2. Resultados aparecem em tempo real
3. Clique no "X" para limpar

### Usando Filtros
1. Clique no ícone de menu (mobile) ou use a sidebar
2. Configure os filtros desejados:
   - Selecione tipo de vaga
   - Escolha modalidade
   - Filtre por nível
   - Escolha APIs
3. Clique "Aplicar Filtros"
4. Use "Limpar" para resetar

### Busca Avançada (Sidebar)
- **Busca Avançada**: Por título/empresa
- **Tecnologias**: Separe por vírgula
- **Localização**: Digite a cidade/país

### Favoritos
1. Clique no ícone de coração em qualquer vaga
2. Acesse pelo badge na navbar
3. Favoritos salvos automaticamente

### Ver Detalhes da Vaga
1. Clique no card da vaga ou botão "Ver Detalhes"
2. Modal abre com informações completas
3. Clique "Ver Vaga Completa" para abrir no site original
4. Use "Compartilhar" para compartilhar a vaga

### Estatísticas
1. Marque "Mostrar Estatísticas" na seção de resultados
2. Visualiza dados por API, tecnologia e modalidade

## 🔌 APIs Integradas

### RemoteOK
- **URL**: https://remoteok.com/api
- **Conteúdo**: Vagas remotas globais
- **Atualizações**: Contínuo

### Remotive
- **URL**: https://remotive.com/api/remote-jobs
- **Conteúdo**: Oportunidades remotas
- **Atualizações**: Contínuo

### Arbeitnow
- **URL**: https://www.arbeitnow.com/api/job-board-api
- **Conteúdo**: Vagas globais variadas
- **Atualizações**: Contínuo

## 💡 Dicas de Uso

### Performance
- Resultados são cacheados por 1 hora
- Busca é debounced para evitar requisições excessivas
- Lazy loading de imagens
- Scroll infinito para não carregar tudo de uma vez

### Favoritos
- São salvos em LocalStorage
- Não são perdidos ao fechar o navegador
- Sincroniza automaticamente com badges

### Storage
- Limite de cache de ~5MB
- Limpeza automática de cache expirado
- Usa JSON para compactação

## 🎮 Atalhos de Console

Abra o console (F12) e use:

```javascript
// Exportar em JSON
VagaHub.exportJSON()

// Exportar em CSV
VagaHub.exportCSV()

// Limpar cache
VagaHub.clearCache()

// Limpar favoritos
VagaHub.clearFavorites()

// Limpar histórico
VagaHub.clearHistory()

// Ver informações de debug
VagaHub.debug()

// Recarregar vagas
VagaHub.refresh()

// Ver estatísticas
VagaHub.stats()
```

## 🔧 Configuração Técnica

### Requisitos
- Navegador moderno (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- Conexão com internet para consumir APIs
- JavaScript habilitado

### Tecnologias
- **HTML5** - Estrutura semântica
- **CSS3** - Grid, Flexbox, Animations
- **JavaScript ES6+** - Async/await, Promises, Módulos
- **Font Awesome 6** - Ícones
- **LocalStorage** - Persistência de dados

### Browser Compatibility
| Navegador | Suporte |
|-----------|---------|
| Chrome    | ✅ Completo |
| Firefox   | ✅ Completo |
| Safari    | ✅ Completo |
| Edge      | ✅ Completo |
| IE 11     | ❌ Não suportado |

## 🎯 Recursos Avançados

### Temas
- Dark mode automático (padrão)
- Light mode disponível
- Preferência do usuário salva

### Cache Inteligente
- Cache de resultados por 1 hora
- Cache separado por API
- Gestão automática de espaço

### Search History
- Até 20 pesquisas armazenadas
- Removidas automaticamente após limite
- Acessíveis no console

## ❌ Resolvendo Problemas

### "Nenhuma vaga encontrada"
- Verifique sua conexão com internet
- APIs podem estar temporariamente indisponíveis
- Tente recarregar a página
- Limpe os filtros

### Performance lenta
- Limite o filtro de APIs (selecione apenas algumas)
- Reduza o período de atualização
- Limpe o cache local

### Favoritos não salvam
- Verifique se LocalStorage está habilitado
- Tente em modo normal (não incógnito por padrão)
- Libere espaço de armazenamento do navegador

## 📊 Arquitetura

### Padrão MVC + Modular
```
index.html (View)
    ↓
ui.js (Controller)
    ↓
api.js + filters.js + storage.js (Model)
    ↓
utils.js (Utilities)
```

### Fluxo de Dados
1. **main.js** inicia a aplicação
2. **api.js** busca vagas das 3 APIs
3. **filters.js** aplica filtros
4. **ui.js** renderiza resultados
5. **storage.js** persiste dados
6. **utils.js** fornece helpers

## 🚀 Performance

### Otimizações
- Debounce em buscas (300ms)
- Throttle em scroll (200ms)
- Cache de 1 hora
- Lazy loading de imagens
- Scroll infinito
- Compressão JSON

### Métricas
- Carregamento inicial: ~500ms
- Busca: ~50ms
- Renderização: ~100ms
- Tamanho do cache: 0.5-2MB

## 📝 Licença

Projeto de uso livre. Sem restrições comerciais.

## 🙏 Créditos

- **APIs**: RemoteOK, Remotive, Arbeitnow
- **Ícones**: Font Awesome
- **Inspiração**: Plataformas como LinkedIn, Indeed, Vagas.com

## 📧 Suporte

Para problemas ou sugestões:
1. Verifique o console (F12)
2. Use `VagaHub.debug()` para diagnóstico
3. Limpe cache e tente novamente

## 🔄 Atualizações

- Vagas são atualizadas a cada 30 minutos automaticamente
- Cache é renovado quando expirado
- Histórico é limitado a 20 itens

## 🎓 Exemplos de Uso

### Buscar Vagas de React
```
1. Digite "React" na busca
2. Veja todas as vagas com React
3. Filtre por modalidade e nível
4. Adicione favoritas
```

### Encontrar Trabalho Remoto
```
1. Marque "Remoto" em Modalidade
2. Selecione "full-time" em Tipo
3. Escolha seu nível
4. Clique "Aplicar Filtros"
```

### Explorar Tecnologias
```
1. Veja "Mostrar Estatísticas"
2. Confira Top Tecnologias
3. Clique em techs de interesse
4. Filtre para encontrá-las
```

---

**VagaHub** - Seu caminho para a vaga perfeita! 🚀
