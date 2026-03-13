/**
 * 生活龙虾 - 智能分析引擎
 * 跨模块数据分析 + 智能推荐
 */

const fs = require('fs');
const path = require('path');

// 数据存储路径
const DATA_DIR = path.join(process.env.HOME || process.env.USERPROFILE, 
                            '.openclaw', 'workspace', 'life-lobster', 'data');

// 获取今日日期字符串
function getTodayStr() {
    return new Date().toISOString().split('T')[0];
}

// 加载数据
function loadData(filename) {
    const filepath = path.join(DATA_DIR, filename);
    try {
        if (fs.existsSync(filepath)) {
            return JSON.parse(fs.readFileSync(filepath, 'utf8'));
        }
    } catch (err) {
        console.error(`加载数据失败:`, err.message);
    }
    return {};
}

// ============ 智能分析引擎 ============

const IntelligenceEngine = {
    
    // 综合分析：基于所有数据生成智能洞察
    getDailyInsight() {
        const health = this.loadHealthData();
        const finance = this.loadFinanceData();
        const habits = this.loadHabitsData();
        const mood = this.loadMoodData();
        const sleep = this.loadSleepData();
        
        const insights = [];
        
        // 1. 健康 + 心情 关联分析
        if (health.water < 4 && mood.dominant === 'sad') {
            insights.push({
                type: 'health-mood',
                emoji: '💧',
                title: '喝水不足影响心情',
                message: '今天喝水较少，可能导致疲劳和情绪低落。建议多喝水！',
                priority: 'high'
            });
        }
        
        // 2. 睡眠 + 习惯 关联分析
        if (sleep.hours < 6 && habits.uncompleted > 0) {
            insights.push({
                type: 'sleep-habit',
                emoji: '😴',
                title: '睡眠不足影响习惯',
                message: '昨晚睡眠不足，今天习惯完成度低。充足睡眠是坚持习惯的基础！',
                priority: 'high'
            });
        }
        
        // 3. 财务 + 心情 关联分析
        if (finance.overBudget && mood.dominant === 'anxious') {
            insights.push({
                type: 'finance-mood',
                emoji: '💰',
                title: '财务压力影响情绪',
                message: '今日支出超预算，可能导致焦虑。建议设置预算并坚持执行！',
                priority: 'medium'
            });
        }
        
        // 4. 习惯连续性 + 成就
        if (habits.maxStreak >= 7) {
            insights.push({
                type: 'achievement',
                emoji: '🏆',
                title: '习惯养成成就',
                message: `太棒了！"${habits.bestHabit}"已坚持${habits.maxStreak}天！继续保持！`,
                priority: 'positive'
            });
        }
        
        // 5. 睡眠质量 + 健康建议
        if (sleep.quality === 'poor') {
            insights.push({
                type: 'sleep-health',
                emoji: '😴',
                title: '睡眠质量待改善',
                message: '最近睡眠质量不佳。建议：固定作息、睡前不看手机、保持卧室凉爽。',
                priority: 'medium'
            });
        }
        
        // 6. 支出模式分析
        if (finance.topCategory) {
            insights.push({
                type: 'finance-pattern',
                emoji: '📊',
                title: '支出模式发现',
                message: `今日主要支出在"${finance.topCategory}"类别。注意控制该类别消费。`,
                priority: 'low'
            });
        }
        
        return {
            success: true,
            insights,
            summary: this.generateSummary(health, finance, habits, mood, sleep)
        };
    },
    
    // 生成智能摘要
    generateSummary(health, finance, habits, mood, sleep) {
        let summary = `📊 今日综合分析\n`;
        summary += `==================\n\n`;
        
        // 健康评分
        const healthScore = this.calculateHealthScore(health, sleep);
        summary += `💚 健康评分：${healthScore}/100\n`;
        
        // 心情指数
        const moodScore = this.calculateMoodScore(mood);
        summary += `😊 心情指数：${moodScore}/100\n`;
        
        // 财务健康
        const financeScore = this.calculateFinanceScore(finance);
        summary += `💰 财务健康：${financeScore}/100\n`;
        
        // 习惯坚持
        const habitScore = this.calculateHabitScore(habits);
        summary += `✅ 习惯坚持：${habitScore}/100\n`;
        
        // 综合评分
        const overallScore = Math.round((healthScore + moodScore + financeScore + habitScore) / 4);
        summary += `\n🏆 综合评分：${overallScore}/100\n`;
        
        // 评级
        if (overallScore >= 80) {
            summary += `🌟 优秀！继续保持！`;
        } else if (overallScore >= 60) {
            summary += `👍 良好，还有提升空间`;
        } else {
            summary += `💪 需要努力，明天会更好！`;
        }
        
        return summary;
    },
    
    // 计算健康评分
    calculateHealthScore(health, sleep) {
        let score = 0;
        
        // 喝水（40分）
        if (health.water >= 8) score += 40;
        else if (health.water >= 6) score += 30;
        else if (health.water >= 4) score += 20;
        else score += 10;
        
        // 运动（30分）
        if (health.exercise >= 30) score += 30;
        else if (health.exercise >= 20) score += 20;
        else if (health.exercise >= 10) score += 10;
        
        // 睡眠（30分）
        if (sleep.hours >= 7 && sleep.hours <= 9) score += 30;
        else if (sleep.hours >= 6 || sleep.hours <= 10) score += 20;
        else score += 10;
        
        return score;
    },
    
    // 计算心情评分
    calculateMoodScore(mood) {
        const moodScores = {
            'happy': 100,
            'good': 80,
            'normal': 60,
            'sad': 40,
            'angry': 30,
            'anxious': 30
        };
        
        return moodScores[mood.dominant] || 60;
    },
    
    // 计算财务评分
    calculateFinanceScore(finance) {
        if (finance.budget === 0) return 70; // 没设预算
        
        const usage = finance.expense / finance.budget;
        
        if (usage <= 0.5) return 100;
        if (usage <= 0.8) return 80;
        if (usage <= 1.0) return 60;
        if (usage <= 1.2) return 40;
        return 20; // 超支严重
    },
    
    // 计算习惯评分
    calculateHabitScore(habits) {
        if (habits.total === 0) return 70; // 没有习惯
        
        const completionRate = habits.completed / habits.total;
        
        if (completionRate >= 1.0) return 100;
        if (completionRate >= 0.8) return 80;
        if (completionRate >= 0.6) return 60;
        if (completionRate >= 0.4) return 40;
        return 20;
    },
    
    // 智能推荐
    getRecommendations() {
        const today = getTodayStr();
        const health = loadData('health.json');
        const habits = loadData('habits.json');
        const anniversary = loadData('anniversary.json');
        
        const recommendations = [];
        
        // 1. 健康提醒
        const healthToday = health[today] || { water: 0, exercise: 0 };
        if (healthToday.water < 8) {
            const remaining = 8 - healthToday.water;
            recommendations.push({
                emoji: '💧',
                title: '喝水提醒',
                message: `今天还需要喝 ${remaining} 杯水`,
                action: 'drink ' + Math.min(remaining, 1)
            });
        }
        
        if (healthToday.exercise < 30) {
            const remaining = 30 - healthToday.exercise;
            recommendations.push({
                emoji: '🏃',
                title: '运动建议',
                message: `今天还差 ${remaining} 分钟运动`,
                action: 'exercise ' + Math.min(remaining, 15)
            });
        }
        
        // 2. 习惯打卡提醒
        if (habits.habits && habits.habits.length > 0) {
            const uncompletedHabits = habits.habits.filter(h => 
                !h.completedDates || !h.completedDates.includes(today)
            );
            
            if (uncompletedHabits.length > 0) {
                recommendations.push({
                    emoji: '✅',
                    title: '习惯打卡',
                    message: `还有 ${uncompletedHabits.length} 个习惯未打卡：${uncompletedHabits.map(h => h.name).join('、')}`,
                    action: 'check-habit ' + uncompletedHabits[0].name
                });
            }
        }
        
        // 3. 即将到来的纪念日
        if (anniversary.anniversaries && anniversary.anniversaries.length > 0) {
            const now = new Date();
            const upcoming = anniversary.anniversaries.filter(ann => {
                const annDate = new Date(ann.date.length === 5 ? 
                    `${now.getFullYear()}-${ann.date}` : ann.date);
                const daysUntil = Math.ceil((annDate - now) / (1000 * 60 * 60 * 24));
                return daysUntil >= 0 && daysUntil <= 7;
            });
            
            if (upcoming.length > 0) {
                recommendations.push({
                    emoji: '🎉',
                    title: '纪念日提醒',
                    message: `本周有 ${upcoming.length} 个纪念日即将到来`,
                    action: 'anniversary'
                });
            }
        }
        
        // 4. 时间相关推荐
        const hour = new Date().getHours();
        if (hour >= 22 || hour < 6) {
            recommendations.push({
                emoji: '😴',
                title: '睡眠时间',
                message: '夜深了，准备休息吧！记得记录睡眠。',
                action: 'sleep 23:00 7:00 good'
            });
        } else if (hour >= 6 && hour < 9) {
            recommendations.push({
                emoji: '☀️',
                title: '早安提醒',
                message: '新的一天开始了！记得记录心情和打卡习惯。',
                action: 'mood good 新的一天'
            });
        }
        
        return {
            success: true,
            recommendations,
            count: recommendations.length
        };
    },
    
    // 数据加载辅助函数
    loadHealthData() {
        const today = getTodayStr();
        const data = loadData('health.json');
        const todayData = data[today] || { water: 0, exercise: 0 };
        return todayData;
    },
    
    loadFinanceData() {
        const today = getTodayStr();
        const data = loadData('finance.json');
        const todayData = data[today] || { expenses: [], income: [], budget: 0 };
        
        const expense = todayData.expenses.reduce((sum, e) => sum + e.amount, 0);
        const income = todayData.income.reduce((sum, i) => sum + i.amount, 0);
        
        // 找出最大支出类别
        const categories = {};
        todayData.expenses.forEach(e => {
            categories[e.category] = (categories[e.category] || 0) + e.amount;
        });
        
        const topCategory = Object.entries(categories)
            .sort((a, b) => b[1] - a[1])[0];
        
        return {
            expense,
            income,
            budget: todayData.budget || 0,
            overBudget: todayData.budget > 0 && expense > todayData.budget,
            topCategory: topCategory ? topCategory[0] : null
        };
    },
    
    loadHabitsData() {
        const today = getTodayStr();
        const data = loadData('habits.json');
        const habits = data.habits || [];
        
        const total = habits.length;
        const completed = habits.filter(h => 
            h.completedDates && h.completedDates.includes(today)
        ).length;
        
        const maxStreak = Math.max(...habits.map(h => h.streak || 0), 0);
        const bestHabit = habits.find(h => h.streak === maxStreak)?.name || '';
        
        return {
            total,
            completed,
            uncompleted: total - completed,
            maxStreak,
            bestHabit
        };
    },
    
    loadMoodData() {
        const today = getTodayStr();
        const data = loadData('mood.json');
        const todayMoods = data[today]?.moods || [];
        
        if (todayMoods.length === 0) {
            return { dominant: 'normal', count: 0 };
        }
        
        // 找出主导心情
        const moodCounts = {};
        todayMoods.forEach(m => {
            moodCounts[m.mood] = (moodCounts[m.mood] || 0) + 1;
        });
        
        const dominant = Object.entries(moodCounts)
            .sort((a, b) => b[1] - a[1])[0][0];
        
        return {
            dominant,
            count: todayMoods.length
        };
    },
    
    loadSleepData() {
        const today = getTodayStr();
        const data = loadData('sleep.json');
        const sleepData = data[today]?.sleep || { hours: 0, quality: 'normal' };
        
        return sleepData;
    }
};

// 导出模块
module.exports = {
    IntelligenceEngine
};