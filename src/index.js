/**
 * 生活龙虾 - 主入口文件
 * 统一管理所有功能模块
 */

const path = require('path');
const fs = require('fs');

// 导入所有核心模块
const WaterReminder = require('./health-reminder').WaterReminder;
const ExerciseReminder = require('./health-reminder').ExerciseReminder;
const EyeCareReminder = require('./health-reminder').EyeCareReminder;
const ShoppingList = require('./shopping-list').ShoppingList;
const FamilyManager = require('./family-memo').FamilyManager;
const HouseworkManager = require('./family-memo').HouseworkManager;
const FamilyMemo = require('./family-memo').FamilyMemo;
const WeatherCare = require('./weather-care').WeatherCare;
const stories = require('./demo-stories');

/**
 * 生活龙虾 - 核心类
 * 统一管理所有家庭助手功能
 */
class LifeLobster {
    constructor() {
        this.version = '0.1.0';
        this.name = '生活龙虾';
        this.emoji = '🦞';
        
        // 初始化所有模块
        this.health = {
            water: WaterReminder,
            exercise: ExerciseReminder,
            eyeCare: EyeCareReminder
        };
        
        this.shopping = ShoppingList;
        this.family = {
            members: FamilyManager,
            housework: HouseworkManager,
            memo: FamilyMemo
        };
        this.weather = WeatherCare;
        this.stories = stories;
    }
    
    /**
     * 欢迎消息
     */
    welcome() {
        return `${this.emoji} 欢迎使用${this.name}！

我是你的家庭智能管家，可以帮助你：
📅 日程管理 - 添加提醒、查询安排
💧 健康管家 - 喝水、运动、用眼提醒
🛒 购物清单 - 智能分类、家庭共享
👨‍👩‍👧‍👦 家庭管理 - 家务分配、家庭备忘
🌤️ 天气关怀 - 穿衣建议、运动推荐
🎙️ 陪伴时光 - 睡前故事、家庭回忆

试试说：
- "今天喝水了吗？"
- "添加购物清单：牛奶2盒"
- "今天天气怎么样？"
- "讲个睡前故事"
        `;
    }
    
    /**
     * 获取今日概览
     */
    getTodayOverview() {
        const water = this.health.water.getTodayProgress();
        const exercise = this.health.exercise.getTodayProgress();
        const memos = this.family.memo.getPendingMemos();
        const tasks = this.family.housework.getTodayTasks();
        
        let overview = `${this.emoji} 今日概览\n`;
        overview += `${'='.repeat(30)}\n\n`;
        
        overview += `💧 喝水：${water.progress} (${water.percentage}%)\n`;
        overview += `🏃 运动：${exercise.progress} (${exercise.percentage}%)\n`;
        overview += `📝 待办：${memos.memos.length} 项\n`;
        overview += `🧹 家务：${tasks.tasks.length} 项\n`;
        
        if (water.percentage < 50) {
            overview += `\n💡 建议：今天喝水还不足，记得多喝水哦！`;
        }
        
        if (exercise.percentage < 50) {
            overview += `\n💡 建议：今天运动还不够，出去走走吧！`;
        }
        
        return overview;
    }
    
