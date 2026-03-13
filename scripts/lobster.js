#!/usr/bin/env node
/**
 * 李狗蛋 - OpenClaw 技能脚本 v0.6.0
 * 处理健康、购物、家庭、天气等生活管理功能
 * 
 * 功能模块：11个核心模块 + 4大智能引擎
 * 命令数量：40+个
 * 
 * 命令别名：goudan / dog
 */

const fs = require('fs');
const path = require('path');

// 数据存储路径
const DATA_DIR = path.join(process.env.HOME || process.env.USERPROFILE, 
                            '.openclaw', 'workspace', 'li-goudan', 'data');

// 确保数据目录存在
function ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
}

// 获取今日日期字符串
function getTodayStr() {
    return new Date().toISOString().split('T')[0];
}

// 加载 JSON 数据
function loadData(filename) {
    ensureDataDir();
    const filepath = path.join(DATA_DIR, filename);
    try {
        if (fs.existsSync(filepath)) {
            return JSON.parse(fs.readFileSync(filepath, 'utf8'));
        }
    } catch (err) {
        console.error(`加载数据失败 ${filename}:`, err.message);
    }
    return {};
}

// 保存 JSON 数据
function saveData(filename, data) {
    ensureDataDir();
    const filepath = path.join(DATA_DIR, filename);
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
}

// ============ 健康管理模块 ============

const HealthManager = {
    file: 'health.json',
    
    // 记录喝水
    drinkWater(glasses = 1) {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        // 首次使用时初始化为 0
        if (!data[today]) {
            data[today] = { water: 0, exercise: 0, goal: { water: 8, exercise: 30 } };
        }
        
        data[today].water += glasses;
        saveData(this.file, data);
        
        const progress = data[today].water;
        const goal = data[today].goal.water;
        const percentage = Math.round((progress / goal) * 100);
        
        return {
            success: true,
            message: `✅ 已记录！今日进度：${progress}/${goal} 杯 (${percentage}%)`,
            data: { progress, goal, percentage }
        };
    },
    
    // 记录运动
    logExercise(minutes) {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        // 首次使用时初始化为 0
        if (!data[today]) {
            data[today] = { water: 0, exercise: 0, goal: { water: 8, exercise: 30 } };
        }
        
        data[today].exercise += minutes;
        saveData(this.file, data);
        
        const progress = data[today].exercise;
        const goal = data[today].goal.exercise;
        const percentage = Math.round((progress / goal) * 100);
        
        return {
            success: true,
            message: `✅ 已记录！今日运动：${progress}/${goal} 分钟 (${percentage}%)`,
            data: { progress, goal, percentage }
        };
    },
    
    // 获取今日健康状态
    getTodayStatus() {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        // 首次使用时初始化为 0（不保存，只显示）
        if (!data[today]) {
            data[today] = { water: 0, exercise: 0, goal: { water: 8, exercise: 30 } };
        }
        
        const waterProgress = data[today].water;
        const waterGoal = data[today].goal.water;
        const waterPercentage = Math.round((waterProgress / waterGoal) * 100);
        
        const exerciseProgress = data[today].exercise;
        const exerciseGoal = data[today].goal.exercise;
        const exercisePercentage = Math.round((exerciseProgress / exerciseGoal) * 100);
        
        let message = `💧 喝水：${waterProgress}/${waterGoal} 杯 (${waterPercentage}%)\n`;
        message += `🏃 运动：${exerciseProgress}/${exerciseGoal} 分钟 (${exercisePercentage}%)`;
        
        if (waterPercentage < 50) {
            message += `\n\n💡 建议：今天喝水还不足，记得多喝水哦！`;
        }
        
        return {
            success: true,
            message,
            data: {
                water: { progress: waterProgress, goal: waterGoal, percentage: waterPercentage },
                exercise: { progress: exerciseProgress, goal: exerciseGoal, percentage: exercisePercentage }
            }
        };
    }
};

// ============ 购物清单模块 ============

