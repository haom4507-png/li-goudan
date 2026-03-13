/**
 * 生活龙虾 - 配置管理系统
 * 管理用户配置、API密钥、个性化设置
 */

const fs = require('fs');
const path = require('path');

const CONFIG_DIR = path.join(process.env.HOME || process.env.USERPROFILE, 
                              '.openclaw', 'workspace', 'life-lobster', 'config');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

// 默认配置
const DEFAULT_CONFIG = {
    version: '0.6.0',
    user: {
        name: '用户',
        timezone: 'Asia/Shanghai',
        language: 'zh-CN'
    },
    health: {
        waterGoal: 8,          // 每日喝水目标（杯）
        exerciseGoal: 30,      // 每日运动目标（分钟）
        sleepGoal: 8           // 每日睡眠目标（小时）
    },
    finance: {
        dailyBudget: 200,      // 每日预算（元）
        monthlyBudget: 6000    // 每月预算（元）
    },
    api: {
        weather: {
            enabled: false,
            provider: 'wttr',  // wttr, openweathermap
            apiKey: '',
            city: '杭州'
        },
        nutrition: {
            enabled: false,
            provider: 'usda',  // usda, fatsecret
            apiKey: ''
        },
        currency: {
            enabled: false,
            provider: 'exchangerate',
            apiKey: ''
        }
    },
    notifications: {
        waterReminder: true,
        waterReminderInterval: 60,  // 分钟
        exerciseReminder: true,
        sleepReminder: true,
        habitReminder: true
    },
    data: {
        autoBackup: true,
        backupInterval: 7,     // 天
        exportFormat: 'json'  // json, csv, markdown
    }
};

// 确保配置目录存在
function ensureConfigDir() {
    if (!fs.existsSync(CONFIG_DIR)) {
        fs.mkdirSync(CONFIG_DIR, { recursive: true });
    }
}

// 加载配置
function loadConfig() {
    ensureConfigDir();
    
    try {
        if (fs.existsSync(CONFIG_FILE)) {
            const config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
            // 合并默认配置（处理新版本新增的配置项）
            return deepMerge(DEFAULT_CONFIG, config);
        }
    } catch (err) {
        console.error('加载配置失败:', err.message);
    }
    
    // 返回默认配置
    saveConfig(DEFAULT_CONFIG);
    return DEFAULT_CONFIG;
}

// 保存配置
function saveConfig(config) {
    ensureConfigDir();
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

// 深度合并对象
function deepMerge(target, source) {
    const result = { ...target };
    
    for (const key in source) {
        if (source[key] instanceof Object && key in target) {
            result[key] = deepMerge(target[key], source[key]);
        } else {
            result[key] = source[key];
        }
    }
    
    return result;
}

// 获取配置项
function get(keyPath) {
    const config = loadConfig();
    const keys = keyPath.split('.');
    let value = config;
    
    for (const key of keys) {
        if (value && typeof value === 'object' && key in value) {
            value = value[key];
        } else {
            return undefined;
        }
    }
    
    return value;
}

// 设置配置项
function set(keyPath, value) {
    const config = loadConfig();
    const keys = keyPath.split('.');
    let current = config;
    
    for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        if (!(key in current)) {
            current[key] = {};
        }
        current = current[key];
    }
    
    current[keys[keys.length - 1]] = value;
    saveConfig(config);
    
    return true;
}

// 重置配置
function reset() {
    saveConfig(DEFAULT_CONFIG);
    return DEFAULT_CONFIG;
}

// 导出配置
function exportConfig(format = 'json') {
    const config = loadConfig();
    
    switch (format) {
        case 'json':
            return JSON.stringify(config, null, 2);
        case 'yaml':
            // 简单的 YAML 转换（实际项目中可以使用 js-yaml 库）
            return objectToYaml(config);
        default:
            return JSON.stringify(config, null, 2);
    }
}

// 简单的对象转 YAML
function objectToYaml(obj, indent = 0) {
    let yaml = '';
    const spaces = '  '.repeat(indent);
    
    for (const key in obj) {
        const value = obj[key];
        
        if (value instanceof Object && !Array.isArray(value)) {
            yaml += `${spaces}${key}:\n`;
            yaml += objectToYaml(value, indent + 1);
        } else {
            yaml += `${spaces}${key}: ${JSON.stringify(value)}\n`;
        }
    }
    
    return yaml;
}

// 验证配置
function validateConfig(config) {
    const errors = [];
    
    // 验证健康目标
    if (config.health.waterGoal < 1 || config.health.waterGoal > 20) {
        errors.push('健康目标：每日喝水目标应在 1-20 杯之间');
    }
    
    if (config.health.exerciseGoal < 0 || config.health.exerciseGoal > 300) {
        errors.push('健康目标：每日运动目标应在 0-300 分钟之间');
    }
    
    // 验证预算
    if (config.finance.dailyBudget < 0) {
        errors.push('财务设置：每日预算不能为负数');
    }
    
    // 验证 API 设置
    if (config.api.weather.enabled && !config.api.weather.apiKey) {
        errors.push('天气 API：已启用但未设置 API 密钥');
    }
    
    return {
        valid: errors.length === 0,
        errors
    };
}

// 显示当前配置
function showConfig() {
    const config = loadConfig();
    
    let message = '⚙️ 当前配置\n';
    message += '==================\n\n';
    
    message += `👤 用户设置：\n`;
    message += `  名称：${config.user.name}\n`;
    message += `  时区：${config.user.timezone}\n`;
    message += `  语言：${config.user.language}\n\n`;
    
    message += `💧 健康目标：\n`;
    message += `  喝水：${config.health.waterGoal} 杯/天\n`;
    message += `  运动：${config.health.exerciseGoal} 分钟/天\n`;
    message += `  睡眠：${config.health.sleepGoal} 小时/天\n\n`;
    
    message += `💰 财务设置：\n`;
    message += `  每日预算：${config.finance.dailyBudget} 元\n`;
    message += `  每月预算：${config.finance.monthlyBudget} 元\n\n`;
    
    message += `🔔 提醒设置：\n`;
    message += `  喝水提醒：${config.notifications.waterReminder ? '开启' : '关闭'}\n`;
    message += `  运动提醒：${config.notifications.exerciseReminder ? '开启' : '关闭'}\n`;
    message += `  睡眠提醒：${config.notifications.sleepReminder ? '开启' : '关闭'}\n\n`;
    
    message += `📦 数据设置：\n`;
    message += `  自动备份：${config.data.autoBackup ? '开启' : '关闭'}\n`;
    message += `  备份间隔：${config.data.backupInterval} 天\n`;
    
    return message;
}

module.exports = {
    loadConfig,
    saveConfig,
    get,
    set,
    reset,
    exportConfig,
    validateConfig,
    showConfig,
    CONFIG_FILE,
    DEFAULT_CONFIG
};