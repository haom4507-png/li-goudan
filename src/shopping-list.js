/**
 * 生活龙虾 - 购物清单管理模块
 * 家庭购物清单、自动分类、共享功能
 */

const fs = require('fs');
const path = require('path');

// 购物清单数据路径
const SHOPPING_DATA_PATH = path.join(process.env.HOME || process.env.USERPROFILE, 
                                      '.openclaw', 'workspace', 'shopping');

// 确保数据目录存在
function ensureDataDir() {
    if (!fs.existsSync(SHOPPING_DATA_PATH)) {
        fs.mkdirSync(SHOPPING_DATA_PATH, { recursive: true });
    }
}

// 购物清单管理
const ShoppingList = {
    dataFile: path.join(SHOPPING_DATA_PATH, 'lists.json'),
    
    // 初始化数据
    initData() {
        ensureDataDir();
        if (!fs.existsSync(this.dataFile)) {
            const initialData = {
                lists: {
                    'default': {
                        name: '日常购物',
                        items: [],
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    }
                },
                categories: [
                    '食品', '日用品', '蔬菜水果', '肉类', '饮料', 
                    '清洁用品', '个人护理', '婴儿用品', '宠物用品', '其他'
                ]
            };
            fs.writeFileSync(this.dataFile, JSON.stringify(initialData, null, 2));
        }
    },
    
    // 加载数据
    loadData() {
        this.initData();
        try {
            return JSON.parse(fs.readFileSync(this.dataFile, 'utf8'));
        } catch (err) {
            console.error('加载购物清单失败:', err);
            return { lists: {}, categories: [] };
        }
    },
    
    // 保存数据
    saveData(data) {
        ensureDataDir();
        fs.writeFileSync(this.dataFile, JSON.stringify(data, null, 2));
    },
    
    // 添加商品
    addItem(listName, item, quantity = 1, category = '其他', notes = '') {
        const data = this.loadData();
        
        if (!data.lists[listName]) {
            data.lists[listName] = {
                name: listName,
                items: [],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
        }
        
        const newItem = {
            id: Date.now(),
            name: item,
            quantity: quantity,
            category: category,
            notes: notes,
            addedAt: new Date().toISOString(),
            completed: false
        };
        
        data.lists[listName].items.push(newItem);
        data.lists[listName].updatedAt = new Date().toISOString();
        
        this.saveData(data);
        
        return {
            success: true,
            item: newItem,
            message: `✅ 已添加：${item} (${quantity})`
        };
    },
    
    // 标记商品已购买
    markCompleted(listName, itemId) {
        const data = this.loadData();
        
        if (!data.lists[listName]) {
            return { success: false, message: '清单不存在' };
        }
        
        const item = data.lists[listName].items.find(i => i.id === itemId);
        if (!item) {
            return { success: false, message: '商品不存在' };
        }
        
        item.completed = true;
        item.completedAt = new Date().toISOString();
        data.lists[listName].updatedAt = new Date().toISOString();
        
        this.saveData(data);
        
        return {
            success: true,
            message: `✅ 已购买：${item.name}`
        };
    },
    
    // 删除商品
    removeItem(listName, itemId) {
        const data = this.loadData();
        
        if (!data.lists[listName]) {
            return { success: false, message: '清单不存在' };
        }
        
        const index = data.lists[listName].items.findIndex(i => i.id === itemId);
        if (index === -1) {
            return { success: false, message: '商品不存在' };
        }
        
        const removed = data.lists[listName].items.splice(index, 1)[0];
        data.lists[listName].updatedAt = new Date().toISOString();
        
        this.saveData(data);
        
        return {
            success: true,
            message: `🗑️ 已删除：${removed.name}`
        };
    },
    
    // 获取清单
    getList(listName = 'default') {
        const data = this.loadData();
        
        if (!data.lists[listName]) {
            return { success: false, message: '清单不存在' };
        }
        
        const list = data.lists[listName];
        const pending = list.items.filter(i => !i.completed);
        const completed = list.items.filter(i => i.completed);
        
        return {
            success: true,
            list: {
                name: list.name,
                pending: pending,
                completed: completed,
                totalItems: list.items.length,
                pendingCount: pending.length,
                updatedAt: list.updatedAt
            }
        };
    },
    
    // 获取所有清单
    getAllLists() {
        const data = this.loadData();
        const lists = [];
        
        for (const [key, list] of Object.entries(data.lists)) {
            const pendingCount = list.items.filter(i => !i.completed).length;
            lists.push({
                name: key,
                displayName: list.name,
                totalItems: list.items.length,
                pendingCount: pendingCount,
                updatedAt: list.updatedAt
            });
        }
        
        return {
            success: true,
            lists: lists
        };
    },
    
    // 按分类获取商品
    getItemsByCategory(listName = 'default') {
        const data = this.loadData();
        
        if (!data.lists[listName]) {
            return { success: false, message: '清单不存在' };
        }
        
        const items = data.lists[listName].items.filter(i => !i.completed);
        const byCategory = {};
        
        items.forEach(item => {
            if (!byCategory[item.category]) {
                byCategory[item.category] = [];
            }
            byCategory[item.category].push(item);
        });
        
        return {
            success: true,
            categories: byCategory
        };
    },
    
    // 清空已完成商品
    clearCompleted(listName) {
        const data = this.loadData();
        
        if (!data.lists[listName]) {
            return { success: false, message: '清单不存在' };
        }
        
        const before = data.lists[listName].items.length;
        data.lists[listName].items = data.lists[listName].items.filter(i => !i.completed);
        const after = data.lists[listName].items.length;
        
        data.lists[listName].updatedAt = new Date().toISOString();
        this.saveData(data);
        
        return {
            success: true,
            message: `🗑️ 已清空 ${before - after} 个已购商品`
        };
    },
    
    // 智能分类建议
    suggestCategory(itemName) {
        const rules = {
            '食品': ['米', '面', '油', '盐', '酱', '醋', '糖', '零食', '饼干'],
            '蔬菜水果': ['蔬菜', '水果', '白菜', '萝卜', '苹果', '香蕉', '西红柿'],
            '肉类': ['猪肉', '牛肉', '鸡肉', '鱼', '虾', '肉'],
            '饮料': ['水', '可乐', '果汁', '牛奶', '酸奶', '饮料', '茶'],
            '清洁用品': ['洗衣', '洗洁', '拖把', '扫把', '垃圾袋', '纸巾'],
            '个人护理': ['洗发', '沐浴', '牙膏', '牙刷', '洗面', '护肤'],
            '日用品': ['纸', '电池', '灯泡', '插座']
        };
        
        for (const [category, keywords] of Object.entries(rules)) {
            for (const keyword of keywords) {
                if (itemName.includes(keyword)) {
                    return category;
                }
            }
        }
        
        return '其他';
    },
    
    // 生成购物建议（基于历史）
    generateSuggestions() {
        const data = this.loadData();
        const suggestions = [];
        
        // 常购商品建议
        const commonItems = [
            { name: '米', category: '食品', reason: '常购商品' },
            { name: '鸡蛋', category: '食品', reason: '常购商品' },
            { name: '蔬菜', category: '蔬菜水果', reason: '每日必需' },
            { name: '牛奶', category: '饮料', reason: '常购商品' }
        ];
        
        return {
            success: true,
            suggestions: commonItems
        };
    }
};

// 导出模块
module.exports = {
    ShoppingList
};