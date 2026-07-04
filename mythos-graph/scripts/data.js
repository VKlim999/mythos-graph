// scripts/data.js - только класс DataManager
class DataManager {
    constructor() {
        this.data = null;
        this.filteredData = null;
        this.cache = {
            characterInfo: new Map(),
            graphData: null,
            stats: null,
            networkMetrics: null,
            shortestPaths: new Map()
        };
        this.eventListeners = new Map();
    }

    async loadData() {
        try {
            this.emit('loading:start');
            const response = await fetch('./data/iliad.json');
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            this.data = await response.json();
            
            // Обогащаем данные вычисляемыми полями
            this.enrichData();
            
            this.filteredData = JSON.parse(JSON.stringify(this.data));
            this.cache = {
                characterInfo: new Map(),
                graphData: null,
                stats: null,
                networkMetrics: null,
                shortestPaths: new Map()
            };
            
            console.log('Данные успешно загружены:', this.data);
            this.emit('loading:complete', this.data);
            
            return this.data;
        } catch (error) {
            console.error('Ошибка загрузки данных:', error);
            this.emit('loading:error', error);
            throw new Error(`Не удалось загрузить данные: ${error.message}`);
        }
    }

    enrichData() {
        if (!this.data) return;

        // Добавляем вычисляемые поля для персонажей
        this.data.characters.forEach(character => {
            // Добавляем популярность на основе количества связей
            const relationCount = this.data.relations.filter(rel => 
                rel.source === character.id || rel.target === character.id
            ).length;
            
            character.computed = {
                relationCount,
                centrality: this.calculateCentrality(character.id),
                popularity: Math.min(relationCount / 10, 1.0)
            };

            // Добавляем расширенные атрибуты
            if (!character.attributes) character.attributes = {};
            
            // Определяем роль персонажа
            if (character.type === 'god') {
                character.attributes.role = this.getGodRole(character.id);
            } else if (character.type === 'hero') {
                character.attributes.role = this.getHeroRole(character.id);
            }
        });

        // Добавляем вычисляемые поля для событий
        this.data.events.forEach(event => {
            event.computed = {
                importanceScore: this.calculateEventImportance(event),
                timelinePosition: this.getTimelinePosition(event)
            };
        });
    }

    getGodRole(godId) {
        const roles = {
            'zeus': 'Верховный бог',
            'athena': 'Богиня мудрости и войны',
            'apollo': 'Бог света и искусств',
            'hera': 'Богиня брака',
            'aphrodite': 'Богиня любви',
            'poseidon': 'Бог морей',
            'ares': 'Бог войны',
            'hephaestus': 'Бог кузнечного дела',
            'artemis': 'Богиня охоты'
        };
        return roles[godId] || 'Божество';
    }

    getHeroRole(heroId) {
        const roles = {
            'achilles': 'Величайший герой ахейцев',
            'hector': 'Защитник Трои',
            'odysseus': 'Хитроумный стратег',
            'ajax': 'Могучий воин',
            'diomedes': 'Храбрый герой',
            'nestor': 'Мудрый старец',
            'agamemnon': 'Верховный предводитель',
            'menelaus': 'Царь Спарты',
            'paris': 'Похититель Елены'
        };
        return roles[heroId] || 'Герой';
    }

    calculateCentrality(characterId) {
        if (!this.data) return 0;
        
        const relations = this.data.relations.filter(rel => 
            rel.source === characterId || rel.target === characterId
        );
        
        // Степень центральности (degree centrality)
        const degree = relations.length;
        
        // Взвешенная степень (weighted degree)
        const weightedDegree = relations.reduce((sum, rel) => sum + rel.weight, 0);
        
        // Нормализуем от 0 до 1
        const maxPossible = (this.data.characters.length - 1) * 1.0;
        return weightedDegree / maxPossible;
    }

