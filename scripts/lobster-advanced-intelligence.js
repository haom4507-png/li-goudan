/**
 * 生活龙虾 - 高级智能关联引擎
 * 更多跨模块分析和模式识别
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
        console.error(`加载数据失败:`, err.message);
    }
    return {};
}

function getTodayStr() {
    return new Date().toISOString().split('T')[0];
}

// ============ 高级关联分析引擎 ============

const AdvancedIntelligence = {
    
    // ========== 新增关联规则 ==========
    
    // 1. 支出模式 + 心情波动关联
    analyzeExpenseMoodCorrelation() {
        const finance = loadData('finance.json');
        const mood = loadData('mood.json');
        
        const correlations = [];
        
        // 分析过去7天的数据
        for (let i = 0; i < 7; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            const dayFinance = finance[dateStr];
            const dayMood = mood[dateStr];
            
            if (dayFinance && dayMood && dayMood.moods && dayMood.moods.length > 0) {
                const expense = dayFinance.expenses.reduce((sum, e) => sum + e.amount, 0);
                const dominantMood = this.getDominantMood(dayMood.moods);
                
                correlations.push({
                    date: dateStr,
                    expense,
                    mood: dominantMood
                });
            }
        }
        
        if (correlations.length >= 3) {
            // 分析趋势
            const highExpenseDays = correlations.filter(c => c.expense > 100);
            const sadMoodDays = correlations.filter(c => 
                ['sad', 'anxious'].includes(c.mood)
            );
            
            // 找重叠
            const overlap = highExpenseDays.filter(d => 
                sadMoodDays.some(s => s.date === d.date)
            );
            
            if (overlap.length >= 2) {
                return {
                    pattern: 'expense-mood-correlation',
                    emoji: '💰😢',
                    title: '支出与情绪关联',
                    message: '发现支出较高的日子，心情容易低落或焦虑。建议设置预算控制支出，保持心理健康。',
                    priority: 'high',
                    data: { overlap: overlap.length, total: correlations.length }
                };
            }
        }
        
        return null;
    },
    
    // 2. 睡眠质量 + 第二天表现关联
    analyzeSleepPerformanceCorrelation() {
        const sleep = loadData('sleep.json');
        const health = loadData('health.json');
        const habits = loadData('habits.json');
        
        const correlations = [];
        
        // 分析睡眠对第二天的影响
        for (let i = 1; i < 7; i++) {
            const sleepDate = new Date();
            sleepDate.setDate(sleepDate.getDate() - i);
            const sleepDateStr = sleepDate.toISOString().split('T')[0];
            
            const nextDate = new Date();
            nextDate.setDate(nextDate.getDate() - i + 1);
            const nextDateStr = nextDate.toISOString().split('T')[0];
            
            const sleepData = sleep[sleepDateStr]?.sleep;
            const nextHealth = health[nextDateStr];
            const nextHabits = habits.habits;
            
            if (sleepData && nextHealth) {
                const sleepQuality = sleepData.quality;
                const nextDayPerformance = {
                    water: nextHealth.water || 0,
                    exercise: nextHealth.exercise || 0,
                    habitsCompleted: 0
                };
                
                // 计算习惯完成率
                if (nextHabits) {
                    nextDayPerformance.habitsCompleted = nextHabits.filter(h =>
                        h.completedDates && h.completedDates.includes(nextDateStr)
                    ).length;
                }
                
                correlations.push({
                    sleepDate: sleepDateStr,
                    sleepHours: sleepData.hours,
                    sleepQuality,
                    nextDayPerformance
                });
            }
        }
        
        if (correlations.length >= 3) {
            // 分析睡眠好的日子 vs 睡眠差的日子
            const goodSleep = correlations.filter(c => 
                c.sleepHours >= 7 && c.sleepHours <= 9 && c.sleepQuality === 'good'
            );
            const badSleep = correlations.filter(c => 
                c.sleepHours < 6 || c.sleepQuality === 'poor'
            );
            
            if (goodSleep.length > 0 && badSleep.length > 0) {
                const avgGoodWater = goodSleep.reduce((sum, c) => 
                    sum + c.nextDayPerformance.water, 0) / goodSleep.length;
                const avgBadWater = badSleep.reduce((sum, c) => 
                    sum + c.nextDayPerformance.water, 0) / badSleep.length;
                
                if (avgGoodWater > avgBadWater + 2) {
                    return {
                        pattern: 'sleep-performance',
                        emoji: '😴💪',
                        title: '睡眠影响表现',
                        message: `睡眠充足的日子，第二天平均喝 ${avgGoodWater.toFixed(1)} 杯水；睡眠不足的日子，平均只喝 ${avgBadWater.toFixed(1)} 杯。充足的睡眠是保持健康习惯的基础！`,
                        priority: 'high',
                        data: { goodSleep: goodSleep.length, badSleep: badSleep.length }
                    };
                }
            }
        }
        
        return null;
    },
    
    // 3. 习惯连续性 + 心情关联
    analyzeHabitMoodCorrelation() {
        const habits = loadData('habits.json');
        const mood = loadData('mood.json');
        
        if (!habits.habits || habits.habits.length === 0) {
            return null;
        }
        
        const habitMoodData = [];
        
        // 找出坚持最好的习惯
        const bestHabit = habits.habits.reduce((best, h) => 
            (h.streak > (best?.streak || 0)) ? h : best, null);
        
        if (bestHabit && bestHabit.streak >= 7) {
            // 分析打卡日 vs 未打卡日的心情
            bestHabit.completedDates.forEach(date => {
                const dayMood = mood[date];
                if (dayMood && dayMood.moods && dayMood.moods.length > 0) {
                    habitMoodData.push({
                        date,
                        completed: true,
                        mood: this.getDominantMood(dayMood.moods)
                    });
                }
            });
            
            if (habitMoodData.length >= 3) {
                const happyDays = habitMoodData.filter(d => 
                    ['happy', 'good'].includes(d.mood)
                );
                
                const happyRate = (happyDays.length / habitMoodData.length * 100).toFixed(0);
                
                if (happyRate >= 70) {
                    return {
                        pattern: 'habit-mood-correlation',
                        emoji: '✅😊',
                        title: '习惯养成带来快乐',
                        message: `坚持"${bestHabit.name}"${bestHabit.streak}天，其中${happyRate}%的日子心情不错！继续坚持，习惯让生活更美好！`,
                        priority: 'positive',
                        data: { habit: bestHabit.name, streak: bestHabit.streak, happyRate }
                    };
                }
            }
        }
        
        return null;
    },
    
    // 4. 周末 vs 工作日模式分析
    analyzeWeekdayWeekendPattern() {
        const health = loadData('health.json');
        const finance = loadData('finance.json');
        const mood = loadData('mood.json');
        
        const weekdayData = [];
        const weekendData = [];
        
        // 分析过去14天的数据
        for (let i = 0; i < 14; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dayOfWeek = date.getDay();
            
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            
            const dayHealth = health[dateStr];
            const dayFinance = finance[dateStr];
            const dayMood = mood[dateStr];
            
            const dayData = {
                date: dateStr,
                water: dayHealth?.water || 0,
                exercise: dayHealth?.exercise || 0,
                expense: dayFinance?.expenses?.reduce((sum, e) => sum + e.amount, 0) || 0,
                mood: dayMood?.moods ? this.getDominantMood(dayMood.moods) : null
            };
            
            if (isWeekend) {
                weekendData.push(dayData);
            } else {
                weekdayData.push(dayData);
            }
        }
        
        if (weekdayData.length >= 3 && weekendData.length >= 2) {
            const avgWeekdayWater = weekdayData.reduce((sum, d) => sum + d.water, 0) / weekdayData.length;
            const avgWeekendWater = weekendData.reduce((sum, d) => sum + d.water, 0) / weekendData.length;
            
            const avgWeekdayExpense = weekdayData.reduce((sum, d) => sum + d.expense, 0) / weekdayData.length;
            const avgWeekendExpense = weekendData.reduce((sum, d) => sum + d.expense, 0) / weekendData.length;
            
            let patterns = [];
            
            // 周末喝水更少？
            if (avgWeekdayWater > avgWeekendWater + 2) {
                patterns.push({
                    emoji: '💧',
                    title: '周末喝水提醒',
                    message: `工作日平均喝 ${avgWeekdayWater.toFixed(1)} 杯水，周末只有 ${avgWeekendWater.toFixed(1)} 杯。周末也要注意喝水哦！`,
                    priority: 'medium'
                });
            }
            
            // 周末支出更多？
            if (avgWeekendExpense > avgWeekdayExpense * 1.5) {
                patterns.push({
                    emoji: '💰',
                    title: '周末消费模式',
                    message: `周末平均支出 ${avgWeekendExpense.toFixed(0)} 元，工作日 ${avgWeekdayExpense.toFixed(0)} 元。周末消费较高，注意预算控制！`,
                    priority: 'medium'
                });
            }
            
            if (patterns.length > 0) {
                return {
                    pattern: 'weekday-weekend',
                    title: '工作日 vs 周末模式',
                    patterns,
                    priority: 'low'
                };
            }
        }
        
        return null;
    },
    
    // 5. 心情周期分析（周几心情最好/最差）
    analyzeMoodCycle() {
        const mood = loadData('mood.json');
        
        const moodByDay = {
            0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: []
        };
        
        const moodScores = {
            'happy': 5,
            'good': 4,
            'normal': 3,
            'sad': 2,
            'angry': 1,
            'anxious': 1
        };
        
        // 分析过去30天的数据
        for (let i = 0; i < 30; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dayOfWeek = date.getDay();
            
            const dayMood = mood[dateStr];
            if (dayMood && dayMood.moods && dayMood.moods.length > 0) {
                const dominantMood = this.getDominantMood(dayMood.moods);
                moodByDay[dayOfWeek].push(moodScores[dominantMood] || 3);
            }
        }
        
        // 找出心情最好和最差的日子
        let bestDay = -1, worstDay = -1;
        let bestScore = 0, worstScore = 10;
        
        for (let day = 0; day < 7; day++) {
            if (moodByDay[day].length >= 2) {
                const avgScore = moodByDay[day].reduce((a, b) => a + b, 0) / moodByDay[day].length;
                
                if (avgScore > bestScore) {
                    bestScore = avgScore;
                    bestDay = day;
                }
                
                if (avgScore < worstScore) {
                    worstScore = avgScore;
                    worstDay = day;
                }
            }
        }
        
        const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        
        if (bestDay >= 0 && worstDay >= 0 && bestDay !== worstDay) {
            return {
                pattern: 'mood-cycle',
                emoji: '📅😊',
                title: '心情周期发现',
                message: `${dayNames[bestDay]}心情最好（平均${bestScore.toFixed(1)}分），${dayNames[worstDay]}心情相对低落（平均${worstScore.toFixed(1)}分）。可以提前准备，让${dayNames[worstDay]}更愉快！`,
                priority: 'low',
                data: { bestDay: dayNames[bestDay], worstDay: dayNames[worstDay] }
            };
        }
        
        return null;
    },
    
    // 6. 健康习惯连锁反应分析
    analyzeHealthChainReaction() {
        const health = loadData('health.json');
        const mood = loadData('mood.json');
        
        const chainData = [];
        
        // 分析健康行为之间的关联
        for (let i = 0; i < 14; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            const dayHealth = health[dateStr];
            const dayMood = mood[dateStr];
            
            if (dayHealth) {
                const hasGoodHealth = dayHealth.water >= 6 && dayHealth.exercise >= 20;
                
                chainData.push({
                    date: dateStr,
                    water: dayHealth.water,
                    exercise: dayHealth.exercise,
                    goodHealth: hasGoodHealth,
                    mood: dayMood?.moods ? this.getDominantMood(dayMood.moods) : null
                });
            }
        }
        
        if (chainData.length >= 5) {
            const goodHealthDays = chainData.filter(d => d.goodHealth);
            const badHealthDays = chainData.filter(d => !d.goodHealth);
            
            // 计算好健康日的心情
            const goodHealthHappy = goodHealthDays.filter(d => 
                d.mood && ['happy', 'good'].includes(d.mood)
            ).length;
            
            // 计算差健康日的心情
            const badHealthHappy = badHealthDays.filter(d => 
                d.mood && ['happy', 'good'].includes(d.mood)
            ).length;
            
            if (goodHealthDays.length > 0 && badHealthDays.length > 0) {
                const goodRate = (goodHealthHappy / goodHealthDays.length * 100).toFixed(0);
                const badRate = (badHealthHappy / badHealthDays.length * 100).toFixed(0);
                
                if (parseInt(goodRate) - parseInt(badRate) >= 20) {
                    return {
                        pattern: 'health-chain',
                        emoji: '💧🏃😊',
                        title: '健康连锁反应',
                        message: `健康习惯好的日子（喝水6杯+运动20分钟），心情好的比例是${goodRate}%；健康习惯差的日子，只有${badRate}%。健康的身体带来快乐的心情！`,
                        priority: 'positive',
                        data: { goodRate, badRate }
                    };
                }
            }
        }
        
        return null;
    },
    
    // 7. 支出高峰时段分析
    analyzeExpensePeakTimes() {
        const finance = loadData('finance.json');
        
        const hourlyExpenses = {};
        
        // 分析支出时间分布
        Object.keys(finance).forEach(date => {
            const dayFinance = finance[date];
            if (dayFinance.expenses) {
                dayFinance.expenses.forEach(expense => {
                    if (expense.time) {
                        const hour = new Date(expense.time).getHours();
                        if (!hourlyExpenses[hour]) {
                            hourlyExpenses[hour] = { count: 0, total: 0 };
                        }
                        hourlyExpenses[hour].count++;
                        hourlyExpenses[hour].total += expense.amount;
                    }
                });
            }
        });
        
        if (Object.keys(hourlyExpenses).length >= 3) {
            // 找出支出高峰时段
            let peakHour = -1;
            let peakTotal = 0;
            
            Object.keys(hourlyExpenses).forEach(hour => {
                if (hourlyExpenses[hour].total > peakTotal) {
                    peakTotal = hourlyExpenses[hour].total;
                    peakHour = parseInt(hour);
                }
            });
            
            if (peakHour >= 0) {
                const timeRange = this.getTimeRange(peakHour);
                
                return {
                    pattern: 'expense-peak',
                    emoji: '💰⏰',
                    title: '支出高峰时段',
                    message: `发现你在${timeRange}支出最多（总计${peakTotal.toFixed(0)}元）。可能是购物高峰期，注意理性消费！`,
                    priority: 'low',
                    data: { peakHour, peakTotal, timeRange }
                };
            }
        }
        
        return null;
    },
    
    // 8. 纪念日前后的心情变化
    analyzeAnniversaryMoodImpact() {
        const anniversary = loadData('anniversary.json');
        const mood = loadData('mood.json');
        
        if (!anniversary.anniversaries || anniversary.anniversaries.length === 0) {
            return null;
        }
        
        const anniversaryMoodData = [];
        
        // 分析纪念日前后3天的心情
        anniversary.anniversaries.forEach(ann => {
            const annDate = new Date(ann.date.length === 5 ? 
                `2026-${ann.date}` : ann.date);
            
            for (let offset = -3; offset <= 3; offset++) {
                const checkDate = new Date(annDate);
                checkDate.setDate(checkDate.getDate() + offset);
                const dateStr = checkDate.toISOString().split('T')[0];
                
                const dayMood = mood[dateStr];
                if (dayMood && dayMood.moods && dayMood.moods.length > 0) {
                    anniversaryMoodData.push({
                        anniversary: ann.name,
                        offset,
                        mood: this.getDominantMood(dayMood.moods)
                    });
                }
            }
        });
        
        if (anniversaryMoodData.length >= 5) {
            // 分析纪念日当天的心情
            const onDay = anniversaryMoodData.filter(d => d.offset === 0);
            const happyOnDay = onDay.filter(d => ['happy', 'good'].includes(d.mood)).length;
            
            if (onDay.length > 0 && happyOnDay / onDay.length >= 0.7) {
                return {
                    pattern: 'anniversary-mood',
                    emoji: '🎉😊',
                    title: '纪念日带来快乐',
                    message: `纪念日当天心情好的比例很高（${(happyOnDay / onDay.length * 100).toFixed(0)}%）！重要的日子给生活带来美好的心情。`,
                    priority: 'positive',
                    data: { happyRate: (happyOnDay / onDay.length * 100).toFixed(0) }
                };
            }
        }
        
        return null;
    },
    
    // ========== 辅助函数 ==========
    
    getDominantMood(moods) {
        const moodCounts = {};
        moods.forEach(m => {
            moodCounts[m.mood] = (moodCounts[m.mood] || 0) + 1;
        });
        
        return Object.entries(moodCounts)
            .sort((a, b) => b[1] - a[1])[0][0];
    },
    
    getTimeRange(hour) {
        if (hour >= 6 && hour < 12) return '早上（6-12点）';
        if (hour >= 12 && hour < 14) return '中午（12-14点）';
        if (hour >= 14 && hour < 18) return '下午（14-18点）';
        if (hour >= 18 && hour < 22) return '晚上（18-22点）';
        return '深夜（22-6点）';
    },
    
    // ========== 执行所有高级分析 ==========
    
    getAllAdvancedInsights() {
        const insights = [];
        
        // 执行所有分析
        const analyses = [
            this.analyzeExpenseMoodCorrelation(),
            this.analyzeSleepPerformanceCorrelation(),
            this.analyzeHabitMoodCorrelation(),
            this.analyzeWeekdayWeekendPattern(),
            this.analyzeMoodCycle(),
            this.analyzeHealthChainReaction(),
            this.analyzeExpensePeakTimes(),
            this.analyzeAnniversaryMoodImpact()
        ];
        
        analyses.forEach(result => {
            if (result) {
                insights.push(result);
            }
        });
        
        return {
            success: true,
            insights,
            count: insights.length
        };
    }
};

// 导出模块
module.exports = {
    AdvancedIntelligence
};