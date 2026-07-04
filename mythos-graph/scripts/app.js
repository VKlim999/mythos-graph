// scripts/app.js
class MythosGraphApp {
    constructor() {
        this.dataManager = new DataManager();
        this.graphManager = new GraphManager('network-graph');
        this.themeManager = new ThemeManager();
        
        this.currentFilters = {
            characterTypes: ['god', 'hero', 'mortal', 'nymph'],
            relationTypes: ['family', 'ally', 'enemy', 'lover', 'rival', 'possession', 'curse', 'creator']
        };
        
        this.state = {
            isLoading: false,
            isInitialized: false,
            currentPath: null,
            selectedNode: null,
            language: 'ru'
        };
        
        // Ждем загрузки DOM перед инициализацией
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeApp());
        } else {
            this.initializeApp();
        }
    }

    async initializeApp() {
        try {
            this.showLoadingState('Загрузка мифологических данных...');
            this.updateStatus('Инициализация...');
            
            // Устанавливаем обработчики событий
            this.setupGlobalEventListeners();
            
            // Загружаем данные
            await this.initializeData();
            
            // Инициализируем граф
            this.initializeGraph();
            
            // Инициализируем интерфейс
            this.initializeUI();
            
            // Обновляем статистику
            this.updateStats();
            this.updateGraphInfo();
            
            this.hideLoadingState();
            this.updateStatus('Готово');
            this.state.isInitialized = true;
            
            console.log('MythosGraph успешно запущен!');
            this.showNotification('Приложение готово к работе', 'success');
            
        } catch (error) {
            console.error('Ошибка инициализации приложения:', error);
            this.showError('Не удалось загрузить данные. Проверьте консоль для подробностей.');
            this.updateStatus('Ошибка загрузки');
        }
    }

    async initializeData() {
        this.dataManager.on('loading:start', () => {
            this.updateStatus('Загрузка данных...');
        });
        
        this.dataManager.on('loading:complete', (data) => {
            console.log('Данные загружены:', data);
            this.updateStatus('Данные загружены');
        });
        
        this.dataManager.on('loading:error', (error) => {
            console.error('Ошибка загрузки данных:', error);
            this.updateStatus('Ошибка загрузки');
        });
        
        this.dataManager.on('filter:changed', () => {
            this.onFilterChanged();
        });
        
        await this.dataManager.loadData();
        
        this.dataManager.filterByCharacterTypes(this.currentFilters.characterTypes);
        this.dataManager.filterByRelationTypes(this.currentFilters.relationTypes);
    }

    initializeGraph() {
        this.graphManager.on('node:click', (nodeId) => {
            this.onNodeClick(nodeId);
        });
        
        this.graphManager.on('node:doubleclick', (nodeId) => {
            this.showCharacterModal(nodeId);
        });
        
        this.graphManager.on('edge:click', (edgeId) => {
            this.onEdgeClick(edgeId);
        });
        
        this.graphManager.on('canvas:click', () => {
            this.onCanvasClick();
        });
        
        this.graphManager.on('canvas:doubleclick', () => {
            this.graphManager.fitToScreen();
        });
        
        this.graphManager.on('graph:updated', (data) => {
            this.updateGraphInfo();
        });
        
        this.graphManager.initializeGraph();
        
        const graphData = this.dataManager.getGraphData();
        this.graphManager.updateGraph(graphData.nodes, graphData.edges);
    }

    initializeUI() {
        this.initializeFilters();
        this.initializeSearch();
        this.initializeControlButtons();
        this.initializeModals();
        this.initializeTimeline();
        this.initializeThemeButtons();
        this.updatePathFinderSelects();
    }

    initializeFilters() {
        document.querySelectorAll('.type-filter').forEach(filter => {
            filter.addEventListener('change', (e) => {
                this.onCharacterFilterChange(e.target.value, e.target.checked);
            });
        });

        document.querySelectorAll('.relation-filter').forEach(filter => {
            filter.addEventListener('change', (e) => {
                this.onRelationFilterChange(e.target.value, e.target.checked);
            });
        });
    }

    initializeSearch() {
        const searchInput = document.getElementById('searchInput');
        const clearSearchBtn = document.getElementById('clearSearch');
        let searchTimeout;

        if (!searchInput) return;

        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                this.onSearch(e.target.value);
            }, 300);
            
            if (e.target.value.trim() !== '') {
                clearSearchBtn.style.display = 'block';
            } else {
                clearSearchBtn.style.display = 'none';
            }
        });

        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.onSearch(e.target.value);
            }
        });

        clearSearchBtn.addEventListener('click', () => {
            searchInput.value = '';
            clearSearchBtn.style.display = 'none';
            this.clearSearch();
        });
    }

    initializeControlButtons() {
        const zoomInBtn = document.getElementById('zoomInBtn');
        const zoomOutBtn = document.getElementById('zoomOutBtn');
        const fitBtn = document.getElementById('fitBtn');
        const togglePhysicsBtn = document.getElementById('togglePhysicsBtn');
        const findPathBtn = document.getElementById('findPathBtn');
        const metricsBtn = document.getElementById('metricsBtn');
        const resetViewBtn = document.getElementById('resetViewBtn');
        const exportBtn = document.getElementById('exportBtn');
        const helpBtn = document.getElementById('helpBtn');

        if (zoomInBtn) {
            zoomInBtn.addEventListener('click', () => this.graphManager.zoomIn());
        }
        
        if (zoomOutBtn) {
            zoomOutBtn.addEventListener('click', () => this.graphManager.zoomOut());
        }
        
        if (fitBtn) {
            fitBtn.addEventListener('click', () => this.graphManager.fitToScreen());
        }
        
        if (togglePhysicsBtn) {
            togglePhysicsBtn.addEventListener('click', () => {
                const enabled = this.graphManager.togglePhysics();
                this.showNotification(`Физика ${enabled ? 'включена' : 'выключена'}`, 'info');
            });
        }
        
        if (findPathBtn) {
            findPathBtn.addEventListener('click', () => this.showPathFinderModal());
        }
        
        if (metricsBtn) {
            metricsBtn.addEventListener('click', () => this.showMetricsModal());
        }
        
        if (resetViewBtn) {
            resetViewBtn.addEventListener('click', () => this.resetView());
        }
        
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportGraph());
        }
        
        if (helpBtn) {
            helpBtn.addEventListener('click', () => this.showHelpModal());
        }
    }

    initializeThemeButtons() {
        const darkBtn = document.getElementById('themeDarkBtn');
        const lightBtn = document.getElementById('themeLightBtn');
        const customBtn = document.getElementById('themeCustomBtn');

        console.log('Инициализация кнопок тем:', { darkBtn, lightBtn, customBtn });

        if (darkBtn) {
            darkBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Клик по тёмной теме');
                this.themeManager.applyTheme('dark');
            });
        }

        if (lightBtn) {
            lightBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Клик по светлой теме');
                this.themeManager.applyTheme('light');
            });
        }

        if (customBtn) {
            customBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Клик по кастомной теме');
                this.showCustomThemeModal();
            });
        }
    }

    initializeModals() {
        document.querySelectorAll('.close-button').forEach(button => {
            button.addEventListener('click', (e) => {
                e.stopPropagation();
                this.hideAllModals();
            });
        });
        
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideAllModals();
                }
            });
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideAllModals();
            }
        });
        
        const findPathButton = document.getElementById('findPathButton');
        if (findPathButton) {
            findPathButton.addEventListener('click', () => this.findPath());
        }
    }

    initializeTimeline() {
        const timelineSlider = document.getElementById('timelineSlider');
        if (timelineSlider) {
            timelineSlider.addEventListener('input', (e) => {
                this.onTimelineChange(parseInt(e.target.value));
            });
            
            this.updateTimelineLabels();
        }
    }

    showCustomThemeModal() {
        const modal = document.getElementById('customThemeModal');
        if (!modal) return;
        
        const colors = this.themeManager.getCustomColors();
        
        const colorGod = document.getElementById('colorGod');
        const colorHero = document.getElementById('colorHero');
        const colorMortal = document.getElementById('colorMortal');
        const colorNymph = document.getElementById('colorNymph');
        const colorFamily = document.getElementById('colorFamily');
        const colorAlly = document.getElementById('colorAlly');
        const colorEnemy = document.getElementById('colorEnemy');
        const colorLover = document.getElementById('colorLover');
        const colorRival = document.getElementById('colorRival');
        const bgPrimary = document.getElementById('bgPrimary');
        const bgSecondary = document.getElementById('bgSecondary');
        const bgTertiary = document.getElementById('bgTertiary');
        const textLight = document.getElementById('textLight');
        
        if (colorGod) colorGod.value = colors.colorGod;
        if (colorHero) colorHero.value = colors.colorHero;
        if (colorMortal) colorMortal.value = colors.colorMortal;
        if (colorNymph) colorNymph.value = colors.colorNymph;
        if (colorFamily) colorFamily.value = colors.colorFamily;
        if (colorAlly) colorAlly.value = colors.colorAlly;
        if (colorEnemy) colorEnemy.value = colors.colorEnemy;
        if (colorLover) colorLover.value = colors.colorLover;
        if (colorRival) colorRival.value = colors.colorRival;
        if (bgPrimary) bgPrimary.value = colors.bgPrimary;
        if (bgSecondary) bgSecondary.value = colors.bgSecondary;
        if (bgTertiary) bgTertiary.value = colors.bgTertiary;
        if (textLight) textLight.value = colors.textLight;
        
        this.setupCustomThemeHandlers();
        this.updateThemePresetsList();
        
        modal.style.display = 'block';
        requestAnimationFrame(() => {
            modal.style.opacity = '1';
        });
    }

    setupCustomThemeHandlers() {
        const applyBtn = document.getElementById('applyCustomThemeBtn');
        const resetBtn = document.getElementById('resetCustomThemeBtn');
        const saveBtn = document.getElementById('saveThemePresetBtn');
        
        if (applyBtn) {
            applyBtn.addEventListener('click', () => {
                const colors = {
                    colorGod: document.getElementById('colorGod')?.value || '#FFB74D',
                    colorHero: document.getElementById('colorHero')?.value || '#64B5F6',
                    colorMortal: document.getElementById('colorMortal')?.value || '#90A4AE',
                    colorNymph: document.getElementById('colorNymph')?.value || '#4DB6AC',
                    colorFamily: document.getElementById('colorFamily')?.value || '#1E90FF',
                    colorAlly: document.getElementById('colorAlly')?.value || '#32CD32',
                    colorEnemy: document.getElementById('colorEnemy')?.value || '#FF4500',
                    colorLover: document.getElementById('colorLover')?.value || '#9370DB',
                    colorRival: document.getElementById('colorRival')?.value || '#FF8C00',
                    bgPrimary: document.getElementById('bgPrimary')?.value || '#0a1929',
                    bgSecondary: document.getElementById('bgSecondary')?.value || '#132f4c',
                    bgTertiary: document.getElementById('bgTertiary')?.value || '#173a5e',
                    textLight: document.getElementById('textLight')?.value || '#e0e0e0'
                };
                
                this.themeManager.applyCustomColors(colors);
                this.themeManager.applyTheme('custom');
                this.hideAllModals();
            });
        }
        
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.themeManager.resetToDefault();
                
                const colors = this.themeManager.getCustomColors();
                
                const colorGod = document.getElementById('colorGod');
                const colorHero = document.getElementById('colorHero');
                const colorMortal = document.getElementById('colorMortal');
                const colorNymph = document.getElementById('colorNymph');
                const colorFamily = document.getElementById('colorFamily');
                const colorAlly = document.getElementById('colorAlly');
                const colorEnemy = document.getElementById('colorEnemy');
                const colorLover = document.getElementById('colorLover');
                const colorRival = document.getElementById('colorRival');
                const bgPrimary = document.getElementById('bgPrimary');
                const bgSecondary = document.getElementById('bgSecondary');
                const bgTertiary = document.getElementById('bgTertiary');
                const textLight = document.getElementById('textLight');
                
                if (colorGod) colorGod.value = colors.colorGod;
                if (colorHero) colorHero.value = colors.colorHero;
                if (colorMortal) colorMortal.value = colors.colorMortal;
                if (colorNymph) colorNymph.value = colors.colorNymph;
                if (colorFamily) colorFamily.value = colors.colorFamily;
                if (colorAlly) colorAlly.value = colors.colorAlly;
                if (colorEnemy) colorEnemy.value = colors.colorEnemy;
                if (colorLover) colorLover.value = colors.colorLover;
                if (colorRival) colorRival.value = colors.colorRival;
                if (bgPrimary) bgPrimary.value = colors.bgPrimary;
                if (bgSecondary) bgSecondary.value = colors.bgSecondary;
                if (bgTertiary) bgTertiary.value = colors.bgTertiary;
                if (textLight) textLight.value = colors.textLight;
                
                this.showNotification('Цвета сброшены к значениям по умолчанию', 'info');
            });
        }
        
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                const name = prompt('Введите название пресета:', `Мой пресет ${new Date().toLocaleDateString()}`);
                if (name) {
                    const colors = {
                        colorGod: document.getElementById('colorGod')?.value || '#FFB74D',
                        colorHero: document.getElementById('colorHero')?.value || '#64B5F6',
                        colorMortal: document.getElementById('colorMortal')?.value || '#90A4AE',
                        colorNymph: document.getElementById('colorNymph')?.value || '#4DB6AC',
                        colorFamily: document.getElementById('colorFamily')?.value || '#1E90FF',
                        colorAlly: document.getElementById('colorAlly')?.value || '#32CD32',
                        colorEnemy: document.getElementById('colorEnemy')?.value || '#FF4500',
                        colorLover: document.getElementById('colorLover')?.value || '#9370DB',
                        colorRival: document.getElementById('colorRival')?.value || '#FF8C00',
                        bgPrimary: document.getElementById('bgPrimary')?.value || '#0a1929',
                        bgSecondary: document.getElementById('bgSecondary')?.value || '#132f4c',
                        bgTertiary: document.getElementById('bgTertiary')?.value || '#173a5e',
                        textLight: document.getElementById('textLight')?.value || '#e0e0e0'
                    };
                    
                    const currentColors = this.themeManager.getCustomColors();
                    this.themeManager.customColors = colors;
                    const preset = this.themeManager.savePreset(name);
                    this.themeManager.customColors = currentColors;
                    
                    this.updateThemePresetsList();
                    this.showNotification(`Пресет "${name}" сохранён`, 'success');
                }
            });
        }
    }

    updateThemePresetsList() {
        const presetsList = document.getElementById('themePresetsList');
        if (!presetsList) return;
        
        const presets = this.themeManager.getPresets();
        
        if (presets.length === 0) {
            presetsList.innerHTML = '<p class="text-muted">Нет сохранённых пресетов</p>';
            return;
        }
        
        presetsList.innerHTML = presets.map(preset => `
            <div class="preset-item" data-preset-id="${preset.id}">
                <div class="preset-info">
                    <span class="preset-name">${preset.name}</span>
                    <div class="preset-colors">
                        <span class="preset-color-dot" style="background: ${preset.colors.colorGod}"></span>
                        <span class="preset-color-dot" style="background: ${preset.colors.colorHero}"></span>
                        <span class="preset-color-dot" style="background: ${preset.colors.colorFamily}"></span>
                        <span class="preset-color-dot" style="background: ${preset.colors.bgPrimary}"></span>
                    </div>
                </div>
                <div class="preset-actions">
                    <button class="preset-btn load" title="Загрузить пресет">
                        <i class="fas fa-download"></i>
                    </button>
                    <button class="preset-btn delete" title="Удалить пресет">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
        
        presetsList.querySelectorAll('.preset-item').forEach(item => {
            const presetId = parseInt(item.dataset.presetId);
            const loadBtn = item.querySelector('.preset-btn.load');
            const deleteBtn = item.querySelector('.preset-btn.delete');
            
            if (loadBtn) {
                loadBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (this.themeManager.loadPreset(presetId)) {
                        const colors = this.themeManager.getCustomColors();
                        
                        const colorGod = document.getElementById('colorGod');
                        const colorHero = document.getElementById('colorHero');
                        const colorMortal = document.getElementById('colorMortal');
                        const colorNymph = document.getElementById('colorNymph');
                        const colorFamily = document.getElementById('colorFamily');
                        const colorAlly = document.getElementById('colorAlly');
                        const colorEnemy = document.getElementById('colorEnemy');
                        const colorLover = document.getElementById('colorLover');
                        const colorRival = document.getElementById('colorRival');
                        const bgPrimary = document.getElementById('bgPrimary');
                        const bgSecondary = document.getElementById('bgSecondary');
                        const bgTertiary = document.getElementById('bgTertiary');
                        const textLight = document.getElementById('textLight');
                        
                        if (colorGod) colorGod.value = colors.colorGod;
                        if (colorHero) colorHero.value = colors.colorHero;
                        if (colorMortal) colorMortal.value = colors.colorMortal;
                        if (colorNymph) colorNymph.value = colors.colorNymph;
                        if (colorFamily) colorFamily.value = colors.colorFamily;
                        if (colorAlly) colorAlly.value = colors.colorAlly;
                        if (colorEnemy) colorEnemy.value = colors.colorEnemy;
                        if (colorLover) colorLover.value = colors.colorLover;
                        if (colorRival) colorRival.value = colors.colorRival;
                        if (bgPrimary) bgPrimary.value = colors.bgPrimary;
                        if (bgSecondary) bgSecondary.value = colors.bgSecondary;
                        if (bgTertiary) bgTertiary.value = colors.bgTertiary;
                        if (textLight) textLight.value = colors.textLight;
                        
                        this.showNotification('Пресет загружен', 'success');
                    }
                });
            }
            
            if (deleteBtn) {
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (confirm('Удалить этот пресет?')) {
                        this.themeManager.deletePreset(presetId);
                        this.updateThemePresetsList();
                        this.showNotification('Пресет удалён', 'info');
                    }
                });
            }
        });
    }

    setupGlobalEventListeners() {
        window.addEventListener('resize', () => {
            setTimeout(() => {
                if (this.state.isInitialized) {
                    this.graphManager.fitToScreen({ animation: false });
                }
            }, 100);
        });
        
        const graphContainer = document.getElementById('network-graph');
        if (graphContainer) {
            graphContainer.addEventListener('contextmenu', (e) => e.preventDefault());
        }
    }

    updateTimelineLabels() {
        const labels = document.querySelectorAll('.timeline-labels span');
        if (labels.length >= 7) {
            labels[0].textContent = 'Суд Париса';
            labels[1].textContent = 'Гнев Ахиллеса';
            labels[2].textContent = 'Подвиги Диомеда';
            labels[3].textContent = 'Создание доспехов';
            labels[4].textContent = 'Гибель Патрокла';
            labels[5].textContent = 'Поединок Ахиллеса и Гектора';
            labels[6].textContent = 'Троянский конь';
        }
    }

    onCharacterFilterChange(type, isChecked) {
        if (isChecked) {
            if (!this.currentFilters.characterTypes.includes(type)) {
                this.currentFilters.characterTypes.push(type);
            }
        } else {
            this.currentFilters.characterTypes = this.currentFilters.characterTypes.filter(t => t !== type);
        }
        this.applyFilters();
    }

    onRelationFilterChange(type, isChecked) {
        if (isChecked) {
            if (!this.currentFilters.relationTypes.includes(type)) {
                this.currentFilters.relationTypes.push(type);
            }
        } else {
            this.currentFilters.relationTypes = this.currentFilters.relationTypes.filter(t => t !== type);
        }
        this.applyFilters();
    }

    onFilterChanged() {
        const graphData = this.dataManager.getGraphData();
        this.graphManager.updateGraph(graphData.nodes, graphData.edges);
        this.updateStats();
        this.updateGraphInfo();
        this.updatePathFinderSelects();
    }

    applyFilters() {
        this.dataManager.filterByCharacterTypes(this.currentFilters.characterTypes);
        this.dataManager.filterByRelationTypes(this.currentFilters.relationTypes);
    }

    onSearch(query) {
        const trimmedQuery = query.trim();
        
        if (trimmedQuery.length < 2) {
            this.clearSearch();
            return;
        }

        const results = this.dataManager.searchCharacters(trimmedQuery);
        if (results.length > 0) {
            this.graphManager.highlightNode(results[0].id);
            
            if (results.length > 1) {
                this.showNotification(`Найдено ${results.length} персонажей. Подсвечен первый: ${results[0].name}`, 'info');
            }
        } else {
            this.clearSearch();
            this.showNotification('Персонажи не найдены', 'warning');
        }
    }

    clearSearch() {
        this.graphManager.clearSelection();
        this.graphManager.clearHighlights();
        this.state.selectedNode = null;
    }

    onNodeClick(nodeId) {
        this.state.selectedNode = nodeId;
        this.showCharacterModal(nodeId);
    }

    onEdgeClick(edgeId) {
        console.log('Edge clicked:', edgeId);
    }

    onCanvasClick() {
        this.state.selectedNode = null;
        this.clearSearch();
    }

    onTimelineChange(position) {
        const events = this.dataManager.data ? this.dataManager.data.events : [];
        const eventOrder = ['judgement_of_paris', 'wrath_of_achilles', 'feats_of_diomedes', 
                           'armor_of_achilles', 'death_of_patroclus', 'duel_achilles_hector', 'trojan_horse'];
        
        if (position >= 1 && position <= eventOrder.length) {
            const eventId = eventOrder[position - 1];
            this.dataManager.filterByEvent(eventId);
            
            const event = events.find(e => e.id === eventId);
            if (event) {
                this.showNotification(`Показано событие: ${event.name}`, 'info');
            }
        }
    }

    showCharacterModal(characterId) {
        const characterInfo = this.dataManager.getCharacterInfo(characterId);
        if (!characterInfo) {
            this.showNotification('Персонаж не найден', 'error');
            return;
        }

        const modal = document.getElementById('characterModal');
        const modalBody = document.getElementById('modalBody');
        
        modalBody.innerHTML = this.createCharacterModalContent(characterInfo);
        modal.style.display = 'block';
        requestAnimationFrame(() => modal.style.opacity = '1');
    }

    createCharacterModalContent(characterInfo) {
        const { character, relations, events, networkMetrics } = characterInfo;
        
        const groupedRelations = {};
        relations.forEach(rel => {
            if (!groupedRelations[rel.type]) groupedRelations[rel.type] = [];
            groupedRelations[rel.type].push(rel);
        });
        
        const attributesHTML = this.createAttributesHTML(character);
        
        const relationsHTML = Object.entries(groupedRelations).map(([type, typeRelations]) => {
            const relationCards = typeRelations.map(rel => this.createRelationCardHTML(rel)).join('');
            return `
                <div class="relation-category">
                    <h4>${this.dataManager.getRelationTypeLabel(type)}</h4>
                    <div class="relations-grid">
                        ${relationCards}
                    </div>
                </div>
            `;
        }).join('');
        
        const eventsHTML = events.length > 0 ? `
            <div class="events-section">
                <h3 class="section-title">
                    <i class="fas fa-history"></i> Участие в событиях (${events.length})
                </h3>
                <div class="events-list">
                    ${events.map(event => `
                        <div class="event-card">
                            <strong>${event.name}</strong>
                            <p>${event.description}</p>
                            <div class="event-meta">
                                <span class="event-importance importance-${event.significance}">
                                    ${event.significance === 'highest' ? '⭐⭐⭐' : 
                                      event.significance === 'high' ? '⭐⭐' : '⭐'}
                                </span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        ` : '';
        
        return `
            <div class="character-modal-content no-image">
                <div class="character-header-section">
                    <div class="character-header">
                        <h2 class="character-name">
                            ${character.name}
                            <span class="character-type-badge type-${character.type}">
                                ${this.dataManager.getTypeLabel(character.type)}
                            </span>
                        </h2>
                        <div class="character-meta">
                            <span class="meta-item"><i class="fas fa-link"></i> ${networkMetrics.degree} связей</span>
                            <span class="meta-item"><i class="fas fa-chart-line"></i> Центральность: ${(networkMetrics.centrality * 100).toFixed(1)}%</span>
                            <span class="meta-item"><i class="fas fa-star"></i> ${character.attributes?.importance ? this.dataManager.formatAttributeValue(character.attributes.importance) : 'Средняя'} важность</span>
                        </div>
                    </div>
                    
                    <p class="character-description">${character.description}</p>
                </div>
                
                <div class="character-details">
                    <div class="attributes-section">
                        <h3 class="section-title"><i class="fas fa-list-alt"></i> Атрибуты</h3>
                        <div class="attributes-grid">${attributesHTML}</div>
                    </div>
                    
                    <div class="relations-section">
                        <h3 class="section-title"><i class="fas fa-link"></i> Связи с другими персонажами (${relations.length})</h3>
                        ${relationsHTML}
                    </div>
                    
                    ${eventsHTML}
                </div>
            </div>
        `;
    }

    createAttributesHTML(character) {
        if (!character.attributes || Object.keys(character.attributes).length === 0) {
            return '<div class="attribute-card"><div class="attribute-value">Нет дополнительных атрибутов</div></div>';
        }

        return Object.entries(character.attributes)
            .map(([key, value]) => `
                <div class="attribute-card">
                    <div class="attribute-label">${this.dataManager.formatAttributeKey(key)}</div>
                    <div class="attribute-value">${this.dataManager.formatAttributeValue(value)}</div>
                </div>
            `).join('');
    }

    createRelationCardHTML(relation) {
        const typeLabel = this.dataManager.getRelationTypeLabel(relation.type);
        const typeClass = relation.type;
        
        return `
            <div class="relation-card ${typeClass}" onclick="mythosGraphApp.showCharacterModal('${relation.otherCharacterId}')">
                <div class="relation-header">
                    <span class="relation-character">${relation.otherCharacter}</span>
                    <span class="relation-type ${typeClass}">${typeLabel}</span>
                </div>
                <p class="relation-description">${relation.description}</p>
                <div class="relation-weight">
                    <span>Сила связи:</span>
                    <div class="weight-bar"><div class="weight-fill" style="width: ${relation.weight * 100}%"></div></div>
                    <span>${relation.weight.toFixed(1)}</span>
                </div>
            </div>
        `;
    }

    showPathFinderModal() {
        this.updatePathFinderSelects();
        const modal = document.getElementById('pathFinderModal');
        modal.style.display = 'block';
        requestAnimationFrame(() => modal.style.opacity = '1');
    }

    updatePathFinderSelects() {
        const characters = this.dataManager.filteredData ? this.dataManager.filteredData.characters : [];
        const fromSelect = document.getElementById('pathFrom');
        const toSelect = document.getElementById('pathTo');
        
        if (!fromSelect || !toSelect) return;
        
        const currentFrom = fromSelect.value;
        const currentTo = toSelect.value;
        
        fromSelect.innerHTML = '<option value="">Выберите персонажа...</option>';
        toSelect.innerHTML = '<option value="">Выберите персонажа...</option>';
        
        characters.forEach(character => {
            const option = `<option value="${character.id}">${character.name}</option>`;
            fromSelect.innerHTML += option;
            toSelect.innerHTML += option;
        });
        
        if (currentFrom && characters.some(c => c.id === currentFrom)) fromSelect.value = currentFrom;
        if (currentTo && characters.some(c => c.id === currentTo)) toSelect.value = currentTo;
    }

    findPath() {
        const fromId = document.getElementById('pathFrom')?.value;
        const toId = document.getElementById('pathTo')?.value;
        const resultDiv = document.getElementById('pathResult');
        
        if (!fromId || !toId) {
            resultDiv.innerHTML = '<div class="error-message">Выберите обоих персонажей</div>';
            return;
        }
        
        if (fromId === toId) {
            resultDiv.innerHTML = '<div class="info-message">Это один и тот же персонаж</div>';
            return;
        }
        
        const path = this.dataManager.findShortestPath(fromId, toId);
        
        if (!path || path.length === 0) {
            resultDiv.innerHTML = '<div class="error-message">Путь не найден</div>';
            return;
        }
        
        const pathDetails = this.dataManager.getPathDetails(path);
        
        resultDiv.innerHTML = `
            <h3>Найден путь (${path.length - 1} шагов):</h3>
            <div class="path-steps">
                ${pathDetails.map((step, index) => `
                    <div class="path-step">
                        <div class="step-number">${index + 1}</div>
                        <div class="step-content">
                            <div class="step-character">${step.from} → ${step.to}</div>
                            <div class="step-relation">
                                <span class="relation-badge ${step.type}">${this.dataManager.getRelationTypeLabel(step.type)}</span>
                                ${step.description}
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
            <button class="btn-primary" onclick="mythosGraphApp.highlightPath(['${fromId}', '${toId}'])">
                <i class="fas fa-eye"></i> Показать на графе
            </button>
        `;
        
        this.state.currentPath = path;
    }

    highlightPath(nodeIds) {
        if (!nodeIds || nodeIds.length < 2) return;
        
        const fromId = nodeIds[0];
        const toId = nodeIds[1];
        const path = this.dataManager.findShortestPath(fromId, toId);
        
        if (path && path.length > 0) {
            const pathEdges = [];
            for (let i = 0; i < path.length - 1; i++) {
                const edge = this.dataManager.filteredData.relations.find(rel => 
                    (rel.source === path[i] && rel.target === path[i+1]) ||
                    (rel.source === path[i+1] && rel.target === path[i])
                );
                if (edge) {
                    pathEdges.push(`${edge.source}-${edge.target}-${edge.type}`);
                }
            }
            
            this.graphManager.highlightPath(path, pathEdges);
            this.hideAllModals();
        }
    }

    showMetricsModal() {
        const metrics = this.dataManager.getNetworkMetrics();
        if (!metrics) {
            this.showNotification('Невозможно загрузить метрики сети', 'error');
            return;
        }
        
        const modal = document.getElementById('metricsModal');
        
        const metricDensity = document.getElementById('metricDensity');
        const metricCentrality = document.getElementById('metricCentrality');
        const metricComponents = document.getElementById('metricComponents');
        const metricAvgDegree = document.getElementById('metricAvgDegree');
        const topConnectedList = document.getElementById('topConnectedList');
        
        if (metricDensity) metricDensity.textContent = metrics.density.toFixed(3);
        if (metricCentrality) metricCentrality.textContent = metrics.mostConnected ? `${metrics.mostConnected.name} (${metrics.mostConnected.connections})` : '-';
        if (metricComponents) metricComponents.textContent = metrics.components;
        if (metricAvgDegree) metricAvgDegree.textContent = metrics.avgDegree;
        
        if (topConnectedList) {
            topConnectedList.innerHTML = metrics.topConnected.map((char, index) => `
                <li>
                    <div class="rank">${index + 1}</div>
                    <div class="list-character-name">${char.name}</div>
                    <div class="connection-count">${char.connections}</div>
                </li>
            `).join('');
        }
        
        modal.style.display = 'block';
        requestAnimationFrame(() => modal.style.opacity = '1');
    }

    showHelpModal() {
        const modal = document.getElementById('helpModal');
        modal.style.display = 'block';
        requestAnimationFrame(() => modal.style.opacity = '1');
    }

    hideAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.opacity = '0';
            setTimeout(() => modal.style.display = 'none', 300);
        });
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
            <div class="notification-content">${message}</div>
            <button class="notification-close"><i class="fas fa-times"></i></button>
        `;
        
        document.body.appendChild(notification);
        setTimeout(() => notification.classList.add('notification-visible'), 10);
        
        const autoHide = setTimeout(() => this.hideNotification(notification), 5000);
        
        notification.querySelector('.notification-close').addEventListener('click', () => {
            clearTimeout(autoHide);
            this.hideNotification(notification);
        });
    }

    hideNotification(notification) {
        notification.classList.remove('notification-visible');
        setTimeout(() => notification.parentNode?.removeChild(notification), 300);
    }

    showLoadingState(message = 'Загрузка...') {
        this.state.isLoading = true;
        const graphContainer = document.getElementById('network-graph');
        if (graphContainer) {
            graphContainer.innerHTML = `<div class="loading"><div class="spinner"></div><p>${message}</p></div>`;
        }
        this.updateStatus(message);
        const loadingStatus = document.getElementById('loadingStatus');
        if (loadingStatus) loadingStatus.style.color = '#FFD700';
    }

    hideLoadingState() {
        this.state.isLoading = false;
        this.updateStatus('Готово');
        const loadingStatus = document.getElementById('loadingStatus');
        if (loadingStatus) loadingStatus.style.color = '#32CD32';
    }

    updateStatus(message) {
        const statusElement = document.getElementById('loadingStatus');
        if (statusElement) statusElement.textContent = message;
    }

    showError(message) {
        const graphContainer = document.getElementById('network-graph');
        if (graphContainer) {
            graphContainer.innerHTML = `
                <div class="error">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Ошибка</h3>
                    <p>${message}</p>
                    <button onclick="location.reload()" class="btn-primary">
                        <i class="fas fa-redo"></i> Перезагрузить
                    </button>
                </div>
            `;
        }
        this.updateStatus('Ошибка');
        const loadingStatus = document.getElementById('loadingStatus');
        if (loadingStatus) loadingStatus.style.color = '#FF4500';
    }

    updateStats() {
        const stats = this.dataManager.getStats();
        if (!stats) return;

        const charCount = document.getElementById('charCount');
        const relationCount = document.getElementById('relationCount');
        const densityValue = document.getElementById('densityValue');
        
        if (charCount) charCount.textContent = stats.characters;
        if (relationCount) relationCount.textContent = stats.relations;
        if (densityValue) densityValue.textContent = stats.density.toFixed(3);
        
        const activeNodes = this.graphManager ? this.graphManager.getGraphStats().visibleNodes : 0;
        const activeNodesElement = document.getElementById('activeNodes');
        if (activeNodesElement) activeNodesElement.textContent = activeNodes;
    }

    updateGraphInfo() {
        const stats = this.dataManager.getStats();
        if (!stats) return;
        
        const currentChars = document.getElementById('currentChars');
        const currentRels = document.getElementById('currentRels');
        
        if (currentChars) currentChars.textContent = stats.characters;
        if (currentRels) currentRels.textContent = stats.relations;
    }

    resetView() {
        // ===== 1. СБРАСЫВАЕМ ПОИСК =====
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearch');
    if (searchInput) {
        searchInput.value = '';
        if (clearSearchBtn) clearSearchBtn.style.display = 'none';
    }
    this.clearSearch(); // Вызываем существующий метод

    // ===== 2. СБРАСЫВАЕМ ФИЛЬТРЫ =====
    this.currentFilters = {
        characterTypes: ['god', 'hero', 'mortal', 'nymph'],
        relationTypes: ['family', 'ally', 'enemy', 'lover', 'rival', 'possession', 'curse', 'creator']
    };
    
    this.dataManager.filterByCharacterTypes(this.currentFilters.characterTypes);
    this.dataManager.filterByRelationTypes(this.currentFilters.relationTypes);
    
    // ===== 3. СБРАСЫВАЕМ ВРЕМЕННУЮ ШКАЛУ =====
    const timelineSlider = document.getElementById('timelineSlider');
    if (timelineSlider) {
        timelineSlider.value = '1';
    }
    // Сбрасываем фильтр по событию — загружаем все данные
    if (this.dataManager.data) {
        this.dataManager.filteredData = JSON.parse(JSON.stringify(this.dataManager.data));
        // Применяем текущие фильтры
        this.dataManager.filterByCharacterTypes(this.currentFilters.characterTypes);
        this.dataManager.filterByRelationTypes(this.currentFilters.relationTypes);
    }

    // ===== 4. ОБНОВЛЯЕМ ГРАФ =====
    const graphData = this.dataManager.getGraphData();
    this.graphManager.updateGraph(graphData.nodes, graphData.edges);

    // ===== 5. СБРАСЫВАЕМ ПОДСВЕТКУ =====
    this.graphManager.clearHighlights();
    this.graphManager.clearSelection();

    // ===== 6. СБРАСЫВАЕМ СОСТОЯНИЕ =====
    this.state.selectedNode = null;
    this.state.currentPath = null;

    // ===== 7. СБРАСЫВАЕМ ФИЗИКУ =====
    this.graphManager.physicsEnabled = true;
    if (this.graphManager.network) {
        this.graphManager.network.setOptions({
            physics: { enabled: true }
        });
    }

    // ===== 8. ПОДГОНЯЕМ ПОД ЭКРАН =====
    setTimeout(() => {
        this.graphManager.fitToScreen({ animation: true });
    }, 150);

    // ===== 9. ОБНОВЛЯЕМ СТАТИСТИКУ =====
    this.updateStats();
    this.updateGraphInfo();
    this.updatePathFinderSelects();

    // ===== 10. СБРАСЫВАЕМ ЧЕКБОКСЫ =====
    document.querySelectorAll('.type-filter').forEach(cb => cb.checked = true);
    document.querySelectorAll('.relation-filter').forEach(cb => cb.checked = true);

    this.showNotification('Вид, фильтры, поиск и временная шкала сброшены', 'info');
}

    exportGraph() {
        const format = prompt('Выберите формат экспорта (png, json, csv, graphml):', 'png');
        if (!format) return;
        
        switch (format.toLowerCase()) {
            case 'png': this.exportAsImage(); break;
            case 'json': this.exportAsJSON(); break;
            case 'csv': this.exportAsCSV(); break;
            case 'graphml': this.exportAsGraphML(); break;
            default: this.showNotification('Неизвестный формат', 'error');
        }
    }

    exportAsImage() {
    const dataURL = this.graphManager.exportAsImage('png', {
        scale: 2,
        backgroundColor: '#1a1a2e',
        quality: 0.92
    });

    if (dataURL) {
        // Создаем ссылку и имитируем клик для скачивания
        const link = document.createElement('a');
        link.download = `mythosgraph-${new Date().toISOString().slice(0, 10)}.png`;
        link.href = dataURL;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        this.showNotification('Изображение экспортировано', 'success');
    } else {
        this.showNotification('Ошибка при экспорте изображения', 'error');
    }
}

    exportAsJSON() {
        const jsonData = this.dataManager.exportData('json');
        if (!jsonData) {
            this.showNotification('Нет данных для экспорта', 'error');
            return;
        }
        
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `mythosgraph-data-${new Date().toISOString().slice(0, 10)}.json`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
        this.showNotification('Данные экспортированы в JSON', 'success');
    }

    exportAsCSV() {
        const csvData = this.dataManager.exportData('csv');
        if (!csvData) {
            this.showNotification('Нет данных для экспорта', 'error');
            return;
        }
        
        const blob = new Blob([csvData], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `mythosgraph-characters-${new Date().toISOString().slice(0, 10)}.csv`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
        this.showNotification('Данные экспортированы в CSV', 'success');
    }

    exportAsGraphML() {
        const graphmlData = this.dataManager.exportData('graphml');
        if (!graphmlData) {
            this.showNotification('Нет данных для экспорта', 'error');
            return;
        }
        
        const blob = new Blob([graphmlData], { type: 'application/xml' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `mythosgraph-network-${new Date().toISOString().slice(0, 10)}.graphml`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
        this.showNotification('Сеть экспортирована в GraphML', 'success');
    }

    destroy() {
        this.dataManager.destroy();
        this.graphManager.destroy();
        this.showNotification('Приложение завершено', 'info');
    }

    debug() {
        console.log('=== App State ===');
        console.log('Initialized:', this.state.isInitialized);
        console.log('Loading:', this.state.isLoading);
        console.log('Selected Node:', this.state.selectedNode);
        console.log('Current Path:', this.state.currentPath);
        console.log('Theme:', this.themeManager.getCurrentTheme());
        console.log('Language:', this.state.language);
        console.log('Current Filters:', this.currentFilters);
        console.log('=================');
        this.dataManager.getStats();
        this.graphManager.logGraphInfo();
    }
}

// Инициализация приложения
let mythosGraphApp;

document.addEventListener('DOMContentLoaded', () => {
    try {
        mythosGraphApp = new MythosGraphApp();
        window.mythosGraphApp = mythosGraphApp;
        window.debugApp = () => mythosGraphApp.debug();
        console.log('MythosGraph загружен и готов к работе!');
    } catch (error) {
        console.error('Критическая ошибка при запуске приложения:', error);
        
        const errorStyles = document.createElement('style');
        errorStyles.textContent = `
            .critical-error {
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
                background: linear-gradient(135deg, #FF6B6B, #FF8E8E);
                color: white;
                text-align: center;
                padding: 2rem;
            }
            .error-content {
                max-width: 600px;
                background: rgba(0, 0, 0, 0.7);
                padding: 3rem;
                border-radius: 20px;
                backdrop-filter: blur(10px);
            }
            .error-content i {
                font-size: 4rem;
                margin-bottom: 1rem;
                color: #FFD700;
            }
            .error-content h1 {
                margin-bottom: 1rem;
                font-size: 2.5rem;
            }
            .error-content p {
                margin-bottom: 1.5rem;
                font-size: 1.1rem;
                opacity: 0.9;
            }
            .spinner {
                width: 40px;
                height: 40px;
                border: 3px solid transparent;
                border-top: 3px solid var(--color-hero);
                border-radius: 50%;
                animation: spin 1s linear infinite;
                margin-bottom: 1rem;
            }
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(errorStyles);
        
        document.body.innerHTML = `
            <div class="critical-error">
                <div class="error-content">
                    <i class="fas fa-bug"></i>
                    <h1>Критическая ошибка</h1>
                    <p>${error.message}</p>
                    <p>Проверьте консоль для подробностей.</p>
                    <button onclick="location.reload()" class="btn-primary">
                        <i class="fas fa-redo"></i> Перезагрузить приложение
                    </button>
                </div>
            </div>
        `;
    }
});