    calculateEventImportance(event) {
        let score = 0;
        
        // Учитываем значимость события
        const significanceMap = {
            'highest': 3,
            'high': 2,
            'medium': 1,
            'low': 0.5
        };
        
        score += significanceMap[event.significance] || 0;
        
        // Учитываем количество участников
        score += Math.min(event.participants.length / 5, 2);
        
        return Math.min(score, 5);
    }

    getTimelinePosition(event) {
        // Простая временная шкала на основе порядка событий
        const eventOrder = [
            'judgement_of_paris',
            'wrath_of_achilles',
            'feats_of_diomedes',
            'armor_of_achilles',
            'death_of_patroclus',
            'duel_achilles_hector',
            'trojan_horse'
        ];
        
        return eventOrder.indexOf(event.id) + 1;
    }

    // Фильтрация
    filterByCharacterTypes(selectedTypes) {
        if (!this.data) return;

        this.filteredData.characters = this.data.characters.filter(character =>
            selectedTypes.includes(character.type)
        );

        const filteredCharacterIds = new Set(this.filteredData.characters.map(c => c.id));
        this.filteredData.relations = this.data.relations.filter(relation =>
            filteredCharacterIds.has(relation.source) && filteredCharacterIds.has(relation.target)
        );
        
        // Очищаем кэш
        this.cache.graphData = null;
        this.cache.stats = null;
        this.cache.networkMetrics = null;
        
        this.emit('filter:changed');
    }

    filterByRelationTypes(selectedTypes) {
        if (!this.data) return;

        this.filteredData.relations = this.data.relations.filter(relation =>
            selectedTypes.includes(relation.type)
        );
        
        // Очищаем кэш
        this.cache.graphData = null;
        this.cache.stats = null;
        this.cache.networkMetrics = null;
        
        this.emit('filter:changed');
    }

    filterByEvent(eventId) {
        if (!this.data) return;
        
        const event = this.data.events.find(e => e.id === eventId);
        if (!event) return;
        
        // Включаем всех участников события
        this.filteredData.characters = this.data.characters.filter(character =>
            event.participants.includes(character.id)
        );
        
        // Включаем связи между участниками события
        const filteredCharacterIds = new Set(this.filteredData.characters.map(c => c.id));
        this.filteredData.relations = this.data.relations.filter(relation =>
            filteredCharacterIds.has(relation.source) && filteredCharacterIds.has(relation.target)
        );
        
        this.cache.graphData = null;
        this.cache.stats = null;
        this.emit('filter:changed');
    }

    // Поиск
    searchCharacters(query) {
        if (!this.data) return [];

        const searchTerm = query.toLowerCase().trim();
        if (searchTerm.length < 2) return [];

        const results = this.data.characters.filter(character => {
            const nameMatch = character.name.toLowerCase().includes(searchTerm);
            const descMatch = character.description.toLowerCase().includes(searchTerm);
            const typeMatch = this.getTypeLabel(character.type).toLowerCase().includes(searchTerm);
            
            // Поиск по атрибутам
            let attrMatch = false;
            if (character.attributes) {
                const attrValues = Object.values(character.attributes).join(' ').toLowerCase();
                attrMatch = attrValues.includes(searchTerm);
            }
            
            return nameMatch || descMatch || typeMatch || attrMatch;
        });

        // Сортировка по релевантности
        results.sort((a, b) => {
            const aNameExact = a.name.toLowerCase() === searchTerm;
            const bNameExact = b.name.toLowerCase() === searchTerm;
            
            if (aNameExact && !bNameExact) return -1;
            if (!aNameExact && bNameExact) return 1;
            
            const aNameStarts = a.name.toLowerCase().startsWith(searchTerm);
            const bNameStarts = b.name.toLowerCase().startsWith(searchTerm);
            
            if (aNameStarts && !bNameStarts) return -1;
            if (!aNameStarts && bNameStarts) return 1;
            
            return b.computed.popularity - a.computed.popularity;
        });

        return results;
    }

