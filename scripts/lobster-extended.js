/**
 * 生活龙虾 - 扩展功能模块
 * 包含：财务、习惯、心情、睡眠、纪念日等
 */

const fs = require('fs');
const path = require('path');

// 数据存储路径
const DATA_DIR = path.join(process.env.HOME || process.env.USERPROFILE, 
                            '.openclaw', 'workspace', 'life-lobster', 'data');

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

// ============ 记账/财务管理模块 ============

const FinanceManager = {
    file: 'finance.json',
    
    // 记录支出
    addExpense(amount, category, description = '') {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        if (!data[today]) {
            data[today] = { expenses: [], income: [], budget: 0 };
        }
        
        const expense = {
            id: Date.now(),
            amount: parseFloat(amount),
            category: category, // 'food', 'transport', 'shopping', 'entertainment', 'other'
            description: description,
            time: new Date().toISOString()
        };
        
        data[today].expenses.push(expense);
        saveData(this.file, data);
        
        const totalToday = data[today].expenses.reduce((sum, e) => sum + e.amount, 0);
        
        return {
            success: true,
            message: `💰 已记录支出：${amount}元 (${category})\n今日总支出：${totalToday.toFixed(2)}元`,
            data: expense
        };
    },
    
    // 记录收入
    addIncome(amount, description = '') {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        if (!data[today]) {
            data[today] = { expenses: [], income: [], budget: 0 };
        }
        
        const income = {
            id: Date.now(),
            amount: parseFloat(amount),
            description: description,
            time: new Date().toISOString()
        };
        
        data[today].income.push(income);
        saveData(this.file, data);
        
        const totalToday = data[today].income.reduce((sum, i) => sum + i.amount, 0);
        
        return {
            success: true,
            message: `💵 已记录收入：${amount}元\n今日总收入：${totalToday.toFixed(2)}元`,
            data: income
        };
    },
    
    // 设置预算
    setBudget(amount) {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        if (!data[today]) {
            data[today] = { expenses: [], income: [], budget: 0 };
        }
        
        data[today].budget = parseFloat(amount);
        saveData(this.file, data);
        
        return {
            success: true,
            message: `📊 已设置今日预算：${amount}元`
        };
    },
    
    // 查看今日财务
    getTodayFinance() {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        if (!data[today]) {
            data[today] = { expenses: [], income: [], budget: 0 };
        }
        
        const totalExpense = data[today].expenses.reduce((sum, e) => sum + e.amount, 0);
        const totalIncome = data[today].income.reduce((sum, i) => sum + i.amount, 0);
        const balance = totalIncome - totalExpense;
        const budget = data[today].budget || 0;
        const budgetLeft = budget - totalExpense;
        
        let message = `💰 今日财务状况\n`;
        message += `==================\n`;
        message += `💵 收入：${totalIncome.toFixed(2)}元\n`;
        message += `💸 支出：${totalExpense.toFixed(2)}元\n`;
        message += `📊 结余：${balance.toFixed(2)}元\n`;
        
        if (budget > 0) {
            message += `\n🎯 预算：${budget.toFixed(2)}元\n`;
            message += `✅ 剩余：${budgetLeft.toFixed(2)}元`;
            
            if (budgetLeft < 0) {
                message += `\n\n⚠️ 超支 ${Math.abs(budgetLeft).toFixed(2)} 元！`;
            } else if (budgetLeft < budget * 0.2) {
                message += `\n\n⚠️ 预算快用完了，注意控制！`;
            }
        }
        
        // 分类统计
        if (data[today].expenses.length > 0) {
            message += `\n\n📋 支出分类：`;
            const categories = {};
            data[today].expenses.forEach(e => {
                categories[e.category] = (categories[e.category] || 0) + e.amount;
            });
            
            Object.entries(categories).forEach(([cat, amount]) => {
                message += `\n  ${cat}: ${amount.toFixed(2)}元`;
            });
        }
        
        return {
            success: true,
            message
        };
    }
};

// ============ 习惯追踪模块 ============

