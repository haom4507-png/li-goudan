/**
 * 生活龙虾 - 目标管理引擎
 * 设定目标、追踪进度、智能提醒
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

function saveData(filename, data) {
    const filepath = path.join(DATA_DIR, filename);
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
}

// ============ 目标管理引擎 ============

const GoalManager = {
    file: 'goals.json',
    
    // 设定目标
    setGoal(type, target, deadline = null) {
        const data = loadData(this.file);
        
        if (!data.goals) {
            data.goals = [];
        }
        
        const goal = {
            id: Date.now(),
            type: type, // 'water', 'exercise', 'expense', 'habit', 'sleep'
            target: target,
            deadline: deadline,
            createdAt: new Date().toISOString(),
            progress: 0,
            completed: false
        };
        
        data.goals.push(goal);
        saveData(this.file, data);
        
        return {
            success: true,
            message: `🎯 已设定目标！\n\n` +
                `📊 类型：${type}\n` +
                `🎯 目标：${target}\n` +
                (deadline ? `📅 截止：${deadline}\n` : '') +
                `\n💡 我会帮你追踪进度！`,
            data: goal
        };
    },
    
    // 更新目标进度
    updateGoalProgress(goalId, progress) {
        const data = loadData(this.file);
        
        if (!data.goals) {
            return { success: false, message: '未找到目标' };
        }
        
        const goal = data.goals.find(g => g.id === goalId);
        if (!goal) {
            return { success: false, message: '目标不存在' };
        }
        
        goal.progress = progress;
        if (progress >= goal.target) {
            goal.completed = true;
            goal.completedAt = new Date().toISOString();
        }
        
        saveData(this.file, data);
        
        return {
            success: true,
            message: goal.completed ? 
                `🎉 恭喜！目标已达成！\n\n` + goal.type + ` 目标：${goal.target}\n达成时间： ${new Date().toLocaleDateString('zh-CN')}` :
                `✅ 已更新进度：${progress}/${goal.target} (${Math.round(progress/goal.target*100)}%)`
        };
    },
    
    // 查看目标列表
    listGoals(showCompleted = false) {
        const data = loadData(this.file);
        const goals = data.goals || [];
        
        const filtered = showCompleted ? 
            goals.filter(g => g.completed) : 
            goals.filter(g => !g.completed);
        
        if (filtered.length === 0) {
            return {
                success: true,
                message: showCompleted ? 
                    '🏆 已完成的目标\n\n暂无' :
                    '🎯 进行中的目标\n\n暂无目标，用 "set-goal" 添加'
            };
        }
        
        let message = showCompleted ? 
            '🏆 已完成的目标\n\n' : 
            '🎯 进行中的目标\n\n';
        
        filtered.forEach((goal, index) => {
            const progress = Math.round(goal.progress / goal.target * 100);
            message += `${index + 1}. ${goal.type}\n`;
            message += `   目标：${goal.target}\n`;
            message += `   进度：${progress}% ${'█'.repeat(Math.round(progress/10))}\n`;
            if (goal.deadline) {
                const daysLeft = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24));
                message += `   剩余：${daysLeft}天\n`;
            }
            message += '\n';
        });
        
        return {
            success: true,
            message
        };
    },
    
    // 自动更新目标进度（基于每日记录）
    autoUpdateGoals() {
        const goals = loadData(this.file).goals || [];
        const health = loadData('health.json');
        const finance = loadData('finance.json');
        const habits = loadData('habits.json');
        const sleep = loadData('sleep.json');
        
        const today = new Date().toISOString().split('T')[0];
        const updates = [];
        
        goals.forEach(goal => {
            if (goal.completed) return;
            
            switch (goal.type) {
                case 'water':
                    if (health[today]) {
                        const progress = goal.progress + (health[today].water || 0);
                        updates.push({ id: goal.id, progress });
                    }
                    break;
                    
                case 'exercise':
                    if (health[today]) {
                        const progress = goal.progress + (health[today].exercise || 0);
                        updates.push({ id: goal.id, progress });
                    }
                    break;
                    
                case 'expense':
                    if (finance[today]) {
                        const todayExpense = finance[today].expenses.reduce((sum, e) => sum + e.amount, 0);
                        // 对于支出目标，进度是负数（累计）
                        const progress = goal.progress + todayExpense;
                        updates.push({ id: goal.id, progress });
                    }
                    break;
                
                case 'habit':
                    if (habits.habits) {
                        const todayCompleted = habits.habits.filter(h => 
                            h.completedDates && h.completedDates.includes(today)
                        ).length;
                        const progress = goal.progress + todayCompleted;
                        updates.push({ id: goal.id, progress });
                    }
                    break;
                
                case 'sleep':
                    if (sleep[today] && sleep[today].sleep) {
                        // 睡眠质量转换为进度
                        const qualityScore = {
                            'excellent': 1.5,
                            'good': 1,
                            'normal': 0.5,
                            'poor': 0
                        };
                        const progress = goal.progress + (qualityScore[sleep[today].sleep.quality] || 0);
                        updates.push({ id: goal.id, progress });
                    }
                    break;
            }
        });
        
        // 批量更新
        updates.forEach(update => {
            this.updateGoalProgress(update.id, update.progress);
        });
        
        return {
            success: true,
            updated: updates.length
        };
    }
};

// ============ 报告生成器 ============

const ReportGenerator = {
    // 生成周报
    generateWeeklyReport() {
        const health = loadData('health.json');
        const finance = loadData('finance.json');
        const habits = loadData('habits.json');
        const mood = loadData('mood.json');
        const sleep = loadData('sleep.json');
        
        const report = {
            period: 'weekly',
            generatedAt: new Date().toISOString(),
            summary: {},
            highlights: [],
            suggestions: []
        };
        
        // 统计过去7天的数据
        let totalWater = 0, totalExercise = 0, totalExpense = 0;
        let totalHabitsCompleted = 0, totalHabits = 0;
        let totalSleepHours = 0;
        let happyDays = 0, sadDays = 0;
        
        for (let i = 0; i < 7; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            if (health[dateStr]) {
                totalWater += health[dateStr].water || 0;
                totalExercise += health[dateStr].exercise || 0;
            }
            
            if (finance[dateStr]) {
                totalExpense += finance[dateStr].expenses.reduce((sum, e) => sum + e.amount, 0);
            }
            
            if (habits.habits) {
                totalHabits = habits.habits.length;
                totalHabitsCompleted += habits.habits.filter(h => 
                    h.completedDates && h.completedDates.includes(dateStr)
                ).length;
            }
            
            if (sleep[dateStr] && sleep[dateStr].sleep) {
                totalSleepHours += sleep[dateStr].sleep.hours || 0;
            }
            
            if (mood[dateStr] && mood[dateStr].moods && mood[dateStr].moods.length > 0) {
                const dominantMood = this.getDominantMood(mood[dateStr].moods);
                if (['happy', 'good'].includes(dominantMood)) {
                    happyDays++;
                } else if (['sad', 'angry', 'anxious'].includes(dominantMood)) {
                    sadDays++;
                }
            }
        }
        
        // 生成摘要
        report.summary = {
            avgWaterPerDay: (totalWater / 7).toFixed(1),
            avgExercisePerDay: (totalExercise / 7).toFixed(0),
            totalExpense: totalExpense.toFixed(2),
            avgExpensePerDay: (totalExpense / 7).toFixed(2),
            habitCompletionRate: totalHabits > 0 ? ((totalHabitsCompleted / (totalHabits * 7)) * 100).toFixed(0) : 0,
            avgSleepPerDay: (totalSleepHours / 7).toFixed(1),
            happyDayRate: ((happyDays / 7) * 100).toFixed(0)
        };
        
        // 生成亮点
        if (report.summary.avgWaterPerDay >= 6) {
            report.highlights.push('💧 寏天喝水充足');
        }
        if (report.summary.habitCompletionRate >= 70) {
            report.highlights.push('✅ 习惯坚持很好');
        }
        if (report.summary.happyDayRate >= 60) {
            report.highlights.push('😊 心情状态不错');
        }
        if (report.summary.avgSleepPerDay >= 7) {
            report.highlights.push('😴 睡眠质量良好');
        }
        
        // 生成建议
        if (report.summary.avgWaterPerDay < 6) {
            report.suggestions.push('💧 建议增加每日喝水量');
        }
        if (report.summary.avgExercisePerDay < 20) {
            report.suggestions.push('🏃 建议增加运动时间');
        }
        if (report.summary.avgExpensePerDay > 100) {
            report.suggestions.push('💰 建议控制每日支出');
        }
        if (report.summary.habitCompletionRate < 50) {
            report.suggestions.push('✅ 建议提高习惯完成率');
        }
        
        return {
            success: true,
            report,
            message: this.formatReport(report)
        };
    },
    
    getDominantMood(moods) {
        const counts = {};
        moods.forEach(m => {
            counts[m.mood] = (counts[m.mood] || 0) + 1;
        });
        return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    },
    
    formatReport(report) {
        let message = '📊 周报\n';
        message += '='.repeat(30) + '\n\n';
        
        message += `📅 统计周期：过去7天\n\n`;
        
        message += '健康数据：\n';
        message += `💧 日均喝水：${report.summary.avgWaterPerDay}杯\n`;
        message += `🏃 日均运动：${report.summary.avgExercisePerDay}分钟\n`;
        message += `😴 日均睡眠：${report.summary.avgSleepPerDay}小时\n\n`;
        
        message += '财务数据：\n';
        message += `💰 总支出：${report.summary.totalExpense}元\n`;
        message += `📊 日均支出：${report.summary.avgExpensePerDay}元\n\n`;
        
        message += '习惯数据：\n';
        message += `✅ 完成率：${report.summary.habitCompletionRate}%\n\n`;
        
        message += '心情数据：\n';
        message += `😊 心情好：${report.summary.happyDayRate}%\n\n`;
        
        if (report.highlights.length > 0) {
            message += '🌟 本周亮点：\n';
            report.highlights.forEach(h => {
                message += `${h}\n`;
            });
            message += '\n';
        }
        
        if (report.suggestions.length > 0) {
            message += '💡 改进建议：\n';
            report.suggestions.forEach(s => {
                message += `${s}\n`;
            });
        }
        
        return message;
    }
};

// 导出模块
module.exports = {
    GoalManager,
    ReportGenerator
};