    // Статистика и метрики
    getStats() {
        if (!this.filteredData) return null;
        
        if (this.cache.stats) return this.cache.stats;

        const stats = {
            characters: this.filteredData.characters.length,
            relations: this.filteredData.relations.length,
            gods: this.filteredData.characters.filter(c => c.type === 'god').length,
            heroes: this.filteredData.characters.filter(c => c.type === 'hero').length,
            mortals: this.filteredData.characters.filter(c => c.type === 'mortal').length,
            nymphs: this.filteredData.characters.filter(c => c.type === 'nymph').length,
            events: this.data ? this.data.events.length : 0,
            density: this.calculateNetworkDensity()
        };
        
        this.cache.stats = stats;
        return stats;
    }

    calculateNetworkDensity() {
        if (!this.filteredData || this.filteredData.characters.length < 2) return 0;
        
        const n = this.filteredData.characters.length;
        const maxEdges = n * (n - 1) / 2;
        const actualEdges = this.filteredData.relations.length;
        
        return maxEdges > 0 ? actualEdges / maxEdges : 0;
    }

    getNetworkMetrics() {
        if (!this.filteredData) return null;
        
        if (this.cache.networkMetrics) return this.cache.networkMetrics;

        const characters = this.filteredData.characters;
        const relations = this.filteredData.relations;
        
        // Считаем степень для каждого персонажа
        const degrees = new Map();
        characters.forEach(char => {
            const charRelations = relations.filter(rel => 
                rel.source === char.id || rel.target === char.id
            );
            degrees.set(char.id, charRelations.length);
        });
        
        // Находим самый связанный персонаж
        let maxDegree = 0;
        let mostConnected = null;
        degrees.forEach((degree, charId) => {
            if (degree > maxDegree) {
                maxDegree = degree;
                mostConnected = characters.find(c => c.id === charId);
            }
        });
        
        // Считаем среднюю степень
        const totalDegree = Array.from(degrees.values()).reduce((a, b) => a + b, 0);
        const avgDegree = characters.length > 0 ? totalDegree / characters.length : 0;
        
        // Находим количество связных компонент
        const components = this.findConnectedComponents();
        
        // Топ-5 самых связанных
        const sortedCharacters = [...characters].sort((a, b) => {
            return degrees.get(b.id) - degrees.get(a.id);
        });
        
        const topConnected = sortedCharacters.slice(0, 5).map(char => ({
            id: char.id,
            name: char.name,
            connections: degrees.get(char.id),
            type: char.type
        }));
        
        const metrics = {
            density: this.calculateNetworkDensity(),
            avgDegree: avgDegree.toFixed(2),
            mostConnected: mostConnected ? {
                name: mostConnected.name,
                connections: maxDegree
            } : null,
            components: components.length,
            topConnected,
            clusteringCoefficient: this.calculateClusteringCoefficient(),
            diameter: this.calculateNetworkDiameter()
        };
        
        this.cache.networkMetrics = metrics;
        return metrics;
    }

    findConnectedComponents() {
        if (!this.filteredData) return [];
        
        const visited = new Set();
        const components = [];
        const adjacency = this.buildAdjacencyList();
        
        const bfs = (startNodeId, component) => {
            const queue = [startNodeId];
            visited.add(startNodeId);
            
            while (queue.length > 0) {
                const current = queue.shift();
                component.add(current);
                
                const neighbors = adjacency.get(current) || [];
                for (const neighbor of neighbors) {
                    if (!visited.has(neighbor)) {
                        visited.add(neighbor);
                        queue.push(neighbor);
                    }
                }
            }
        };
        
        this.filteredData.characters.forEach(char => {
            if (!visited.has(char.id)) {
                const component = new Set();
                bfs(char.id, component);
                components.push(Array.from(component));
            }
        });
        
        return components;
    }

