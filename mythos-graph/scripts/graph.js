// scripts/graph.js
class GraphManager {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.network = null;
        this.nodes = new vis.DataSet();
        this.edges = new vis.DataSet();
        this.isInitialized = false;
        this.physicsEnabled = true;
        this.highlightedNodes = new Set();
        this.highlightedEdges = new Set();
        
        // Конфигурации
        this.configs = {
            layout: this.getLayoutConfig(),
            interaction: this.getInteractionConfig(),
            physics: this.getPhysicsConfig(),
            groups: this.getGroupsConfig(),
            nodes: this.getNodesConfig(),
            edges: this.getEdgesConfig()
        };
        
        // Система событий
        this._listeners = {};
    }

    initializeGraph() {
        if (this.isInitialized) return;

        const data = {
            nodes: this.nodes,
            edges: this.edges
        };

        const options = {
            ...this.configs.layout,
            ...this.configs.interaction,
            physics: this.physicsEnabled ? this.configs.physics : { enabled: false },
            groups: this.configs.groups,
            nodes: this.configs.nodes,
            edges: this.configs.edges,
            layout: {
                improvedLayout: true,
                hierarchical: {
                    enabled: false,
                    direction: 'UD',
                    sortMethod: 'hubsize'
                }
            },
            configure: {
                enabled: false,
                filter: 'nodes,edges',
                container: undefined
            }
        };

        try {
            this.network = new vis.Network(this.container, data, options);
            this.isInitialized = true;
            console.log('Граф успешно инициализирован');
            
            // Устанавливаем обработчики событий
            this.setupEventHandlers();
            
            return this.network;
        } catch (error) {
            console.error('Ошибка инициализации графа:', error);
            throw error;
        }
    }

    getLayoutConfig() {
        return {
            layout: {
                randomSeed: 42,
                improvedLayout: true,
                clusterThreshold: 150
            }
        };
    }

    getInteractionConfig() {
        return {
            interaction: {
                dragNodes: true,
                dragView: true,
                zoomView: true,
                hover: true,
                hoverConnectedEdges: true,
                selectable: true,
                selectConnectedEdges: true,
                multiselect: false,
                tooltipDelay: 200,
                navigationButtons: false,
                keyboard: {
                    enabled: true,
                    speed: { x: 10, y: 10, zoom: 0.02 },
                    bindToWindow: true
                }
            }
        };
    }

    getPhysicsConfig() {
        return {
            enabled: true,
            stabilization: {
                enabled: true,
                iterations: 1000,
                updateInterval: 100,
                onlyDynamicEdges: false,
                fit: true
            },
            barnesHut: {
                gravitationalConstant: -2000,
                centralGravity: 0.3,
                springLength: 95,
                springConstant: 0.04,
                damping: 0.09,
                avoidOverlap: 0
            },
            forceAtlas2Based: {
                gravitationalConstant: -50,
                centralGravity: 0.01,
                springConstant: 0.08,
                springLength: 100,
                damping: 0.4,
                avoidOverlap: 0
            },
            repulsion: {
                centralGravity: 0.2,
                springLength: 200,
                springConstant: 0.05,
                nodeDistance: 100,
                damping: 0.09
            },
            hierarchicalRepulsion: {
                centralGravity: 0.0,
                springLength: 100,
                springConstant: 0.01,
                nodeDistance: 120,
                damping: 0.09
            },
            maxVelocity: 50,
            minVelocity: 0.1,
            solver: 'barnesHut',
            timestep: 0.5
        };
    }

    getGroupsConfig() {
        return {
            god: {
                color: { 
                    background: '#FFD700',
                    border: '#D4AF37',
                    highlight: { background: '#FFE44D', border: '#FFD700' },
                    hover: { background: '#FFE44D', border: '#FFD700' }
                },
                shape: 'icon',
                icon: {
                    face: 'FontAwesome',
                    code: '\uf2be',
                    size: 30,
                    color: '#FFD700',
                    weight: 'bold'
                },
                size: 25,
                font: { 
                    size: 14,
                    face: 'Segoe UI',
                    color: '#FFFFFF',
                    strokeWidth: 2,
                    strokeColor: '#000000'
                }
            },
            hero: {
                color: { 
                    background: '#4169E1',
                    border: '#2E4FA3',
                    highlight: { background: '#5C7BFF', border: '#4169E1' },
                    hover: { background: '#5C7BFF', border: '#4169E1' }
                },
                shape: 'icon',
                icon: {
                    face: 'FontAwesome',
                    code: '\uf132',
                    size: 28,
                    color: '#4169E1',
                    weight: 'bold'
                },
                size: 22,
                font: { 
                    size: 13,
                    face: 'Segoe UI',
                    color: '#FFFFFF',
                    strokeWidth: 2,
                    strokeColor: '#000000'
                }
            },
            mortal: {
                color: { 
                    background: '#A9A9A9',
                    border: '#7A7A7A',
                    highlight: { background: '#C0C0C0', border: '#A9A9A9' },
                    hover: { background: '#C0C0C0', border: '#A9A9A9' }
                },
                shape: 'icon',
                icon: {
                    face: 'FontAwesome',
                    code: '\uf007',
                    size: 26,
                    color: '#E0E0E0',
                    weight: 'bold'
                },
                size: 18,
                font: { 
                    size: 12,
                    face: 'Segoe UI',
                    color: '#FFFFFF',
                    strokeWidth: 2,
                    strokeColor: '#000000'
                }
            },
            nymph: {
                color: { 
                    background: '#20B2AA',
                    border: '#008080',
                    highlight: { background: '#40E0D0', border: '#20B2AA' },
                    hover: { background: '#40E0D0', border: '#20B2AA' }
                },
                shape: 'icon',
                icon: {
                    face: 'FontAwesome',
                    code: '\uf043',
                    size: 28,
                    color: '#20B2AA',
                    weight: 'bold'
                },
                size: 20,
                font: { 
                    size: 12,
                    face: 'Segoe UI',
                    color: '#FFFFFF',
                    strokeWidth: 2,
                    strokeColor: '#000000'
                }
            }
        };
    }

    getNodesConfig() {
        return {
            borderWidth: 2,
            borderWidthSelected: 4,
            shadow: {
                enabled: true,
                color: 'rgba(0,0,0,0.5)',
                size: 10,
                x: 5,
                y: 5
            },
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
                    drawThreshold: 5,
                    maxVisible: 30
                }
            },
            chosen: {
                node: function(values, id, selected, hovering) {
                    values.shadowSize = selected ? 15 : 10;
                    values.shadowColor = 'rgba(0,0,0,0.5)';
                    if (selected) {
                        values.borderWidth = 6;
                        values.borderColor = '#FFFFFF';
                    }
                },
                label: function(values, id, selected, hovering) {
                    values.size = selected ? 16 : values.size;
                    if (selected) {
                        values.color = '#FFFFFF';
                        values.strokeWidth = 3;
                    }
                }
            },
            font: {
                size: 12,
                face: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
                color: '#FFFFFF',
                strokeWidth: 2,
                strokeColor: '#000000',
                align: 'center',
                multi: false,
                vadjust: 0,
                bold: {
                    color: '#FFFFFF',
                    size: 12,
                    vadjust: 0,
                    mod: 'bold'
                }
            }
        };
    }

    getEdgesConfig() {
        return {
            arrows: {
                to: {
                    enabled: true,
                    scaleFactor: 0.8,
                    type: 'arrow'
                },
                middle: {
                    enabled: false,
                    scaleFactor: 1,
                    type: 'arrow'
                },
                from: {
                    enabled: false,
                    scaleFactor: 1,
                    type: 'arrow'
                }
            },
            hoverWidth: 0.5,
            selectionWidth: 0.5,
            smooth: {
                enabled: true,
                type: 'continuous',
                roundness: 0.5,
                forceDirection: 'none'
            },
            scaling: {
                min: 1,
                max: 10,
                label: {
                    enabled: true,
                    min: 8,
                    max: 30,
                    drawThreshold: 5,
                    maxVisible: 30
                }
            },
            chosen: {
                edge: function(values, id, selected, hovering) {
                    values.width = selected ? values.width * 1.5 : values.width;
                    if (selected) {
                        values.color = '#FFFFFF';
                    }
                },
                label: function(values, id, selected, hovering) {
                    if (selected) {
                        values.color = '#FFFFFF';
                        values.background = 'rgba(0,0,0,0.6)';
                    }
                }
            },
            font: {
                size: 11,
                face: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
                strokeWidth: 0,  // УБРАЛИ ОБВОДКУ ТЕКСТА
                strokeColor: 'transparent',  // ПРОЗРАЧНЫЙ ЦВЕТ ОБВОДКИ
                background: 'rgba(0,0,0,0.6)',
                align: 'middle',
                multi: false,
                vadjust: -5,
                bold: true
            },
            length: 200,
            shadow: {
                enabled: false
            }
        };
    }

    setupEventHandlers() {
        if (!this.network) return;

        this.network.on('click', (params) => {
            if (params.nodes.length > 0) {
                const nodeId = params.nodes[0];
                this.emit('node:click', nodeId);
                
                if (params.edges.length === 0) {
                    this.highlightConnectedEdges(nodeId);
                }
            } else if (params.edges.length > 0) {
                const edgeId = params.edges[0];
                this.emit('edge:click', edgeId);
            } else {
                this.clearHighlights();
                this.emit('canvas:click');
            }
        });

        this.network.on('doubleClick', (params) => {
            if (params.nodes.length > 0) {
                const nodeId = params.nodes[0];
                this.emit('node:doubleclick', nodeId);
            } else if (params.edges.length > 0) {
                const edgeId = params.edges[0];
                this.emit('edge:doubleclick', edgeId);
            } else {
                this.fitToScreen();
                this.emit('canvas:doubleclick');
            }
        });

        this.network.on('hoverNode', (params) => {
            this.emit('node:hover', params.node);
        });

        this.network.on('blurNode', (params) => {
            this.emit('node:blur', params.node);
        });

        this.network.on('hoverEdge', (params) => {
            this.emit('edge:hover', params.edge);
        });

        this.network.on('blurEdge', (params) => {
            this.emit('edge:blur', params.edge);
        });

        this.network.on('selectNode', (params) => {
            this.emit('node:select', params.nodes);
        });

        this.network.on('selectEdge', (params) => {
            this.emit('edge:select', params.edges);
        });

        this.network.on('deselectNode', (params) => {
            this.emit('node:deselect', params.previousSelection.nodes);
        });

        this.network.on('deselectEdge', (params) => {
            this.emit('edge:deselect', params.previousSelection.edges);
        });

        this.network.on('stabilizationProgress', (params) => {
            this.emit('stabilization:progress', params);
        });

        this.network.on('stabilizationIterationsDone', () => {
            this.emit('stabilization:complete');
        });

        this.network.on('stabilized', (params) => {
            this.emit('stabilized', params);
        });

        this.network.on('dragStart', (params) => {
            this.emit('drag:start', params);
        });

        this.network.on('dragging', (params) => {
            this.emit('dragging', params);
        });

        this.network.on('dragEnd', (params) => {
            this.emit('drag:end', params);
        });

        this.network.on('zoom', (params) => {
            this.emit('zoom', params);
        });
    }

    // ============= ИСПРАВЛЕННЫЙ МЕТОД updateGraph =============
    updateGraph(nodesData, edgesData) {
        if (!this.isInitialized) {
            this.initializeGraph();
        }

        try {
            // Сохраняем позиции текущих узлов
            const oldPositions = this.getNodePositions();
            
            // Очищаем данные
            this.nodes.clear();
            this.edges.clear();
            
            // Добавляем новые данные с ПРИНУДИТЕЛЬНЫМ применением стилей
            if (nodesData && nodesData.length > 0) {
                const styledNodes = nodesData.map(node => {
                    // ОПРЕДЕЛЯЕМ ТИП ПЕРСОНАЖА
                    let type = 'mortal';
                    
                    if (node.group) type = node.group;
                    else if (node.type) type = node.type;
                    
                    const validTypes = ['god', 'hero', 'mortal', 'nymph'];
                    if (!validTypes.includes(type)) {
                        type = 'mortal';
                    }
                    
                    // Получаем базовый стиль из groups
                    const groupStyle = this.configs.groups[type] || this.configs.groups.mortal;
                    
                    // СОЗДАЕМ УЗЕЛ С ЯВНЫМ УКАЗАНИЕМ БЕЛОГО ЦВЕТА ТЕКСТА
                    const styledNode = {
                        id: node.id,
                        label: node.label || node.name || node.id,
                        title: node.title || node.description || node.name || node.id,
                        group: type,
                        
                        // ЦВЕТА УЗЛА
                        color: {
                            background: groupStyle.color.background,
                            border: groupStyle.color.border,
                            highlight: groupStyle.color.highlight,
                            hover: groupStyle.color.hover
                        },
                        
                        // ИКОНКА
                        shape: 'icon',
                        icon: {
                            face: 'FontAwesome',
                            code: groupStyle.icon.code,
                            size: groupStyle.icon.size,
                            color: groupStyle.icon.color,
                            weight: 'bold'
                        },
                        
                        size: groupStyle.size,
                        
                        // ГЛАВНОЕ - ПРИНУДИТЕЛЬНО БЕЛЫЙ ТЕКСТ
                        font: {
                            size: groupStyle.font.size || 12,
                            face: 'Segoe UI, Arial, sans-serif',
                            color: '#FFFFFF',
                            strokeWidth: 2,
                            strokeColor: '#000000',
                            bold: true,
                            align: 'center'
                        },
                        
                        // ТЕНИ И ГРАНИЦЫ
                        shadow: {
                            enabled: true,
                            color: 'rgba(0,0,0,0.5)',
                            size: 10,
                            x: 5,
                            y: 5
                        },
                        
                        borderWidth: 2,
                        borderWidthSelected: 4
                    };
                    
                    // Сохраняем позицию, если узел уже был
                    if (oldPositions[node.id]) {
                        styledNode.x = oldPositions[node.id].x;
                        styledNode.y = oldPositions[node.id].y;
                        styledNode.fixed = false;
                    }
                    
                    return styledNode;
                });
                
                this.nodes.add(styledNodes);
            }
            
            // Добавляем ребра
            if (edgesData && edgesData.length > 0) {
                const styledEdges = edgesData.map(edge => {
                    const edgeId = edge.id || `${edge.from || edge.source}-${edge.to || edge.target}-${edge.type || 'unknown'}`;
                    const edgeColor = edge.color || this.getEdgeColor(edge.type);
                    
                    return {
                        id: edgeId,
                        from: edge.from || edge.source,
                        to: edge.to || edge.target,
                        label: edge.label || this.getRelationTypeLabel(edge.type),
                        title: edge.description || `${this.getRelationTypeLabel(edge.type)} связь`,
                        color: edgeColor,
                        width: edge.weight ? edge.weight * 3 + 1 : 2,
                        dashes: edge.dashes || this.getEdgeDashes(edge.type),
                        smooth: {
                            enabled: true,
                            type: 'continuous',
                            roundness: 0.5
                        },
                        // ТЕКСТ НА РЕБРАХ - БЕЗ ТЕНЕЙ
                        font: {
                            size: 11,
                            face: 'Segoe UI, Arial, sans-serif',
                            color: edgeColor,
                            strokeWidth: 0,  // УБРАЛИ ОБВОДКУ
                            strokeColor: 'transparent',  // ПРОЗРАЧНАЯ ОБВОДКА
                            background: 'rgba(0, 0, 0, 0)',
                            align: 'middle',
                            bold: true,
                            vadjust: -5
                        },
                        arrows: {
                            to: {
                                enabled: true,
                                scaleFactor: 0.8,
                                type: 'arrow'
                            }
                        }
                    };
                });
                
                this.edges.add(styledEdges);
            }

            // Обновляем физику для новых узлов
            setTimeout(() => {
                if (this.network) {
                    this.network.stabilize({
                        iterations: 50,
                        updateInterval: 10
                    });
                }
            }, 100);

            this.emit('graph:updated', { nodes: nodesData.length, edges: edgesData.length });
            
        } catch (error) {
            console.error('Ошибка обновления графа:', error);
            this.emit('graph:update:error', error);
        }
    }

    // Вспомогательные методы для цветов ребер
    getEdgeColor(type) {
        const colors = {
            'family': '#1E90FF',
            'ally': '#32CD32',
            'enemy': '#FF4500',
            'lover': '#9370DB',
            'rival': '#FF8C00',
            'possession': '#8B4513',
            'curse': '#8B008B',
            'creator': '#2F4F4F'
        };
        return colors[type] || '#32CD32';
    }

    getEdgeDashes(type) {
        const dashes = {
            'family': false,
            'ally': false,
            'enemy': [5, 5],
            'lover': [10, 2, 2, 2],
            'rival': [2, 2],
            'possession': [3, 3],
            'curse': [1, 1],
            'creator': [4, 2, 1, 2]
        };
        return dashes[type] || false;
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

    // Подсветка и выделение
    highlightNode(nodeId, options = {}) {
        if (!this.network) return;

        const { scale = 1.2, duration = 1000, highlightEdges = true } = options;
        
        this.network.selectNodes([nodeId]);
        this.network.focus(nodeId, { 
            scale: scale, 
            animation: { 
                duration: duration,
                easingFunction: 'easeInOutQuad'
            }
        });

        this.highlightedNodes.add(nodeId);

        if (highlightEdges) {
            this.highlightConnectedEdges(nodeId);
        }

        this.emit('node:highlight', nodeId);
    }

    highlightConnectedEdges(nodeId) {
        if (!this.network) return;

        const connectedEdges = this.network.getConnectedEdges(nodeId);
        this.highlightedEdges = new Set(connectedEdges);
        
        connectedEdges.forEach(edgeId => {
            const edge = this.edges.get(edgeId);
            if (edge) {
                this.edges.update({
                    id: edgeId,
                    color: {
                        ...edge.color,
                        highlight: '#FFFFFF',
                        hover: '#FFFFFF'
                    },
                    width: edge.width * 1.5
                });
            }
        });

        this.emit('edges:highlight', Array.from(this.highlightedEdges));
    }

    highlightPath(pathNodes, pathEdges = []) {
        if (!this.network) return;

        this.clearHighlights();
        
        pathNodes.forEach(nodeId => {
            this.highlightedNodes.add(nodeId);
            const node = this.nodes.get(nodeId);
            if (node) {
                if (!node.originalColor) {
                    node.originalColor = node.color;
                    node.originalSize = node.size;
                }
                
                this.nodes.update({
                    id: nodeId,
                    color: {
                        background: '#FF0000',
                        border: '#CC0000',
                        highlight: { background: '#FF3333', border: '#FF0000' },
                        hover: { background: '#FF3333', border: '#FF0000' }
                    },
                    size: node.originalSize * 1.2
                });
            }
        });

        pathEdges.forEach(edgeId => {
            this.highlightedEdges.add(edgeId);
            const edge = this.edges.get(edgeId);
            if (edge) {
                if (!edge.originalColor) {
                    edge.originalColor = edge.color;
                    edge.originalWidth = edge.width;
                    edge.originalDashes = edge.dashes;
                }
                
                this.edges.update({
                    id: edgeId,
                    color: {
                        color: '#FF0000',
                        highlight: '#FF3333',
                        hover: '#FF3333'
                    },
                    width: 5,
                    dashes: false
                });
            }
        });

        this.network.selectNodes(pathNodes);
        
        if (pathNodes.length > 0) {
            this.network.fit({
                nodes: pathNodes,
                animation: {
                    duration: 1000,
                    easingFunction: 'easeInOutQuad'
                }
            });
        }

        this.emit('path:highlight', { nodes: pathNodes, edges: pathEdges });
    }

    clearHighlights() {
        this.highlightedNodes.forEach(nodeId => {
            const node = this.nodes.get(nodeId);
            if (node && node.originalColor) {
                this.nodes.update({
                    id: nodeId,
                    color: node.originalColor,
                    size: node.originalSize || node.size
                });
            }
        });

        this.highlightedEdges.forEach(edgeId => {
            const edge = this.edges.get(edgeId);
            if (edge && edge.originalColor) {
                this.edges.update({
                    id: edgeId,
                    color: edge.originalColor,
                    width: edge.originalWidth || 2,
                    dashes: edge.originalDashes || false
                });
            }
        });

        this.highlightedNodes.clear();
        this.highlightedEdges.clear();
        if (this.network) {
            this.network.unselectAll();
        }
        
        this.emit('highlights:clear');
    }

    clearSelection() {
        if (this.network) {
            this.network.unselectAll();
            this.emit('selection:clear');
        }
    }

    // Навигация
    fitToScreen(options = {}) {
        if (!this.network) return;

        const { nodes = null, animation = true } = options;
        
        if (nodes) {
            this.network.fit({
                nodes: nodes,
                animation: animation ? {
                    duration: 1000,
                    easingFunction: 'easeInOutQuad'
                } : false
            });
        } else {
            this.network.fit({
                animation: animation ? {
                    duration: 1000,
                    easingFunction: 'easeInOutQuad'
                } : false
            });
        }
    }

    zoomIn(amount = 0.1) {
        if (!this.network) return;
        
        const currentScale = this.network.getScale();
        this.network.moveTo({
            scale: currentScale + amount,
            animation: {
                duration: 300,
                easingFunction: 'easeInOutQuad'
            }
        });
    }

    zoomOut(amount = 0.1) {
        if (!this.network) return;
        
        const currentScale = this.network.getScale();
        const newScale = Math.max(0.1, currentScale - amount);
        
        this.network.moveTo({
            scale: newScale,
            animation: {
                duration: 300,
                easingFunction: 'easeInOutQuad'
            }
        });
    }

    zoomTo(value) {
        if (!this.network) return;
        
        this.network.moveTo({
            scale: value,
            animation: {
                duration: 500,
                easingFunction: 'easeInOutQuad'
            }
        });
    }

    // Физика
    togglePhysics(enabled = null) {
        if (enabled !== null) {
            this.physicsEnabled = enabled;
        } else {
            this.physicsEnabled = !this.physicsEnabled;
        }

        if (this.network) {
            this.network.setOptions({
                physics: {
                    enabled: this.physicsEnabled
                }
            });

            if (this.physicsEnabled) {
                this.network.stabilize(50);
            }
        }

        this.emit('physics:toggle', this.physicsEnabled);
        return this.physicsEnabled;
    }

    stabilize(iterations = 100) {
        if (!this.network) return;
        
        this.network.stabilize(iterations);
        this.emit('stabilize', iterations);
    }

    // Получение данных
    getNodePositions() {
        return this.network ? this.network.getPositions() : {};
    }

    getSelectedNodes() {
        return this.network ? this.network.getSelectedNodes() : [];
    }

    getSelectedEdges() {
        return this.network ? this.network.getSelectedEdges() : [];
    }

    getViewPosition() {
        if (!this.network) return { x: 0, y: 0, scale: 1 };
        
        return {
            position: this.network.getViewPosition(),
            scale: this.network.getScale()
        };
    }

    // Экспорт
    exportAsImage(format = 'png', options = {}) {
  // Пытаемся найти canvas напрямую в контейнере
    const canvas = this.container?.querySelector('canvas');
    
    if (canvas) {
        try {
            // Берём dataURL напрямую из canvas
            const dataURL = canvas.toDataURL('image/png');
            return dataURL;
        } catch (e) {
            console.error('Ошибка при получении canvas:', e);
        }
    }
    
    // Если canvas не найден — пробуем через vis.js
    if (!this.network) {
        console.error('Граф не инициализирован');
        return null;
    }

    try {
        const defaultOptions = {
            scale: 2,
            backgroundColor: '#1a1a2e',
            quality: 0.92
        };
        const exportOptions = { ...defaultOptions, ...options };
        const dataURL = this.network.canvasToDataURL(exportOptions);
        return dataURL;
    } catch (error) {
        console.error('Ошибка экспорта изображения:', error);
        return null;
    }
}

    exportAsJSON() {
        const data = {
            nodes: this.nodes.get(),
            edges: this.edges.get(),
            positions: this.getNodePositions(),
            viewport: this.getViewPosition(),
            physics: this.physicsEnabled,
            timestamp: new Date().toISOString(),
            version: '1.0'
        };
        
        return JSON.stringify(data, null, 2);
    }

    // Импорт
    importFromJSON(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            if (data.nodes) {
                this.nodes.clear();
                this.nodes.add(data.nodes);
            }
            
            if (data.edges) {
                this.edges.clear();
                this.edges.add(data.edges);
            }
            
            if (data.positions && this.network) {
                this.network.setPositions(data.positions);
            }
            
            if (data.physics !== undefined) {
                this.physicsEnabled = data.physics;
                if (this.network) {
                    this.network.setOptions({
                        physics: { enabled: this.physicsEnabled }
                    });
                }
            }
            
            this.emit('import:complete', data);
            return true;
        } catch (error) {
            console.error('Ошибка импорта данных:', error);
            this.emit('import:error', error);
            return false;
        }
    }

    // Слои и фильтры
    setNodeVisibility(nodeIds, visible) {
        const updates = nodeIds.map(nodeId => ({
            id: nodeId,
            hidden: !visible
        }));
        
        this.nodes.update(updates);
        this.emit('visibility:change', { nodeIds, visible });
    }

    setEdgeVisibility(edgeIds, visible) {
        const updates = edgeIds.map(edgeId => ({
            id: edgeId,
            hidden: !visible
        }));
        
        this.edges.update(updates);
        this.emit('visibility:change', { edgeIds, visible });
    }

    filterNodesByType(types, show = true) {
        const allNodes = this.nodes.get();
        const nodeIds = allNodes
            .filter(node => types.includes(node.group))
            .map(node => node.id);
        
        this.setNodeVisibility(nodeIds, show);
    }

    filterEdgesByType(types, show = true) {
        const allEdges = this.edges.get();
        const edgeIds = allEdges
            .filter(edge => types.includes(edge.label))
            .map(edge => edge.id);
        
        this.setEdgeVisibility(edgeIds, show);
    }

    // Анимации
    animateNodes(nodeIds, animationType = 'pulse', options = {}) {
        const defaultOptions = {
            duration: 1000,
            iterations: 3,
            scale: 1.2
        };

        const animationOptions = { ...defaultOptions, ...options };
        
        nodeIds.forEach(nodeId => {
            const node = this.nodes.get(nodeId);
            if (node) {
                switch (animationType) {
                    case 'pulse':
                        this.animatePulse(nodeId, animationOptions);
                        break;
                    case 'bounce':
                        this.animateBounce(nodeId, animationOptions);
                        break;
                }
            }
        });
    }

    animatePulse(nodeId, options) {
        const node = this.nodes.get(nodeId);
        if (!node) return;

        const originalSize = node.size;
        let iteration = 0;

        const pulse = () => {
            if (iteration >= options.iterations * 2) {
                this.nodes.update({ id: nodeId, size: originalSize });
                return;
            }

            const scale = iteration % 2 === 0 ? options.scale : 1;
            this.nodes.update({ id: nodeId, size: originalSize * scale });
            
            iteration++;
            setTimeout(pulse, options.duration / (options.iterations * 2));
        };

        pulse();
    }

    animateBounce(nodeId, options) {
        const node = this.nodes.get(nodeId);
        if (!node) return;

        const originalY = node.y || 0;
        let iteration = 0;

        const bounce = () => {
            if (iteration >= options.iterations) {
                this.nodes.update({ id: nodeId, y: originalY });
                return;
            }

            this.nodes.update({ id: nodeId, y: originalY - 20 });
            setTimeout(() => {
                this.nodes.update({ id: nodeId, y: originalY });
                iteration++;
                if (iteration < options.iterations) {
                    setTimeout(bounce, 100);
                }
            }, 200);
        };

        bounce();
    }

    // Система событий
    on(event, callback) {
        if (!this._listeners[event]) this._listeners[event] = [];
        this._listeners[event].push(callback);
    }

    off(event, callback) {
        if (!this._listeners || !this._listeners[event]) return;
        
        const index = this._listeners[event].indexOf(callback);
        if (index > -1) {
            this._listeners[event].splice(index, 1);
        }
    }

    emit(event, data) {
        if (!this._listeners || !this._listeners[event]) return;
        
        this._listeners[event].forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`Error in event listener for ${event}:`, error);
            }
        });
    }

    // Утилиты
    findNodeAtPosition(x, y) {
        if (!this.network) return null;
        
        const positions = this.network.getPositions();
        const scale = this.network.getScale();
        
        for (const [nodeId, position] of Object.entries(positions)) {
            const node = this.nodes.get(nodeId);
            if (!node) continue;
            
            const nodeX = position.x * scale;
            const nodeY = position.y * scale;
            const nodeSize = (node.size || 20) * scale;
            
            const distance = Math.sqrt(
                Math.pow(x - nodeX, 2) + Math.pow(y - nodeY, 2)
            );
            
            if (distance <= nodeSize) {
                return nodeId;
            }
        }
        
        return null;
    }

    getNodeAtPosition(x, y, tolerance = 10) {
        return this.findNodeAtPosition(x, y);
    }

    // Деструктор
    destroy() {
        if (this.network) {
            this.network.destroy();
            this.network = null;
        }
        
        this.nodes.clear();
        this.edges.clear();
        this.isInitialized = false;
        this.highlightedNodes.clear();
        this.highlightedEdges.clear();
        
        if (this._listeners) {
            Object.keys(this._listeners).forEach(event => {
                delete this._listeners[event];
            });
        }
        
        this.emit('destroy');
    }

    // Статистика
    getGraphStats() {
        const nodes = this.nodes.get();
        const edges = this.edges.get();
        
        const stats = {
            totalNodes: nodes.length,
            totalEdges: edges.length,
            visibleNodes: nodes.filter(n => !n.hidden).length,
            visibleEdges: edges.filter(e => !e.hidden).length,
            nodeTypes: {},
            edgeTypes: {}
        };
        
        nodes.forEach(node => {
            const type = node.group || 'unknown';
            stats.nodeTypes[type] = (stats.nodeTypes[type] || 0) + 1;
        });
        
        edges.forEach(edge => {
            const type = edge.label || 'unknown';
            stats.edgeTypes[type] = (stats.edgeTypes[type] || 0) + 1;
        });
        
        return stats;
    }

    // Настройки отображения
    setNodeLabelVisibility(visible) {
        if (!this.network) return;
        
        this.network.setOptions({
            nodes: {
                font: {
                    size: visible ? 12 : 0
                }
            }
        });
    }

    setEdgeLabelVisibility(visible) {
        if (!this.network) return;
        
        this.network.setOptions({
            edges: {
                font: {
                    size: visible ? 11 : 0
                }
            }
        });
    }

    setShadowEnabled(enabled) {
        if (!this.network) return;
        
        this.network.setOptions({
            nodes: {
                shadow: {
                    enabled: enabled
                }
            },
            edges: {
                shadow: {
                    enabled: enabled
                }
            }
        });
    }

    // Кластеризация
    clusterByType() {
        if (!this.network) return;
        
        const nodes = this.nodes.get();
        const clusters = {};
        
        nodes.forEach(node => {
            const type = node.group || 'other';
            if (!clusters[type]) {
                clusters[type] = [];
            }
            clusters[type].push(node.id);
        });
        
        Object.entries(clusters).forEach(([type, nodeIds]) => {
            if (nodeIds.length > 1) {
                this.network.clusterByHubsize({
                    clusterNodeProperties: {
                        id: `cluster_${type}`,
                        label: `${type} (${nodeIds.length})`,
                        shape: 'box',
                        color: this.getClusterColor(type),
                        font: { size: 14, color: '#FFFFFF' }
                    }
                }, nodeIds);
            }
        });
    }

    getClusterColor(type) {
        const colors = {
            'god': '#FFD700',
            'hero': '#4169E1',
            'mortal': '#A9A9A9',
            'nymph': '#20B2AA',
            'other': '#9370DB'
        };
        
        return colors[type] || '#9370DB';
    }

    expandCluster(clusterId) {
        if (!this.network) return;
        this.network.openCluster(clusterId);
    }

    expandAllClusters() {
        if (!this.network) return;
        this.network.openClusters();
    }

    // Поиск и фильтрация
    findNodesByLabel(searchTerm) {
        const nodes = this.nodes.get();
        const searchLower = searchTerm.toLowerCase();
        
        return nodes.filter(node => 
            node.label && node.label.toLowerCase().includes(searchLower)
        ).map(node => node.id);
    }

    findEdgesByLabel(searchTerm) {
        const edges = this.edges.get();
        const searchLower = searchTerm.toLowerCase();
        
        return edges.filter(edge => 
            edge.label && edge.label.toLowerCase().includes(searchLower)
        ).map(edge => edge.id);
    }

    // Массовые операции
    lockAllNodes(locked = true) {
        const nodes = this.nodes.get();
        const updates = nodes.map(node => ({
            id: node.id,
            fixed: locked
        }));
        
        this.nodes.update(updates);
    }

    unlockAllNodes() {
        this.lockAllNodes(false);
    }

    resetNodePositions() {
        if (!this.network) return;
        
        this.network.setOptions({
            physics: {
                enabled: true
            }
        });
        
        this.network.stabilize(100);
    }

    // Визуальные эффекты
    highlightCommunity(communityNodes) {
        this.clearHighlights();
        
        communityNodes.forEach(nodeId => {
            this.highlightedNodes.add(nodeId);
            this.nodes.update({
                id: nodeId,
                color: {
                    background: this.getCommunityColor(communityNodes.indexOf(nodeId)),
                    border: '#FFFFFF',
                    highlight: { 
                        background: this.getCommunityColor(communityNodes.indexOf(nodeId)), 
                        border: '#FFFFFF' 
                    },
                    hover: { 
                        background: this.getCommunityColor(communityNodes.indexOf(nodeId)), 
                        border: '#FFFFFF' 
                    }
                }
            });
        });
    }

    getCommunityColor(index) {
        const colors = [
            '#FF6B6B', '#4ECDC4', '#FFD166', '#06D6A0',
            '#118AB2', '#EF476F', '#073B4C', '#7209B7'
        ];
        
        return colors[index % colors.length];
    }

    // Отладка
    enableDebugMode(enabled = true) {
        if (!this.network) return;
        
        if (enabled) {
            this.network.setOptions({
                interaction: {
                    ...this.configs.interaction.interaction,
                    hover: true,
                    tooltipDelay: 100
                },
                nodes: {
                    ...this.configs.nodes,
                    borderWidth: 3,
                    borderColor: '#FF0000'
                }
            });
        } else {
            this.network.setOptions({
                interaction: this.configs.interaction.interaction,
                nodes: this.configs.nodes
            });
        }
    }

    logGraphInfo() {
        const stats = this.getGraphStats();
        const viewport = this.getViewPosition();
        
        console.log('=== Graph Information ===');
        console.log('Nodes:', stats.totalNodes);
        console.log('Edges:', stats.totalEdges);
        console.log('Visible nodes:', stats.visibleNodes);
        console.log('Visible edges:', stats.visibleEdges);
        console.log('Viewport scale:', viewport.scale.toFixed(2));
        console.log('Physics enabled:', this.physicsEnabled);
        console.log('Node types:', stats.nodeTypes);
        console.log('Edge types:', stats.edgeTypes);
        console.log('=========================');
    }
}