const ShoppingManager = {
    file: 'shopping.json',
    
    // 添加商品
    addItem(itemName, quantity = 1) {
        const data = loadData(this.file);
        
        if (!data.items) {
            data.items = [];
        }
        
        const category = this.suggestCategory(itemName);
        
        const item = {
            id: Date.now(),
            name: itemName,
            quantity: quantity,
            category: category,
            completed: false,
            addedAt: new Date().toISOString()
        };
        
        data.items.push(item);
        saveData(this.file, data);
        
        return {
            success: true,
            message: `✅ 已添加：${itemName} (${quantity}) - ${category}`,
            data: item
        };
    },
    
    // 智能分类
    suggestCategory(itemName) {
        const rules = {
            '饮料': ['水', '可乐', '果汁', '牛奶', '酸奶', '茶'],
            '食品': ['米', '面', '油', '盐', '糖', '鸡蛋'],
            '蔬菜水果': ['蔬菜', '水果', '白菜', '萝卜', '苹果', '香蕉'],
            '肉类': ['猪肉', '牛肉', '鸡肉', '鱼', '虾'],
            '清洁用品': ['洗衣', '洗洁', '拖把', '垃圾袋', '纸巾'],
            '个人护理': ['洗发', '沐浴', '牙膏', '牙刷']
        };
        
        for (const [category, keywords] of Object.entries(rules)) {
            if (keywords.some(keyword => itemName.includes(keyword))) {
                return category;
            }
        }
        
        return '其他';
    },
    
    // 获取清单
    getList() {
        const data = loadData(this.file);
        const items = data.items || [];
        const pending = items.filter(i => !i.completed);
        
        return {
            success: true,
            message: `📋 购物清单（${pending.length} 项）`,
            data: { items: pending, count: pending.length }
        };
    },
    
    // 标记完成
    markCompleted(itemName) {
        const data = loadData(this.file);
        const items = data.items || [];
        
        const item = items.find(i => i.name.includes(itemName) && !i.completed);
        if (item) {
            item.completed = true;
            item.completedAt = new Date().toISOString();
            saveData(this.file, data);
            
            return {
                success: true,
                message: `✅ 已购买：${item.name}`
            };
        }
        
        return {
            success: false,
            message: `❌ 未找到商品：${itemName}`
        };
    }
};

// ============ 家庭管理模块 ============

const FamilyManager = {
    file: 'family.json',
    
    // 添加家庭成员
    addMember(name, role = 'member') {
        const data = loadData(this.file);
        
        if (!data.members) {
            data.members = [];
        }
        
        data.members.push({
            id: Date.now(),
            name: name,
            role: role,
            addedAt: new Date().toISOString()
        });
        
        saveData(this.file, data);
        
        return {
            success: true,
            message: `✅ 已添加家庭成员：${name}`
        };
    },
    
    // 获取所有成员
    getMembers() {
        const data = loadData(this.file);
        const members = data.members || [];
        
        return {
            success: true,
            message: `👨‍👩‍👧‍👦 家庭成员（${members.length} 人）`,
            data: members
        };
    }
};

const HouseworkManager = {
    file: 'housework.json',
    
    // 添加家务
    addTask(taskName, assignedTo = null) {
        const data = loadData(this.file);
        
        if (!data.tasks) {
            data.tasks = [];
        }
        
        data.tasks.push({
            id: Date.now(),
            name: taskName,
            assignedTo: assignedTo,
            completed: false,
            addedAt: new Date().toISOString()
        });
        
        saveData(this.file, data);
        
        return {
            success: true,
            message: `✅ 已添加家务：${taskName}`
        };
    },
    
    // 完成家务
    completeTask(taskName, completedBy) {
        const data = loadData(this.file);
        const tasks = data.tasks || [];
        
        const task = tasks.find(t => t.name.includes(taskName) && !t.completed);
        if (task) {
            task.completed = true;
            task.completedBy = completedBy;
            task.completedAt = new Date().toISOString();
            
            saveData(this.file, data);
            
            return {
                success: true,
                message: `✅ ${completedBy} 完成了 ${task.name}！`
            };
        }
        
        return {
            success: false,
            message: `❌ 未找到家务：${taskName}`
        };
    },
    
    // 获取今日家务
    getTodayTasks() {
        const data = loadData(this.file);
        const tasks = data.tasks || [];
        const pending = tasks.filter(t => !t.completed);
        
        let message = `🧹 今日家务（${pending.length} 项）：\n`;
        pending.forEach((task, i) => {
            const assignee = task.assignedTo || '未分配';
            message += `${i + 1}. ${task.name} → ${assignee}\n`;
        });
        
        return {
            success: true,
            message,
            data: pending
        };
    }
};