    buildAdjacencyList() {
        const adjacency = new Map();
        
        this.filteredData.characters.forEach(char => {
            adjacency.set(char.id, []);
        });
        
        this.filteredData.relations.forEach(rel => {
            adjacency.get(rel.source).push(rel.target);
            adjacency.get(rel.target).push(rel.source);
        });
        
        return adjacency;
    }

    calculateClusteringCoefficient() {
        // Простая реализация коэффициента кластеризации
        if (!this.filteredData) return 0;
        
        let totalCoefficient = 0;
        let count = 0;
        
        const adjacency = this.buildAdjacencyList();
        
        this.filteredData.characters.forEach(char => {
            const neighbors = adjacency.get(char.id);
            const k = neighbors.length;
            
            if (k < 2) {
                totalCoefficient += 0;
                count++;
                return;
            }
            
            // Считаем количество связей между соседями
            let linksBetweenNeighbors = 0;
            for (let i = 0; i < neighbors.length; i++) {
                for (let j = i + 1; j < neighbors.length; j++) {
                    if (adjacency.get(neighbors[i]).includes(neighbors[j])) {
                        linksBetweenNeighbors++;
                    }
                }
            }
            
            const maxPossibleLinks = k * (k - 1) / 2;
            const coefficient = maxPossibleLinks > 0 ? linksBetweenNeighbors / maxPossibleLinks : 0;
            
            totalCoefficient += coefficient;
            count++;
        });
        
        return count > 0 ? totalCoefficient / count : 0;
    }

    calculateNetworkDiameter() {
        // Простая оценка диаметра сети
        if (!this.filteredData || this.filteredData.characters.length < 2) return 0;
        
        let maxDistance = 0;
        const characters = this.filteredData.characters;
        
        // Для простоты берем несколько случайных пар
        const samplePairs = Math.min(10, characters.length);
        
        for (let i = 0; i < samplePairs; i++) {
            const source = characters[Math.floor(Math.random() * characters.length)];
            const target = characters[Math.floor(Math.random() * characters.length)];
            
            if (source.id !== target.id) {
                const path = this.findShortestPath(source.id, target.id);
                if (path && path.length - 1 > maxDistance) {
                    maxDistance = path.length - 1;
                }
            }
        }
        
        return maxDistance;
    }

    // Поиск пути
    findShortestPath(sourceId, targetId) {
        if (sourceId === targetId) return [sourceId];
        
        const cacheKey = `${sourceId}-${targetId}`;
        if (this.cache.shortestPaths.has(cacheKey)) {
            return this.cache.shortestPaths.get(cacheKey);
        }
        
        const adjacency = this.buildAdjacencyList();
        const visited = new Set();
        const queue = [[sourceId]];
        visited.add(sourceId);
        
        while (queue.length > 0) {
            const path = queue.shift();
            const node = path[path.length - 1];
            
            if (node === targetId) {
                this.cache.shortestPaths.set(cacheKey, path);
                return path;
            }
            
            const neighbors = adjacency.get(node) || [];
            for (const neighbor of neighbors) {
                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    const newPath = [...path, neighbor];
                    queue.push(newPath);
                }
            }
        }
        
