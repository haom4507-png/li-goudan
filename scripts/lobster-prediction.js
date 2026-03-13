/**
 * 生活龙虾 - 预测引擎
 * 基于历史数据预测未来趋势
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

// ============ 预测引擎 ============

const PredictionEngine = {
    
    // 1. 预测本月支出
    predictMonthlyExpense() {
        const finance = loadData('finance.json');
        
        let totalExpense = 0;
        let dayCount = 0;
        
        // 计算过去7天的平均日支出
        for (let i = 0; i < 7; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            if (finance[dateStr] && finance[dateStr].expenses) {
                const dayExpense = finance[dateStr].expenses.reduce((sum, e) => sum + e.amount, 0);
                totalExpense += dayExpense;
                dayCount++;
            }
        }
        
        if (dayCount >= 3) {
            const avgDailyExpense = totalExpense / dayCount;
            const today = new Date();
            const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
            const daysPassed = today.getDate();
            const daysRemaining = daysInMonth - daysPassed;
            
            const predictedMonthly = avgDailyExpense * daysInMonth;
            const currentMonthly = avgDailyExpense * daysPassed;
            const predictedRemaining = avgDailyExpense * daysRemaining;
            
            return {
                success: true,
                prediction: {
                    avgDaily: avgDailyExpense.toFixed(2),
                    predictedMonthly: predictedMonthly.toFixed(2),
                    currentMonthly: currentMonthly.toFixed(2),
                    predictedRemaining: predictedRemaining.toFixed(2),
                    daysRemaining
                },
                message: `📊 支出预测\n\n` +
                    `💰 本月已支出：${currentMonthly.toFixed(2)}元\n` +
                    `📅 日均支出：${avgDailyExpense.toFixed(2)}元\n` +
                    `🔮 预计本月总支出：${predictedMonthly.toFixed(2)}元\n` +
                    `⚠️ 剩余${daysRemaining}天预计还需：${predictedRemaining.toFixed(2)}元\n\n` +
                    this.getBudgetAdvice(predictedMonthly)
            };
        }
        
        return {
            success: false,
            message: '数据不足，至少需要3天的支出记录才能预测'
        };
    },
    
    getBudgetAdvice(predicted) {
        if (predicted < 2000) {
            return '✅ 支出控制良好，继续保持！';
        } else if (predicted < 3000) {
            return '👍 支出适中，注意控制不必要的开销';
        } else if (predicted < 5000) {
            return '⚠️ 支出偏高，建议制定预算计划';
        } else {
            return '🚨 支出过高，建议立即制定严格的预算控制！';
        }
    },
    
    // 2. 预测习惯达成时间
    predictHabitSuccess() {
        const habits = loadData('habits.json');
        
        if (!habits.habits || habits.habits.length === 0) {
            return {
                success: false,
                message: '还没有添加任何习惯'
            };
        }
        
        const predictions = [];
        
        habits.habits.forEach(habit => {
            const totalDays = habit.totalDays || 0;
            const streak = habit.streak || 0;
            
            if (totalDays >= 7) {
                // 计算完成率
                const completionRate = streak / totalDays;
                
                // 预测21天习惯养成
                let daysTo21 = 0;
                if (streak < 21) {
                    daysTo21 = Math.ceil((21 - streak) / Math.max(completionRate, 0.5));
                }
                
                // 预测66天习惯固化
                let daysTo66 = 0;
                if (streak < 66) {
                    daysTo66 = Math.ceil((66 - streak) / Math.max(completionRate, 0.5));
                }
                
                predictions.push({
                    name: habit.name,
                    currentStreak: streak,
                    completionRate: (completionRate * 100).toFixed(0),
                    daysTo21: daysTo21 || '已达成',
                    daysTo66: daysTo66 || '已达成',
                    estimatedDate21: daysTo21 ? this.getDateAfterDays(daysTo21) : null,
                    estimatedDate66: daysTo66 ? this.getDateAfterDays(daysTo66) : null
                });
            }
        });
        
        if (predictions.length === 0) {
            return {
                success: true,
                message: '📋 习惯预测\n\n至少坚持7天后才能预测习惯达成时间'
            };
        }
        
        let message = '📋 习惯达成预测\n\n';
        
        predictions.forEach(p => {
            message += `✅ ${p.name}\n`;
            message += `   当前进度：${p.currentStreak}天（完成率${p.completionRate}%）\n`;
            
            if (p.daysTo21 !== '已达成') {
                message += `   🎯 21天习惯养成：还需${p.daysTo21}天（预计${p.estimatedDate21}）\n`;
            } else {
                message += `   🏆 21天习惯养成：已达成！\n`;
            }
            
            if (p.daysTo66 !== '已达成') {
                message += `   💪 66天习惯固化：还需${p.daysTo66}天（预计${p.estimatedDate66}）\n`;
            } else {
                message += `   🌟 66天习惯固化：已达成！\n`;
            }
            
            message += `\n`;
        });
        
        return {
            success: true,
            message,
            predictions
        };
    },
    
    // 3. 预测睡眠建议
    predictSleepAdvice() {
        const sleep = loadData('sleep.json');
        
        const sleepData = [];
        
        // 分析过去7天的睡眠
        for (let i = 0; i < 7; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            if (sleep[dateStr] && sleep[dateStr].sleep) {
                sleepData.push({
                    date: dateStr,
                    ...sleep[dateStr].sleep
                });
            }
        }
        
        if (sleepData.length < 3) {
            return {
                success: false,
                message: '数据不足，至少需要3天的睡眠记录'
            };
        }
        
        const avgHours = sleepData.reduce((sum, s) => sum + s.hours, 0) / sleepData.length;
        const avgBedtime = this.calculateAverageTime(sleepData.map(s => s.bedtime));
        const avgWakeTime = this.calculateAverageTime(sleepData.map(s => s.wakeTime));
        
        let message = '😴 睡眠预测与建议\n\n';
        message += `📊 过去7天平均睡眠：${avgHours.toFixed(1)}小时\n`;
        message += `🌙 平均入睡时间：${avgBedtime}\n`;
        message += `☀️ 平均醒来时间：${avgWakeTime}\n\n`;
        
        // 智能建议
        if (avgHours < 7) {
            message += `⚠️ 睡眠不足！建议：\n`;
            message += `  - 今晚提前${Math.ceil(7 - avgHours)}小时上床\n`;
            message += `  - 建议入睡时间：${this.getEarlierTime(avgBedtime, Math.ceil(7 - avgHours))}\n`;
            message += `  - 睡前1小时不看手机\n`;
        } else if (avgHours > 9) {
            message += `⚠️ 睡眠过多！建议：\n`;
            message += `  - 适当缩短睡眠时间\n`;
            message += `  - 建议入睡时间：${this.getLaterTime(avgBedtime, 0.5)}\n`;
            message += `  - 早上醒来后立即起床\n`;
        } else {
            message += `✅ 睡眠时长合理！继续保持：\n`;
            message += `  - 保持规律作息\n`;
            message += `  - 建议入睡时间：${avgBedtime}\n`;
        }
        
        // 预测明天的精神状态
        if (avgHours >= 7 && avgHours <= 8) {
            message += `\n🔮 预测明天精神状态：良好 😊`;
        } else if (avgHours < 6) {
            message += `\n🔮 预测明天精神状态：可能疲惫 😫`;
        } else {
            message += `\n🔮 预测明天精神状态：一般 😐`;
        }
        
        return {
            success: true,
            message
        };
    },
    
    // 4. 预测心情趋势
    predictMoodTrend() {
        const mood = loadData('mood.json');
        
        const moodScores = {
            'happy': 5,
            'good': 4,
            'normal': 3,
            'sad': 2,
            'angry': 1,
            'anxious': 1
        };
        
        const moodData = [];
        
        for (let i = 0; i < 14; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            if (mood[dateStr] && mood[dateStr].moods && mood[dateStr].moods.length > 0) {
                const dominantMood = mood[dateStr].moods.reduce((dom, m) => {
                    const counts = {};
                    mood[dateStr].moods.forEach(m => {
                        counts[m.mood] = (counts[m.mood] || 0) + 1;
                    });
                    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
                }, 'normal');
                
                moodData.push({
                    date: dateStr,
                    mood: dominantMood,
                    score: moodScores[dominantMood] || 3
                });
            }
        }
        
        if (moodData.length < 5) {
            return {
                success: false,
                message: '数据不足，至少需要5天的心情记录'
            };
        }
        
        // 计算趋势
        const recent5Days = moodData.slice(0, 5);
        const previous5Days = moodData.slice(5, 10);
        
        const recentAvg = recent5Days.reduce((sum, d) => sum + d.score, 0) / recent5Days.length;
        const previousAvg = previous5Days.length > 0 ? 
            previous5Days.reduce((sum, d) => sum + d.score, 0) / previous5Days.length : recentAvg;
        
        let trend, trendEmoji, trendMessage;
        
        if (recentAvg > previousAvg + 0.5) {
            trend = 'improving';
            trendEmoji = '📈';
            trendMessage = '心情呈上升趋势！继续保持积极的心态！';
        } else if (recentAvg < previousAvg - 0.5) {
            trend = 'declining';
            trendEmoji = '📉';
            trendMessage = '最近心情有所下降。建议：多与朋友交流、适度运动、保证睡眠';
        } else {
            trend = 'stable';
            trendEmoji = '➡️';
            trendMessage = '心情保持稳定。继续保持良好的生活习惯！';
        }
        
        // 预测未来3天
        let prediction = '';
        if (trend === 'improving') {
            prediction = '🔮 预测未来几天心情会继续保持良好 😊';
        } else if (trend === 'declining') {
            prediction = '🔮 建议主动调整心态，未来几天心情有望改善 💪';
        } else {
            prediction = '🔮 预测未来几天心情将继续保持稳定 😐';
        }
        
        const message = `😊 心情趋势分析\n\n` +
            `${trendEmoji} 趋势：${trend === 'improving' ? '上升' : trend === 'declining' ? '下降' : '稳定'}\n` +
            `📊 近5天平均：${recentAvg.toFixed(1)}分\n` +
            `📊 前5天平均：${previousAvg.toFixed(1)}分\n\n` +
            `${trendMessage}\n\n` +
            `${prediction}`;
        
        return {
            success: true,
            message,
            trend,
            recentAvg,
            previousAvg
        };
    },
    
    // 辅助函数
    getDateAfterDays(days) {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return `${date.getMonth() + 1}月${date.getDate()}日`;
    },
    
    calculateAverageTime(times) {
        let totalMinutes = 0;
        times.forEach(time => {
            const [hours, minutes] = time.split(':').map(Number);
            totalMinutes += hours * 60 + minutes;
        });
        
        const avgMinutes = totalMinutes / times.length;
        const hours = Math.floor(avgMinutes / 60);
        const minutes = Math.round(avgMinutes % 60);
        
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    },
    
    getEarlierTime(time, hoursEarlier) {
        const [hours, minutes] = time.split(':').map(Number);
        let newHours = hours - hoursEarlier;
        if (newHours < 0) newHours += 24;
        return `${newHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    },
    
    getLaterTime(time, hoursLater) {
        const [hours, minutes] = time.split(':').map(Number);
        let newHours = hours + hoursLater;
        if (newHours >= 24) newHours -= 24;
        return `${newHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    },
    
    // 执行所有预测
    getAllPredictions() {
        return {
            expense: this.predictMonthlyExpense(),
            habits: this.predictHabitSuccess(),
            sleep: this.predictSleepAdvice(),
            mood: this.predictMoodTrend()
        };
    }
};

module.exports = {
    PredictionEngine
};