const HabitManager = {
    file: 'habits.json',
    
    // 添加习惯
    addHabit(name, frequency = 'daily') {
        const data = loadData(this.file);
        
        if (!data.habits) {
            data.habits = [];
        }
        
        const habit = {
            id: Date.now(),
            name: name,
            frequency: frequency, // 'daily', 'weekly'
            streak: 0, // 连续天数
            totalDays: 0,
            createdAt: new Date().toISOString(),
            completedDates: []
        };
        
        data.habits.push(habit);
        saveData(this.file, data);
        
        return {
            success: true,
            message: `✅ 已添加习惯：${name}\n坚持打卡，养成好习惯！💪`
        };
    },
    
    // 完成习惯（打卡）
    completeHabit(habitName) {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        if (!data.habits) {
            return { success: false, message: '❌ 还没有添加任何习惯' };
        }
        
        const habit = data.habits.find(h => h.name.includes(habitName));
        if (!habit) {
            return { success: false, message: `❌ 未找到习惯：${habitName}` };
        }
        
        // 检查今天是否已打卡
        if (habit.completedDates.includes(today)) {
            return { success: false, message: `⚠️ 今天已经打过卡了！` };
        }
        
        habit.completedDates.push(today);
        habit.totalDays += 1;
        
        // 计算连续天数
        const sortedDates = habit.completedDates.sort().reverse();
        let streak = 1;
        for (let i = 1; i < sortedDates.length; i++) {
            const diff = (new Date(sortedDates[i-1]) - new Date(sortedDates[i])) / (1000 * 60 * 60 * 24);
            if (diff === 1) {
                streak++;
            } else {
                break;
            }
        }
        habit.streak = streak;
        
        saveData(this.file, data);
        
        let message = `🎉 打卡成功：${habit.name}\n`;
        message += `🔥 连续：${streak} 天\n`;
        message += `📊 总计：${habit.totalDays} 天\n`;
        
        if (streak >= 21) {
            message += `\n\n🏆 太棒了！已经坚持 21 天，习惯养成！`;
        } else if (streak >= 7) {
            message += `\n\n💪 很棒！已经坚持一周了！`;
        }
        
        return {
            success: true,
            message
        };
    },
    
    // 查看所有习惯
    listHabits() {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        if (!data.habits || data.habits.length === 0) {
            return {
                success: true,
                message: '📋 还没有添加任何习惯\n\n用 "添加习惯 [名称]" 来开始吧！'
            };
        }
        
        let message = `📋 习惯清单\n`;
        message += `==================\n\n`;
        
        data.habits.forEach((habit, index) => {
            const completedToday = habit.completedDates.includes(today);
            const status = completedToday ? '✅' : '⭕';
            
            message += `${index + 1}. ${status} ${habit.name}\n`;
            message += `   🔥 连续：${habit.streak}天 | 📊 总计：${habit.totalDays}天\n\n`;
        });
        
        return {
            success: true,
            message
        };
    }
};

// ============ 心情日记模块 ============