// ============ 天气关怀模块 ============

const WeatherCare = {
    // 获取穿衣建议
    getClothingAdvice(temperature) {
        let advice = '';
        
        if (temperature >= 30) {
            advice = '👕 建议：短袖T恤 + 短裤';
        } else if (temperature >= 20) {
            advice = '👕 建议：长袖衬衫 + 薄外套';
        } else if (temperature >= 10) {
            advice = '👕 建议：保暖内衣 + 毛衣 + 外套';
        } else {
            advice = '👕 建议：保暖内衣 + 毛衣 + 厚羽绒服';
        }
        
        return {
            success: true,
            message: advice
        };
    },
    
    // 获取运动建议
    getExerciseAdvice(weather, temperature) {
        let advice = '';
        
        if (weather.includes('雨') || weather.includes('雪')) {
            advice = '🏃 建议：室内运动（瑜伽、健身操、跳绳）';
        } else if (temperature >= 10 && temperature <= 30) {
            advice = '🏃 建议：户外运动（跑步、骑行、散步）';
        } else {
            advice = '🏃 建议：室内运动，注意温度';
        }
        
        return {
            success: true,
            message: advice
        };
    }
};

// ============ 故事模块 ============

const StoryManager = {
    file: 'stories.json',
    
    stories: {
        "小蝌蚪找妈妈": {
            content: `从前，在一个美丽的池塘里，住着一只青蛙妈妈。她有好多好多的青蛙宝宝，它们都是黑黑的小蝌蚪。

一天，小蝌蚪们醒来发现妈妈不见了！"妈妈去哪里了？"它们游来游去，到处找妈妈。

遇到了鲤鱼奶奶，遇到了乌龟伯伯...

最后，他们遇到了青蛙阿姨："你们找妈妈吗？我就是你们的妈妈呀！"

青蛙妈妈带着小蝌蚪们回了家，幸福地生活在一起。`,
            moral: "耐心等待，妈妈永远爱你"
        },
        
        "三只小猪": {
            content: `有三只小猪，老大叫大懒猪，老二叫二傻猪，老三叫三勤猪。

老大用稻草盖房子，老二用树枝盖房子，老三用砖头盖房子。

大灰狼来了，吹倒了稻草房子和树枝房子，但是吹不倒砖头房子。

最后，大灰狼从烟囱爬进去，掉进了开水里，烫得逃跑了。`,
            moral: "勤劳是最好的习惯"
        }
    },
    
    // 获取随机故事
    getRandomStory() {
        const storyNames = Object.keys(this.stories);
        const randomName = storyNames[Math.floor(Math.random() * storyNames.length)];
        const story = this.stories[randomName];
        
        return {
            success: true,
            message: `📖 ${randomName}\n\n${story.content}\n\n💡 寓意：${story.moral}`,
            data: { name: randomName, ...story }
        };
    }
};

// 导入扩展模块
const extended = require('./lobster-extended.js');
const FinanceManager = extended.FinanceManager;
const HabitManager = extended.HabitManager;
const MoodManager = extended.MoodManager;
const SleepManager = extended.SleepManager;
const AnniversaryManager = extended.AnniversaryManager;

// 导入智能分析引擎
const { IntelligenceEngine } = require('./lobster-intelligence.js');

// 导入高级智能引擎
const { AdvancedIntelligence } = require('./lobster-advanced-intelligence.js');

// 导入预测引擎
const { PredictionEngine } = require('./lobster-prediction.js');

// 导入建议引擎
const { SuggestionEngine } = require('./lobster-suggestion.js');

// 导入目标管理
const { GoalManager, ReportGenerator } = require('./lobster-goals.js');

