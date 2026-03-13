/**
 * 生活龙虾 - 智能建议引擎
 * 基于用户数据生成个性化建议
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(process.env.HOME || process.env.USERPROFILE, 
                            '.openclaw', 'workspace', 'life-lobster', 'data');

function loadData(filename) {
    const filepath = path.join(DATA_DIR, filename);
    try {
        if (fs.existsSync(filepath)) {
            return JSON.parse(fs.readFileSync(filepath, 'utf8'));
        }
    } catch (err) {
        return {};
    }
}

function getTodayStr() {
    return new Date().toISOString().split('T')[0];
}

// ============ 智能建议引擎 ============

const SuggestionEngine = {
    
    // 生成个性化每日建议
    getPersonalizedDailySuggestions() {
        const today = getTodayStr();
        const hour = new Date().getHours();
        
        const health = loadData('health.json');
        const finance = loadData('finance.json');
        const habits = loadData('habits.json');
        const mood = loadData('mood.json');
        const sleep = loadData('sleep.json');
        
        const suggestions = [];
        
        // 1. 基于时间段的建议
        if (hour >= 6 && hour < 9) {
            suggestions.push({
                category: 'morning',
                emoji: '☀️',
                title: '早安建议',
                message: '新的一天开始了！建议：',
                actions: [
                    '喝一杯温水启动新陈代谢',
                    '记录昨晚睡眠质量',
                    '打卡早起习惯',
                    '规划今日重要事项'
                ]
            });
        } else if (hour >= 12 && hour < 14) {
            suggestions.push({
                category: 'noon',
                emoji: '🌤️',
                title: '中午建议',
                message: '中午休息时间！建议：',
                actions: [
                    '适度午休15-30分钟',
                    '记录午餐支出',
                    '站起来活动一下',
                    '补充水分'
                ]
            });
        } else if (hour >= 18 && hour < 22) {
            suggestions.push({
                category: 'evening',
                emoji: '🌆',
                title: '晚间建议',
                message: '晚上好！建议：',
                actions: [
                    '回顾今日完成的任务',
                    '记录今日心情',
                    '准备明天的计划',
                    '放松身心，减少屏幕时间'
                ]
            });
        } else if (hour >= 22 || hour < 6) {
            suggestions.push({
                category: 'night',
                emoji: '🌙',
                title: '晚安建议',
                message: '夜深了，准备休息！建议：',
                actions: [
                    '放下手机，准备睡觉',
                    '记录今日睡眠计划',
                    '明天的习惯要早起准备',
                    '保证7-8小时睡眠'
                ]
            });
        }
        
        // 2. 基于健康数据的建议
        const todayHealth = health[today] || { water: 0, exercise: 0 };
        
        if (todayHealth.water < 8) {
            const remaining = 8 - todayHealth.water;
            suggestions.push({
                category: 'health',
                emoji: '💧',
                title: '喝水提醒',
                message: `今天还差${remaining}杯水，建议现在喝一杯`,
                action: `lobster drink 1`
            });
        }
        
        if (todayHealth.exercise < 30) {
            const remaining = 30 - todayHealth.exercise;
            suggestions.push({
                category: 'health',
                emoji: '🏃',
                title: '运动建议',
                message: `今天还差${remaining}分钟运动`,
                actions: [
                    '可以选择：散步、跑步、瑜伽',
                    '哪怕10分钟也比不运动好',
                    '运动能改善心情和睡眠'
                ]
            });
        }
        
        // 3. 基于习惯的建议
        if (habits.habits && habits.habits.length > 0) {
            const uncompleted = habits.habits.filter(h =>
                !h.completedDates || !h.completedDates.includes(today)
            );
            
            if (uncompleted.length > 0) {
                suggestions.push({
                    category: 'habits',
                    emoji: '✅',
                    title: '习惯打卡',
                    message: `还有${uncompleted.length}个习惯未打卡`,
                    habits: uncompleted.map(h => h.name),
                    action: `lobster check-habit ${uncompleted[0].name}`
                });
            }
        }
        
        // 4. 基于财务的建议
        const todayFinance = finance[today];
        if (todayFinance && todayFinance.budget > 0) {
            const spent = todayFinance.expenses.reduce((sum, e) => sum + e.amount, 0);
            const remaining = todayFinance.budget - spent;
            
            if (remaining < 0) {
                suggestions.push({
                    category: 'finance',
                    emoji: '💰',
                    title: '预算提醒',
                    message: `今日已超支${Math.abs(remaining).toFixed(0)}元`,
                    actions: [
                        '建议今天暂停非必要支出',
                        '明天调整预算计划',
                        '关注必要的支出类别'
                    ]
                });
            } else if (remaining < todayFinance.budget * 0.2) {
                suggestions.push({
                    category: 'finance',
                    emoji: '💰',
                    title: '预算提醒',
                    message: `今日预算剩余${remaining.toFixed(0)}元，注意控制`
                });
            }
        }
        
        // 5. 基于心情的建议
        const todayMood = mood[today];
        if (todayMood && todayMood.moods && todayMood.moods.length > 0) {
            const lastMood = todayMood.moods[todayMood.moods.length - 1];
            
            if (['sad', 'angry', 'anxious'].includes(lastMood.mood)) {
                suggestions.push({
                    category: 'mood',
                    emoji: '💚',
                    title: '情绪关怀',
                    message: '检测到你最近心情不太好，建议：',
                    actions: [
                        '和朋友聊聊天',
                        '出去散步放松',
                        '听听喜欢的音乐',
                        '做些让自己开心的事'
                    ]
                });
            }
        }
        
        // 6. 基于睡眠的建议
        const todaySleep = sleep[today];
        if (todaySleep && todaySleep.sleep) {
            if (todaySleep.sleep.hours < 6) {
                suggestions.push({
                    category: 'sleep',
                    emoji: '😴',
                    title: '睡眠建议',
                    message: '昨晚睡眠不足，今天要注意休息',
                    actions: [
                        '中午可以小憩15-20分钟',
                        '晚上早点休息',
                        '避免喝咖啡或浓茶'
                    ]
                });
            }
        }
        
        // 7. 基于历史数据的智能建议
        suggestions.push(...this.getHistoryBasedSuggestions(health, finance, habits, mood));
        
        return {
            success: true,
            suggestions,
            count: suggestions.length,
            generatedAt: new Date().toISOString()
        };
    },
    
    // 基于历史数据的建议
    getHistoryBasedSuggestions(health, finance, habits, mood) {
        const suggestions = [];
        
        // 分析过去7天的数据
        let totalWater = 0, totalExercise = 0, totalExpense = 0;
        let daysWithMood = 0, happyDays = 0;
        
        for (let i = 1; i <= 7; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            if (health[dateStr]) {
                totalWater += health[dateStr].water || 0;
                totalExercise += health[dateStr].exercise || 0;
            }
            
            if (finance[dateStr] && finance[dateStr].expenses) {
                totalExpense += finance[dateStr].expenses.reduce((sum, e) => sum + e.amount, 0);
            }
            
            if (mood[dateStr] && mood[dateStr].moods && mood[dateStr].moods.length > 0) {
                daysWithMood++;
                const dominantMood = this.getDominantMood(mood[dateStr].moods);
                if (['happy', 'good'].includes(dominantMood)) {
                    happyDays++;
                }
            }
        }
        
        // 基于喝水数据的建议
        const avgWater = totalWater / 7;
        if (avgWater < 6) {
            suggestions.push({
                category: 'health-history',
                emoji: '💧',
                title: '喝水习惯改善',
                message: `过去7天平均每天只喝${avgWater.toFixed(1)}杯水`,
                actions: [
                    '建议设置每小时喝水提醒',
                    '随身携带水杯',
                    '目标：每天8杯水'
                ]
            });
        }
        
        // 基于运动数据的建议
        const avgExercise = totalExercise / 7;
        if (avgExercise < 20) {
            suggestions.push({
                category: 'health-history',
                emoji: '🏃',
                title: '运动习惯改善',
                message: `过去7天平均每天运动${avgExercise.toFixed(0)}分钟`,
                actions: [
                    '建议每天至少运动30分钟',
                    '可以从散步开始',
                    '找朋友一起运动更有动力'
                ]
            });
        }
        
        // 基于支出数据的建议
        const avgExpense = totalExpense / 7;
        if (avgExpense > 100) {
            suggestions.push({
                category: 'finance-history',
                emoji: '💰',
                title: '支出优化建议',
                message: `过去7天平均每天支出${avgExpense.toFixed(0)}元`,
                actions: [
                    '建议制定每日预算',
                    '记录每笔支出',
                    '区分必要和非必要支出'
                ]
            });
        }
        
        // 基于心情数据的建议
        if (daysWithMood >= 3) {
            const happyRate = (happyDays / daysWithMood * 100).toFixed(0);
            if (happyRate < 50) {
                suggestions.push({
                    category: 'mood-history',
                    emoji: '💚',
                    title: '心情改善建议',
                    message: `过去${daysWithMood}天中只有${happyRate}%的日子心情好`,
                    actions: [
                        '多关注自己的情绪',
                        '找到让自己开心的事',
                        '必要时寻求朋友或专业人士帮助'
                    ]
                });
            }
        }
        
        return suggestions;
    },
    
    getDominantMood(moods) {
        const counts = {};
        moods.forEach(m => {
            counts[m.mood] = (counts[m.mood] || 0) + 1;
        });
        return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    },
    
    // 生成周报建议
    getWeeklyRecommendations() {
        const suggestions = [];
        
        suggestions.push({
            category: 'weekly',
            emoji: '📊',
            title: '每周建议',
            actions: [
                '回顾本周的支出情况',
                '检查习惯坚持情况',
                '规划下周的目标',
                '奖励自己的进步'
            ]
        });
        
        return {
            success: true,
            suggestions
        };
    }
};

module.exports = {
    SuggestionEngine
};