const MoodManager = {
    file: 'mood.json',
    
    // 记录心情
    recordMood(mood, note = '') {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        if (!data[today]) {
            data[today] = { moods: [] };
        }
        
        const moodEntry = {
            time: new Date().toISOString(),
            mood: mood, // 'happy', 'good', 'normal', 'sad', 'angry', 'anxious'
            note: note,
            emoji: this.getMoodEmoji(mood)
        };
        
        data[today].moods.push(moodEntry);
        saveData(this.file, data);
        
        return {
            success: true,
            message: `${moodEntry.emoji} 已记录心情：${this.getMoodText(mood)}\n${note ? `📝 ${note}` : ''}\n\n💡 记录心情，了解自己！`
        };
    },
    
    getMoodEmoji(mood) {
        const emojis = {
            'happy': '😊',
            'good': '😄',
            'normal': '😐',
            'sad': '😢',
            'angry': '😠',
            'anxious': '😰'
        };
        return emojis[mood] || '😐';
    },
    
    getMoodText(mood) {
        const texts = {
            'happy': '开心',
            'good': '不错',
            'normal': '一般',
            'sad': '难过',
            'angry': '生气',
            'anxious': '焦虑'
        };
        return texts[mood] || '未知';
    },
    
    // 查看今日心情
    getTodayMood() {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        if (!data[today] || data[today].moods.length === 0) {
            return {
                success: true,
                message: '📋 今天还没有记录心情\n\n用 "记录心情 [开心/难过/...]" 来记录吧！'
            };
        }
        
        let message = `${this.getMoodEmoji('happy')} 今日心情记录\n`;
        message += `==================\n\n`;
        
        data[today].moods.forEach((entry, index) => {
            const time = new Date(entry.time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
            message += `${index + 1}. ${entry.emoji} ${this.getMoodText(entry.mood)} (${time})\n`;
            if (entry.note) {
                message += `   📝 ${entry.note}\n`;
            }
            message += `\n`;
        });
        
        // 心情统计
        const moodCounts = {};
        data[today].moods.forEach(entry => {
            moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
        });
        
        const dominant = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
        message += `📊 今日主导心情：${this.getMoodEmoji(dominant[0])} ${this.getMoodText(dominant[0])}`;
        
        return {
            success: true,
            message
        };
    }
};

// ============ 睡眠追踪模块 ============

const SleepManager = {
    file: 'sleep.json',
    
    // 记录睡眠
    recordSleep(bedtime, wakeTime, quality = 'good') {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        if (!data[today]) {
            data[today] = {};
        }
        
        // 计算睡眠时长
        const bed = new Date(`2026-01-01 ${bedtime}`);
        let wake = new Date(`2026-01-01 ${wakeTime}`);
        
        // 如果醒来的时间比入睡时间早，说明是第二天醒来
        if (wake < bed) {
            wake.setDate(wake.getDate() + 1);
        }
        
        const hours = (wake - bed) / (1000 * 60 * 60);
        
        data[today].sleep = {
            bedtime: bedtime,
            wakeTime: wakeTime,
            hours: hours,
            quality: quality,
            recordedAt: new Date().toISOString()
        };
        
        saveData(this.file, data);
        
        let message = `😴 已记录睡眠\n`;
        message += `==================\n`;
        message += `🌙 入睡：${bedtime}\n`;
        message += `☀️ 醒来：${wakeTime}\n`;
        message += `⏱️ 时长：${hours.toFixed(1)} 小时\n`;
        message += `📊 质量：${this.getQualityText(quality)}`;
        
        if (hours < 6) {
            message += `\n\n⚠️ 睡眠不足！建议保证 7-8 小时睡眠`;
        } else if (hours > 9) {
            message += `\n\n⚠️ 睡眠过多，可能会影响精神状态`;
        } else {
            message += `\n\n✅ 睡眠时长合理！`;
        }
        
        return {
            success: true,
            message
        };
    },
    
    getQualityText(quality) {
        const texts = {
            'excellent': '极好 😴',
            'good': '良好 😊',
            'normal': '一般 😐',
            'poor': '较差 😫'
        };
        return texts[quality] || '未知';
    },
    
    // 查看睡眠统计
    getSleepStats() {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        if (!data[today] || !data[today].sleep) {
            return {
                success: true,
                message: '📋 今天还没有记录睡眠\n\n用 "记录睡眠 [入睡时间] [醒来时间]" 来记录吧！\n例如：记录睡眠 23:00 7:30'
            };
        }
        
        const sleep = data[today].sleep;
        
        let message = `😴 睡眠记录\n`;
        message += `==================\n`;
        message += `🌙 入睡：${sleep.bedtime}\n`;
        message += `☀️ 醒来：${sleep.wakeTime}\n`;
        message += `⏱️ 时长：${sleep.hours.toFixed(1)} 小时\n`;
        message += `📊 质量：${this.getQualityText(sleep.quality)}`;
        
        return {
            success: true,
            message
        };
    }
};

// ============ 生日/纪念日提醒模块 ============

const AnniversaryManager = {
    file: 'anniversary.json',
    
    // 添加纪念日
    addAnniversary(name, date, type = 'birthday') {
        const data = loadData(this.file);
        
        if (!data.anniversaries) {
            data.anniversaries = [];
        }
        
        const anniversary = {
            id: Date.now(),
            name: name,
            date: date, // 'YYYY-MM-DD' 或 'MM-DD'（每年重复）
            type: type, // 'birthday', 'wedding', 'memorial'
            createdAt: new Date().toISOString()
        };
        
        data.anniversaries.push(anniversary);
        saveData(this.file, data);
        
        return {
            success: true,
            message: `🎉 已添加纪念日：${name}\n📅 日期：${date}\n✅ 到时候会提醒你的！`
        };
    },
    
    // 查看即将到来的纪念日
    getUpcoming() {
        const data = loadData(this.file);
        
        if (!data.anniversaries || data.anniversaries.length === 0) {
            return {
                success: true,
                message: '📋 还没有添加任何纪念日\n\n用 "添加纪念日 [名称] [日期]" 来添加吧！'
            };
        }
        
        const today = new Date();
        const upcoming = [];
        
        data.anniversaries.forEach(ann => {
            let annDate = new Date(ann.date);
            
            // 如果只有月-日，设置今年
            if (ann.date.length === 5) {
                annDate = new Date(`${today.getFullYear()}-${ann.date}`);
            }
            
            // 如果已经过了，计算明年的
            if (annDate < today) {
                annDate.setFullYear(today.getFullYear() + 1);
            }
            
            const daysUntil = Math.ceil((annDate - today) / (1000 * 60 * 60 * 24));
            
            if (daysUntil <= 30) {
                upcoming.push({
                    ...ann,
                    annDate,
                    daysUntil
                });
            }
        });
        
        upcoming.sort((a, b) => a.daysUntil - b.daysUntil);
        
        if (upcoming.length === 0) {
            return {
                success: true,
                message: '📋 未来 30 天内没有纪念日'
            };
        }
        
        let message = `🎉 即将到来的纪念日\n`;
        message += `==================\n\n`;
        
        upcoming.forEach(ann => {
            const emoji = ann.type === 'birthday' ? '🎂' : 
                         ann.type === 'wedding' ? '💒' : '🎊';
            
            message += `${emoji} ${ann.name}\n`;
            message += `📅 ${ann.annDate.toLocaleDateString('zh-CN')}\n`;
            
            if (ann.daysUntil === 0) {
                message += `🎉 **今天！**\n`;
            } else if (ann.daysUntil === 1) {
                message += `⏰ 明天\n`;
            } else {
                message += `⏰ 还有 ${ann.daysUntil} 天\n`;
            }
            message += `\n`;
        });
        
        return {
            success: true,
            message
        };
    }
};

// 导出新模块
module.exports = {
    FinanceManager,
    HabitManager,
    MoodManager,
    SleepManager,
    AnniversaryManager
};