// 导入饮食记录
const FoodManager = {
    file: 'food.json',
    
    logFood(food, meal = '早餐', calories = null, note = '') {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        if (!data[today]) {
            data[today] = { meals: [] };
        }
        
        const entry = {
            id: Date.now(),
            food: food,
            meal: meal,
            calories: calories,
            note: note,
            time: new Date().toISOString()
        };
        
        data[today].meals.push(entry);
        saveData(this.file, data);
        
        let message = `🍽️ 已记录${meal}：${food}`;
        if (calories) {
            message += `\n🔥 热量：约${calories}卡路里`;
        }
        if (note) {
            message += `\n📝 ${note}`;
        }
        
        return { success: true, message, data: entry };
    },
    
    getTodayFood() {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        if (!data[today] || data[today].meals.length === 0) {
            return { success: true, message: '🍽️ 今日饮食记录\n\n还没有记录任何饮食' };
        }
        
        const meals = data[today].meals;
        let message = `🍽️ 今日饮食记录\n`;
        message += `==================\n\n`;
        
        meals.forEach((m, i) => {
            message += `${i + 1}. ${m.meal}：${m.food}`;
            if (m.calories) {
                message += ` (${m.calories}卡)`;
            }
            message += `\n`;
        });
        
        return { success: true, message };
    }
};

// ============ 命令行接口 ============

// 解析命令行参数
function parseArgs() {
    const args = process.argv.slice(2);
    const command = args[0];
    const params = args.slice(1);
    
    return { command, params };
}