        // Путь не найден
        this.cache.shortestPaths.set(cacheKey, null);
        return null;
    }

    getPathDetails(path) {
        if (!path || path.length < 2) return [];
        
        const details = [];
        for (let i = 0; i < path.length - 1; i++) {
            const from = path[i];
            const to = path[i + 1];
            
            const relation = this.filteredData.relations.find(rel => 
                (rel.source === from && rel.target === to) ||
                (rel.source === to && rel.target === from)
            );
            
            if (relation) {
                const fromChar = this.getCharacterById(from);
                const toChar = this.getCharacterById(to);
                
                details.push({
                    from: fromChar.name,
                    to: toChar.name,
                    type: relation.type,
                    description: relation.description,
                    weight: relation.weight,
                    direction: relation.source === from ? 'forward' : 'backward'
                });
            }
        }
        
        return details;
    }

    // Граф данные
    getGraphData() {
        if (!this.filteredData) return { nodes: [], edges: [] };
        
        if (this.cache.graphData) return this.cache.graphData;

        const nodes = this.filteredData.characters.map(character => ({
            id: character.id,
            label: character.name,
            title: this.createTooltip(character),
            ...this.getNodeStyle(character),
            value: character.computed.popularity * 20 + 10
        }));

        const edges = this.filteredData.relations.map(relation => ({
            id: `${relation.source}-${relation.target}-${relation.type}`,
            from: relation.source,
            to: relation.target,
            ...this.getEdgeStyle(relation)
        }));

        const graphData = { nodes, edges };
        this.cache.graphData = graphData;
        return graphData;
    }

    createTooltip(character) {
        // Простой текстовый тултип без HTML
        return `${character.name} (${this.getTypeLabel(character.type)})\n${character.description}\nСвязей: ${character.computed.relationCount}`;
    }

    getNodeStyle(character) {
        const styles = {
            god: { 
                color: { 
                    background: '#FFD700',
                    border: '#D4AF37',
                    highlight: { background: '#FFE44D', border: '#FFD700' },
                    hover: { background: '#FFE44D', border: '#FFD700' }
                },
                shape: 'dot',
                size: 25,
                font: { 
                    size: 14,
                    face: 'Segoe UI',
                    color: '#000000',
                    strokeWidth: 0,
                    strokeColor: '#FFFFFF'
                }
            },
            hero: { 
                color: { 
                    background: '#4169E1',
                    border: '#2E4FA3',
                    highlight: { background: '#5C7BFF', border: '#4169E1' },
                    hover: { background: '#5C7BFF', border: '#4169E1' }
                },
                shape: 'hexagon', 
                size: 22,
                font: { 
                    size: 13,
                    face: 'Segoe UI',
                    color: '#FFFFFF',
                    strokeWidth: 2,
                    strokeColor: '#2C3E50'
                }
            },
            mortal: { 
                color: { 
                    background: '#A9A9A9',
                    border: '#7A7A7A',
                    highlight: { background: '#C0C0C0', border: '#A9A9A9' },
                    hover: { background: '#C0C0C0', border: '#A9A9A9' }
                },
                shape: 'square',
                size: 18,
                font: { 
                    size: 12,
                    face: 'Segoe UI',
                    color: '#FFFFFF',
                    strokeWidth: 2,
                    strokeColor: '#2C3E50'
                }
            },
            nymph: { 
                color: { 
                    background: '#20B2AA',
                    border: '#008080',
                    highlight: { background: '#40E0D0', border: '#20B2AA' },
                    hover: { background: '#40E0D0', border: '#20B2AA' }
                },
                shape: 'triangle',
                size: 20,
                font: { 
                    size: 12,
                    face: 'Segoe UI',
                    color: '#FFFFFF',
                    strokeWidth: 2,
                    strokeColor: '#2C3E50'
                }
            }
        };

        const style = styles[character.type] || styles.mortal;
        return {
            ...style,
            borderWidth: 2,
            borderWidthSelected: 4,
            shadow: true,
            shapeProperties: {
                useBorderWithImage: true,
                interpolation: false
            },
            scaling: {
                min: 10,
                max: 30,
                label: {
                    enabled: true,
                    min: 8,
                    max: 30,
                    drawThreshold: 5
                }
            },
            chosen: {
                node: function(values, id, selected, hovering) {
                    values.shadowSize = selected ? 15 : 10;
                    values.shadowColor = 'rgba(0,0,0,0.5)';
                },
                label: function(values, id, selected, hovering) {
                    values.size = selected ? 16 : values.size;
                }
            }
        };
    }

    getEdgeStyle(relation) {
        const styleMap = {
            family: { 
                color: '#1E90FF',
                dashes: false,
                arrowStrikethrough: false
            },
            ally: { 
                color: '#32CD32',
                dashes: false,
                arrowStrikethrough: false
            },
            enemy: { 
                color: '#FF4500',
                dashes: [5, 5],
                arrowStrikethrough: true
            },
            lover: { 
                color: '#9370DB',
                dashes: [10, 2, 2, 2],
                arrowStrikethrough: false
            },
            rival: { 
                color: '#FF8C00',
                dashes: [2, 2],
                arrowStrikethrough: false
            },
            possession: { 
                color: '#8B4513',
                dashes: [3, 3],
                arrowStrikethrough: false
            },
            curse: { 
                color: '#8B008B',
                dashes: [1, 1],
                arrowStrikethrough: false
            },
            creator: { 
                color: '#2F4F4F',
                dashes: [4, 2, 1, 2],
                arrowStrikethrough: false
            }
        };

        const style = styleMap[relation.type] || styleMap.ally;
        return {
            ...style,
            width: relation.weight * 3 + 1,
            label: this.getRelationTypeLabel(relation.type),
            title: relation.description,
            smooth: {
                enabled: true,
                type: 'continuous',
                roundness: 0.5
            },
            font: {
                size: 10,
                face: 'Segoe UI',
                color: '#FFFFFF',
                background: 'rgba(44, 62, 80, 0.8)',
                strokeWidth: 1,
                strokeColor: '#2C3E50',
                align: 'middle'
            },
            arrows: {
                to: {
                    enabled: true,
                    scaleFactor: 0.8,
                    type: 'arrow'
                }
            },
            chosen: {
                edge: function(values, id, selected, hovering) {
                    values.width = selected ? values.width * 1.5 : values.width;
                }
            },
            hoverWidth: 0.5,
            selectionWidth: 0.5
        };
    }

    // Информация о персонаже
    getCharacterInfo(characterId) {
        if (!this.data) return null;

        if (this.cache.characterInfo.has(characterId)) {
            return this.cache.characterInfo.get(characterId);
        }

        const character = this.data.characters.find(c => c.id === characterId);
        if (!character) return null;

        const relations = this.data.relations.filter(rel => 
            rel.source === characterId || rel.target === characterId
        );

        // События с участием персонажа
        const events = this.data.events.filter(event => 
            event.participants.includes(characterId)
        );

        const info = {
            character,
            relations: relations.map(rel => {
                const otherCharacterId = rel.source === characterId ? rel.target : rel.source;
                const otherCharacter = this.data.characters.find(c => c.id === otherCharacterId);
                return {
                    ...rel,
                    otherCharacter: otherCharacter ? otherCharacter.name : 'Неизвестный',
                    otherCharacterId: otherCharacterId,
                    otherCharacterType: otherCharacter ? otherCharacter.type : 'unknown',
                    direction: rel.source === characterId ? 'outgoing' : 'incoming'
                };
            }),
            events: events.map(event => ({
                ...event,
                timelinePosition: event.computed.timelinePosition,
                importanceScore: event.computed.importanceScore
            })),
            networkMetrics: {
                degree: character.computed.relationCount,
                centrality: character.computed.centrality,
                popularity: character.computed.popularity
            }
        };

        this.cache.characterInfo.set(characterId, info);
        return info;
    }

    getCharacterById(characterId) {
        if (!this.data) return null;
        return this.data.characters.find(c => c.id === characterId);
    }

    // Вспомогательные методы
    getTypeLabel(type) {
        const typeLabels = {
            god: 'Бог',
            hero: 'Герой', 
            mortal: 'Смертный',
            nymph: 'Нимфа',
            creature: 'Существо'
        };
        return typeLabels[type] || type;
    }

    getRelationTypeLabel(relationType) {
        const relationLabels = {
            family: 'Семья',
            ally: 'Союзники',
            enemy: 'Враги',
            lover: 'Любовь',
            rival: 'Соперники',
            possession: 'Владение',
            curse: 'Проклятие',
            creator: 'Создатель'
        };
        return relationLabels[relationType] || relationType;
    }

    formatAttributeKey(key) {
        const keyMap = {
            side: 'Сторона',
            status: 'Статус',
            importance: 'Важность',
            domain: 'Сфера влияния',
            role: 'Роль',
            skills: 'Умения',
            weapon: 'Оружие',
            homeland: 'Родина'
        };
        return keyMap[key] || key;
    }

    formatAttributeValue(value) {
        if (typeof value === 'string') {
            const valueMap = {
                'greeks': 'Ахейцы',
                'trojans': 'Троянцы',
                'neutral': 'Нейтральная',
                'immortal': 'Бессмертный',
                'mortal': 'Смертный',
                'high': 'Высокая',
                'medium': 'Средняя',
                'low': 'Низкая',
                'highest': 'Наивысшая'
            };
            return valueMap[value] || value;
        }
        return value;
    }

    // Система событий
    on(event, callback) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, []);
        }
        this.eventListeners.get(event).push(callback);
    }

    off(event, callback) {
        if (this.eventListeners.has(event)) {
            const callbacks = this.eventListeners.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    emit(event, data) {
        if (this.eventListeners.has(event)) {
            this.eventListeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`Error in event listener for ${event}:`, error);
                }
            });
        }
    }

    // Экспорт данных
    exportData(format = 'json') {
        if (!this.filteredData) return null;
        
        switch (format) {
            case 'json':
                return JSON.stringify(this.filteredData, null, 2);
            case 'csv':
                return this.exportToCSV();
            case 'graphml':
                return this.exportToGraphML();
            default:
                return JSON.stringify(this.filteredData);
        }
    }

    exportToCSV() {
        let csv = 'id,name,type,description,connections\n';
        
        this.filteredData.characters.forEach(character => {
            const connections = this.filteredData.relations.filter(rel => 
                rel.source === character.id || rel.target === character.id
            ).length;
            
            const row = [
                character.id,
                `"${character.name}"`,
                character.type,
                `"${character.description.replace(/"/g, '""')}"`,
                connections
            ].join(',');
            
            csv += row + '\n';
        });
        
        return csv;
    }

    exportToGraphML() {
        // Простая реализация экспорта в GraphML
        let graphml = '<?xml version="1.0" encoding="UTF-8"?>\n';
        graphml += '<graphml xmlns="http://graphml.graphdrawing.org/xmlns">\n';
        graphml += '  <key id="type" for="node" attr.name="type" attr.type="string"/>\n';
        graphml += '  <key id="label" for="node" attr.name="label" attr.type="string"/>\n';
        graphml += '  <key id="relation" for="edge" attr.name="relation" attr.type="string"/>\n';
        graphml += '  <graph id="G" edgedefault="undirected">\n';
        
        // Узлы
        this.filteredData.characters.forEach(character => {
            graphml += `    <node id="${character.id}">\n`;
            graphml += `      <data key="type">${character.type}</data>\n`;
            graphml += `      <data key="label">${character.name}</data>\n`;
            graphml += '    </node>\n';
        });
        
        // Рёбра
        this.filteredData.relations.forEach(relation => {
            graphml += `    <edge source="${relation.source}" target="${relation.target}">\n`;
            graphml += `      <data key="relation">${relation.type}</data>\n`;
            graphml += '    </edge>\n';
        });
        
        graphml += '  </graph>\n';
        graphml += '</graphml>';
        
        return graphml;
    }

    // Очистка
    clearCache() {
        this.cache = {
            characterInfo: new Map(),
            graphData: null,
            stats: null,
            networkMetrics: null,
            shortestPaths: new Map()
        };
    }

    destroy() {
        this.data = null;
        this.filteredData = null;
        this.clearCache();
        this.eventListeners.clear();
    }
}