    /**
     * 处理自然语言指令
     * @param {string} command - 用户指令
     * @returns {object} - 处理结果
     */
    processCommand(command) {
        const cmd = command.toLowerCase();
        
        // 喝水相关
        if (cmd.includes('喝水') || cmd.includes('喝了一杯')) {
            const result = this.health.water.drinkGlass();
            return {
                success: true,
                message: `✅ 已记录！今日进度：${result.progress} (${result.percentage}%)`,
                data: result
            };
        }
        
        // 运动相关
        if (cmd.includes('运动') || cmd.includes('跑步') || cmd.includes('健身')) {
            const minutes = parseInt(cmd.match(/\d+/)?.[0] || 30);
            const result = this.health.exercise.logExercise(minutes, 'general');
            return {
                success: true,
                message: `✅ 已记录！今日运动：${result.progress} (${result.percentage}%)`,
                data: result
            };
        }
        
        // 购物清单
        if (cmd.includes('购物') || cmd.includes('买东西')) {
            const items = cmd.match(/添加|买|购物清单/) ? 
                         this.parseShoppingItems(command) : [];
            
            if (items.length > 0) {
                const results = items.map(item => 
                    this.shopping.addItem('default', item.name, item.quantity, 
                                         this.shopping.suggestCategory(item.name))
                );
                return {
                    success: true,
                    message: `✅ 已添加 ${items.length} 项商品到购物清单`,
                    data: results
                };
            } else {
                const list = this.shopping.getList('default');
                return {
                    success: true,
                    message: `📋 购物清单（${list.list.pendingCount} 项）`,
                    data: list
                };
            }
        }
        
        // 天气查询
        if (cmd.includes('天气')) {
            // 模拟天气数据（实际应调用天气API）
            const weatherData = {
                weather: '多云',
                temperature: 22,
                humidity: 60,
                windSpeed: 3
            };
            
            const care = this.weather.getDailyCare(weatherData);
            return {
                success: true,
                message: this.weather.generateWeatherAlert(weatherData),
                data: care
            };
        }
        
        // 故事
        if (cmd.includes('故事') || cmd.includes('讲故事')) {
            const story = this.stories.getRandomStory('classic');
            return {
                success: true,
                message: `📖 ${story.name}\n\n${story.content.substring(0, 200)}...`,
                data: story
            };
        }
        
        // 家务
        if (cmd.includes('家务') || cmd.includes('家务分配')) {
            const tasks = this.family.housework.getTodayTasks();
            const suggested = this.family.housework.getSuggestedAssignment();
            
            let message = `🧹 今日家务（${tasks.tasks.length} 项）\n`;
            tasks.tasks.forEach((task, i) => {
                const status = task.assignedTo ? `→ ${task.assignedTo}` : '（未分配）';
                message += `${i + 1}. ${task.name} ${status}\n`;
            });
            message += `\n💡 ${suggested.reason}`;
            
            return {
                success: true,
                message: message,
                data: { tasks, suggested }
            };
        }
        
        // 概览
        if (cmd.includes('概览') || cmd.includes('今天') || cmd.includes('状态')) {
            return {
                success: true,
                message: this.getTodayOverview(),
                data: null
            };
        }
        
        // 默认：显示帮助
        return {
            success: false,
            message: this.welcome(),
            data: null
        };
    }
    
    /**
     * 解析购物清单项
     * @private
     */
    parseShoppingItems(text) {
        // 简单解析：提取商品名称和数量
        const items = [];
        const patterns = [
            /添加[:：]\s*([^\d]+)(\d+)?/g,
            /买[:：]\s*([^\d]+)(\d+)?/g,
            /购物清单[:：]\s*([^\d]+)(\d+)?/g
        ];
        
        patterns.forEach(pattern => {
            let match;
            while ((match = pattern.exec(text)) !== null) {
                items.push({
                    name: match[1].trim(),
                    quantity: parseInt(match[2] || 1)
                });
            }
        });
        
        return items;
    }
    
    /**
     * 获取系统统计
     */
    getStats() {
        const water = this.health.water.getTodayProgress();
        const exercise = this.health.exercise.getTodayProgress();
        const members = this.family.members.getAllMembers();
        const houseworkStats = this.family.housework.getStats();
        
        return {
            health: {
                water: water,
                exercise: exercise
            },
            family: {
                members: members.members.length,
                housework: houseworkStats.stats
            }
        };
    }
}

// 导出
module.exports = {
    LifeLobster,
    // 也导出所有子模块
    WaterReminder,
    ExerciseReminder,
    EyeCareReminder,
    ShoppingList,
    FamilyManager,
    HouseworkManager,
    FamilyMemo,
    WeatherCare,
    stories
};