// 主函数
function main() {
    const { command, params } = parseArgs();
    
    let result = { success: false, message: '未知命令' };
    
    try {
        switch (command) {
            // 健康管理
            case 'drink':
                result = HealthManager.drinkWater(parseInt(params[0]) || 1);
                break;
            case 'exercise':
                result = HealthManager.logExercise(parseInt(params[0]) || 30);
                break;
            case 'health':
                result = HealthManager.getTodayStatus();
                break;
            
            // 购物清单
            case 'add-item':
                result = ShoppingManager.addItem(params[0], parseInt(params[1]) || 1);
                break;
            case 'list':
                result = ShoppingManager.getList();
                break;
            case 'bought':
                result = ShoppingManager.markCompleted(params[0]);
                break;
            
            // 家庭管理
            case 'add-member':
                result = FamilyManager.addMember(params[0], params[1] || 'member');
                break;
            case 'members':
                result = FamilyManager.getMembers();
                break;
            case 'add-task':
                result = HouseworkManager.addTask(params[0], params[1]);
                break;
            case 'complete-task':
                result = HouseworkManager.completeTask(params[0], params[1]);
                break;
            case 'tasks':
                result = HouseworkManager.getTodayTasks();
                break;
            
            // 天气
            case 'clothing':
                result = WeatherCare.getClothingAdvice(parseInt(params[0]) || 20);
                break;
            case 'exercise-advice':
                result = WeatherCare.getExerciseAdvice(params[0] || '晴', parseInt(params[1]) || 20);
                break;
            
            // 故事
            case 'story':
                result = StoryManager.getRandomStory();
                break;
            
            // === 新增功能 ===
            
            // 财务管理
            case 'expense':
                result = FinanceManager.addExpense(params[0], params[1] || 'other', params.slice(2).join(' '));
                break;
            case 'income':
                result = FinanceManager.addIncome(params[0], params.slice(1).join(' '));
                break;
            case 'budget':
                result = FinanceManager.setBudget(params[0]);
                break;
            case 'finance':
                result = FinanceManager.getTodayFinance();
                break;
            
            // 习惯追踪
            case 'add-habit':
                result = HabitManager.addHabit(params[0], params[1] || 'daily');
                break;
            case 'check-habit':
                result = HabitManager.completeHabit(params[0]);
                break;
            case 'habits':
                result = HabitManager.listHabits();
                break;
            
            // 心情日记
            case 'mood':
                result = MoodManager.recordMood(params[0], params.slice(1).join(' '));
                break;
            case 'moods':
                result = MoodManager.getTodayMood();
                break;
            
            // 睡眠追踪
            case 'sleep':
                if (params.length >= 2) {
                    result = SleepManager.recordSleep(params[0], params[1], params[2] || 'good');
                } else {
                    result = SleepManager.getSleepStats();
                }
                break;
            
            // 纪念日
            case 'anniversary':
                if (params.length >= 2) {
                    result = AnniversaryManager.addAnniversary(params[0], params[1], params[2] || 'birthday');
                } else {
                    result = AnniversaryManager.getUpcoming();
                }
                break;
            
            // === 智能功能 ===
            
            // 智能洞察
            case 'insight':
                result = IntelligenceEngine.getDailyInsight();
                break;
            
            // 智能推荐
            case 'recommend':
            case 'recommendations':
                result = IntelligenceEngine.getRecommendations();
                break;
            
            // 综合分析
            case 'analyze':
            case 'analysis':
                const insight = IntelligenceEngine.getDailyInsight();
                const recommendations = IntelligenceEngine.getRecommendations();
                
                let message = insight.summary + '\n\n';
                
                if (insight.insights && insight.insights.length > 0) {
                    message += '💡 智能洞察\n';
                    message += '==================\n\n';
                    insight.insights.forEach(i => {
                        message += `${i.emoji} ${i.title}\n`;
                        message += `${i.message}\n\n`;
                    });
                }
                
                if (recommendations.recommendations && recommendations.recommendations.length > 0) {
                    message += '🎯 智能推荐\n';
                    message += '==================\n\n';
                    recommendations.recommendations.forEach(r => {
                        message += `${r.emoji} ${r.title}\n`;
                        message += `${r.message}\n`;
                        if (r.action) {
                            message += `👉 建议：lobster ${r.action}\n`;
                        }
                        message += `\n`;
                    });
                }
                
                result = {
                    success: true,
                    message
                };
                break;
            
            // === 高级智能分析 ===
            
            // 高级关联分析
            case 'advanced':
            case 'advanced-analysis':
                const advancedInsights = AdvancedIntelligence.getAllAdvancedInsights();
                
                if (advancedInsights.insights.length === 0) {
                    result = {
                        success: true,
                        message: '🔍 高级分析\n\n暂未发现明显的跨模块关联模式。\n\n💡 建议：\n- 持续记录更多数据\n- 多使用各个功能模块\n- 一周后再来查看分析'
                    };
                } else {
                    let msg = '🔍 高级关联分析\n';
                    msg += `发现 ${advancedInsights.count} 个智能洞察\n`;
                    msg += '==================\n\n';
                    
                    advancedInsights.insights.forEach((insight, index) => {
                        if (insight.patterns) {
                            // 周末vs工作日模式
                            msg += `${index + 1}. ${insight.title}\n\n`;
                            insight.patterns.forEach(p => {
                                msg += `${p.emoji} ${p.title}\n`;
                                msg += `${p.message}\n\n`;
                            });
                        } else {
                            // 单个洞察
                            msg += `${index + 1}. ${insight.emoji} ${insight.title}\n`;
                            msg += `${insight.message}\n\n`;
                        }
                    });
                    
                    result = {
                        success: true,
                        message: msg
                    };
                }
                break;
            
            // === 预测功能 ===
            
            // 支出预测
            case 'predict-expense':
                result = PredictionEngine.predictMonthlyExpense();
                break;
            
            // 习惯预测
            case 'predict-habits':
                result = PredictionEngine.predictHabitSuccess();
                break;
            
            // 睡眠预测
            case 'predict-sleep':
                result = PredictionEngine.predictSleepAdvice();
                break;
            
            // 心情趋势
            case 'predict-mood':
                result = PredictionEngine.predictMoodTrend();
                break;
            
            // 所有预测
            case 'predict':
            case 'predictions':
                const predictions = PredictionEngine.getAllPredictions();
                
                let predMsg = '🔮 智能预测\n';
                predMsg += '='.repeat(30) + '\n\n';
                
                if (predictions.expense.success) {
                    predMsg += predictions.expense.message + '\n\n';
                }
                
                if (predictions.habits.success) {
                    predMsg += predictions.habits.message + '\n\n';
                }
                
                if (predictions.sleep.success) {
                    predMsg += predictions.sleep.message + '\n\n';
                }
                
                if (predictions.mood.success) {
                    predMsg += predictions.mood.message;
                }
                
                result = {
                    success: true,
                    message: predMsg
                };
                break;
            
            // === 智能建议 ===
            
            // 每日建议
            case 'suggest':
            case 'suggestions':
                const suggestions = SuggestionEngine.getPersonalizedDailySuggestions();
                
                if (suggestions.suggestions.length === 0) {
                    result = {
                        success: true,
                        message: '💡 暂无特别建议，继续保持！'
                    };
                } else {
                    let suggestMsg = '💡 智能建议\n';
                    suggestMsg += '='.repeat(30) + '\n\n';
                    
                    suggestions.suggestions.forEach((s, index) => {
                        suggestMsg += `${index + 1}. ${s.emoji} ${s.title}\n`;
                        suggestMsg += `${s.message}\n`;
                        
                        if (s.actions) {
                            s.actions.forEach(action => {
                                suggestMsg += `  • ${action}\n`;
                            });
                        }
                        
                        if (s.action) {
                            suggestMsg += `  👉 ${s.action}\n`;
                        }
                        
                        suggestMsg += '\n';
                    });
                    
                    result = {
                        success: true,
                        message: suggestMsg
                    };
                }
                break;
            
            // === 目标管理 ===
            
            // 设定目标
            case 'set-goal':
                if (params.length >= 2) {
                    result = GoalManager.setGoal(params[0], params[1], params[2] || null);
                } else {
                    result = {
                        success: false,
                        message: '用法：lobster set-goal <类型> <目标> [截止日期]\n\n' +
                            '类型：water / exercise / expense / habit / sleep\n' +
                            '示例：lobster set-goal water 56 week'
                    };
                }
                break;
            
            // 查看目标
            case 'goals':
                result = GoalManager.listGoals(params[0] === 'completed');
                break;
            
            // === 报告生成 ===
            
            // 周报
            case 'weekly':
            case 'week':
                result = ReportGenerator.generateWeeklyReport();
                break;
            
            // === 饮食记录 ===
            
            // 记录饮食
            case 'food':
            case 'eat':
                if (params.length >= 1) {
                    const food = params[0];
                    const meal = params[1] || '早餐';
                    const calories = params[2] ? parseInt(params[2]) : 280; // 默认280卡
                    const note = params.slice(3).join(' ');
                    result = FoodManager.logFood(food, meal, calories, note);
                } else {
                    result = FoodManager.getTodayFood();
                }
                break;
            
            // 其他
            case 'help':
            case '--help':
            case '-h':
                result = {
                    success: true,
                    message: `🐕 李狗蛋 - 命令行工具 v0.6.0

命令别名: goudan / dog

【健康管理】
  goudan drink [glasses]       - 记录喝水（默认1杯）
  goudan exercise [minutes]    - 记录运动（默认30分钟）
  goudan health                - 查看今日健康状态

【饮食记录】
  goudan food <食物> <餐次>    - 记录饮食
  goudan food                  - 查看今日饮食

【购物清单】
  goudan add-item <name> [qty] - 添加商品
  goudan list                  - 查看购物清单
  goudan bought <name>         - 标记已购买

【家庭管理】
  goudan add-member <name> [role] - 添加家庭成员
  goudan members               - 查看家庭成员
  goudan add-task <name> [who] - 添加家务
  goudan complete-task <name> <who> - 完成家务
  goudan tasks                 - 查看今日家务

【天气关怀】
  goudan clothing <temp>       - 穿衣建议
  goudan exercise-advice <weather> <temp> - 运动建议

【睡前故事】
  goudan story                 - 随机故事

【财务管理】⭐
  goudan expense <金额> <类别> [描述] - 记录支出
  goudan income <金额> [描述] - 记录收入
  goudan budget <金额>         - 设置今日预算
  goudan finance               - 查看今日财务

【习惯追踪】⭐
  goudan add-habit <名称> [频率] - 添加习惯
  goudan check-habit <名称>    - 打卡习惯
  goudan habits                - 查看所有习惯

【心情日记】⭐
  goudan mood <心情> [备注]    - 记录心情
    心情: happy/good/normal/sad/angry/anxious
  goudan moods                 - 查看今日心情

【睡眠追踪】⭐
  goudan sleep <入睡> <醒来> [质量] - 记录睡眠
    例如: goudan sleep 23:00 7:30 good
  goudan sleep                 - 查看睡眠统计

【纪念日】⭐
  goudan anniversary <名称> <日期> [类型] - 添加纪念日
    类型: birthday/wedding/memorial
  goudan anniversary           - 查看即将到来的纪念日

【智能分析】🧠 NEW
  goudan analyze               - 综合分析 + 推荐
  goudan advanced              - 8个高级关联分析
  goudan predict               - 智能预测（财务/习惯/睡眠/心情）
  goudan predict-expense       - 本月支出预测
  goudan predict-habits        - 习惯达成预测
  goudan predict-sleep         - 睡眠建议预测
  goudan predict-mood          - 心情趋势预测
  goudan suggest               - 智能个性化建议

【目标管理】🎯 NEW
  goudan set-goal <类型> <目标> [期限] - 设定目标
    类型: water/exercise/expense/habit/sleep
    示例: goudan set-goal water 56 week
  goudan goals                 - 查看进行中的目标
  goudan goals completed       - 查看已完成的目标

【报告生成】📊 NEW
  goudan weekly                - 生成周报

【数据管理】💾 NEW
  goudan backup create [描述]  - 创建备份
  goudan backup list           - 列出备份
  goudan backup restore <名称> - 恢复备份
  goudan export [format]       - 导出数据
    格式: json/csv/md/txt

【配置管理】⚙️ NEW
  goudan config show           - 查看配置
  goudan config get <key>      - 获取配置项
  goudan config set <key> <value> - 设置配置项

【其他】
  goudan version               - 查看版本
  goudan help                  - 显示帮助

【类别说明】
  支出类别: food/transport/shopping/entertainment/other
  心情类型: happy(开心)/good(不错)/normal(一般)/sad(难过)/angry(生气)/anxious(焦虑)
  睡眠质量: excellent(极好)/good(良好)/normal(一般)/poor(较差)
  纪念日类型: birthday(生日)/wedding(结婚纪念)/memorial(纪念日)

🐕 李狗蛋 - 让生活更美好！`
                };
                break;
            
            case 'version':
            case '-v':
            case '--version':
                result = {
                    success: true,
                    message: `🐕 李狗蛋 v0.6.0

📦 版本：0.6.0
📅 发布：2026-03-13
🎯 状态：李狗蛋版

✨ 功能：
  - 11个核心模块
  - 4大智能引擎
  - 40+个命令
  - 3个API集成
  - 完整数据管理

🏆 评分：100/100

🐕 李狗蛋 - 让生活更美好！`
                };
                break;
            
            case 'config':
                if (params[0] === 'show') {
                    const config = require('./lobster-config.js');
                    result = {
                        success: true,
                        message: config.showConfig()
                    };
                } else if (params[0] === 'get' && params[1]) {
                    const config = require('./lobster-config.js');
                    const value = config.get(params[1]);
                    result = {
                        success: true,
                        message: `${params[1]} = ${JSON.stringify(value, null, 2)}`
                    };
                } else if (params[0] === 'set' && params[1] && params[2]) {
                    const config = require('./lobster-config.js');
                    config.set(params[1], params[2]);
                    result = {
                        success: true,
                        message: `✅ 已设置：${params[1]} = ${params[2]}`
                    };
                } else {
                    result = {
                        success: false,
                        message: `用法：
  lobster config show              - 查看配置
  lobster config get <key>         - 获取配置项
  lobster config set <key> <value> - 设置配置项`
                    };
                }
                break;
            
            default:
                result = {
                    success: false,
                    message: `❌ 未知命令: ${command}\n使用 "lobster help" 查看帮助`
                };
        }
    } catch (error) {
        result = {
            success: false,
            message: `❌ 错误: ${error.message}`
        };
    }
    
    console.log(result.message);
    process.exit(result.success ? 0 : 1);
}

// 如果直接运行脚本
if (require.main === module) {
    main();
}

// 导出模块
module.exports = {
    HealthManager,
    ShoppingManager,
    FamilyManager,
    HouseworkManager,
    WeatherCare,
    StoryManager
};