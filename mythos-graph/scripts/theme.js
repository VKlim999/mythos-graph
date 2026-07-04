// scripts/theme.js
class ThemeManager {
    constructor() {
        this.currentTheme = localStorage.getItem('mythosgraph-theme') || 'dark';
        this.customColors = this.loadCustomColors();
        this.presets = this.loadPresets();
        this._listeners = {};
        this.init();
    }

    init() {
        // Применяем сохранённую тему
        this.applyTheme(this.currentTheme);
        
        // Добавляем класс для анимации переключения тем
        document.body.classList.add('theme-transition');
    }

    loadCustomColors() {
        const saved = localStorage.getItem('mythosgraph-custom-theme');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error('Ошибка загрузки кастомной темы:', e);
            }
        }
        
        // Цвета по умолчанию для кастомной темы
        return {
            // Цвета узлов
            colorGod: '#FFB74D',
            colorHero: '#64B5F6',
            colorMortal: '#90A4AE',
            colorNymph: '#4DB6AC',
            
            // Цвета связей
            colorFamily: '#1E90FF',
            colorAlly: '#32CD32',
            colorEnemy: '#FF4500',
            colorLover: '#9370DB',
            colorRival: '#FF8C00',
            colorPossession: '#8B4513',
            colorCurse: '#8B008B',
            colorCreator: '#2F4F4F',
            
            // Фоновые цвета
            bgPrimary: '#0a1929',
            bgSecondary: '#132f4c',
            bgTertiary: '#173a5e',
            textLight: '#e0e0e0'
        };
    }

    loadPresets() {
        const saved = localStorage.getItem('mythosgraph-theme-presets');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error('Ошибка загрузки пресетов:', e);
            }
        }
        return [];
    }

    applyTheme(theme) {
        // Удаляем предыдущие классы тем
        document.body.classList.remove('dark-theme', 'light-theme', 'custom-theme');
        
        // Добавляем новый класс
        document.body.classList.add(`${theme}-theme`);
        
        // Сохраняем текущую тему
        this.currentTheme = theme;
        localStorage.setItem('mythosgraph-theme', theme);
        
        // Если кастомная тема - применяем пользовательские цвета
        if (theme === 'custom') {
            this.applyCustomColors(this.customColors);
        }
        
        // Вызываем событие смены темы
        this.emit('theme:changed', theme);
        
        console.log(`Тема изменена на: ${theme}`);
    }

    applyCustomColors(colors) {
        // Сохраняем цвета
        this.customColors = { ...this.customColors, ...colors };
        localStorage.setItem('mythosgraph-custom-theme', JSON.stringify(this.customColors));
        
        // Применяем CSS-переменные
        const root = document.documentElement;
        
        // Цвета узлов
        root.style.setProperty('--color-god', colors.colorGod);
        root.style.setProperty('--color-hero', colors.colorHero);
        root.style.setProperty('--color-mortal', colors.colorMortal);
        root.style.setProperty('--color-nymph', colors.colorNymph);
        
        // Цвета связей
        root.style.setProperty('--color-family', colors.colorFamily);
        root.style.setProperty('--color-ally', colors.colorAlly);
        root.style.setProperty('--color-enemy', colors.colorEnemy);
        root.style.setProperty('--color-lover', colors.colorLover);
        root.style.setProperty('--color-rival', colors.colorRival);
        root.style.setProperty('--color-possession', colors.colorPossession || '#8B4513');
        root.style.setProperty('--color-curse', colors.colorCurse || '#8B008B');
        root.style.setProperty('--color-creator', colors.colorCreator || '#2F4F4F');
        
        // Фоновые цвета
        root.style.setProperty('--bg-primary', colors.bgPrimary);
        root.style.setProperty('--bg-secondary', colors.bgSecondary);
        root.style.setProperty('--bg-tertiary', colors.bgTertiary);
        root.style.setProperty('--text-light', colors.textLight);
        
        // Автоматически рассчитываем text-muted на основе text-light
        const textColor = colors.textLight;
        root.style.setProperty('--text-muted', this.adjustColor(textColor, 0.7));
        
        this.emit('custom:colors:applied', colors);
    }

    adjustColor(hex, factor) {
        // Простая функция для осветления/затемнения цвета
        let r = parseInt(hex.slice(1,3), 16);
        let g = parseInt(hex.slice(3,5), 16);
        let b = parseInt(hex.slice(5,7), 16);
        
        r = Math.min(255, Math.floor(r * factor));
        g = Math.min(255, Math.floor(g * factor));
        b = Math.min(255, Math.floor(b * factor));
        
        return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
    }

    savePreset(name) {
        const preset = {
            id: Date.now(),
            name: name,
            colors: { ...this.customColors },
            createdAt: new Date().toISOString()
        };
        
        this.presets.push(preset);
        localStorage.setItem('mythosgraph-theme-presets', JSON.stringify(this.presets));
        
        this.emit('preset:saved', preset);
        return preset;
    }

    loadPreset(presetId) {
        const preset = this.presets.find(p => p.id === presetId);
        if (preset) {
            this.applyCustomColors(preset.colors);
            this.emit('preset:loaded', preset);
            return true;
        }
        return false;
    }

    deletePreset(presetId) {
        this.presets = this.presets.filter(p => p.id !== presetId);
        localStorage.setItem('mythosgraph-theme-presets', JSON.stringify(this.presets));
        this.emit('preset:deleted', presetId);
    }

    resetToDefault() {
        const defaultColors = {
            colorGod: '#FFB74D',
            colorHero: '#64B5F6',
            colorMortal: '#90A4AE',
            colorNymph: '#4DB6AC',
            colorFamily: '#1E90FF',
            colorAlly: '#32CD32',
            colorEnemy: '#FF4500',
            colorLover: '#9370DB',
            colorRival: '#FF8C00',
            colorPossession: '#8B4513',
            colorCurse: '#8B008B',
            colorCreator: '#2F4F4F',
            bgPrimary: '#0a1929',
            bgSecondary: '#132f4c',
            bgTertiary: '#173a5e',
            textLight: '#e0e0e0'
        };
        
        this.applyCustomColors(defaultColors);
        this.emit('theme:reset');
    }

    // Система событий
    on(event, callback) {
        if (!this._listeners[event]) this._listeners[event] = [];
        this._listeners[event].push(callback);
    }

    emit(event, data) {
        if (!this._listeners || !this._listeners[event]) return;
        this._listeners[event].forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`Error in theme event listener for ${event}:`, error);
            }
        });
    }

    // Геттеры
    getCurrentTheme() {
        return this.currentTheme;
    }

    getCustomColors() {
        return { ...this.customColors };
    }

    getPresets() {
        return [...this.presets];
    }
}