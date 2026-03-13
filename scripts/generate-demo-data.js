#!/usr/bin/env node
/**
 * 生活龙虾 - 演示数据生成器
 * 生成7天的模拟数据，展示高级分析功能
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(process.env.HOME || process.env.USERPROFILE, 
                            '.openclaw', 'workspace', 'life-lobster', 'data');

// 生成过去7天的日期
function getLast7Days() {
    const days = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push(date.toISOString().split('T')[0]);
    }
    return days;
}

// 生成健康数据
function generateHealthData() {
    const days = getLast7Days();
    const health = {};
    
    days.forEach((date, index) => {
        // 模拟数据：周末喝水少，工作日多
        const isWeekend = new Date(date).getDay() === 0 || new Date(date).getDay() === 6;
        
        health[date] = {
            water: isWeekend ? Math.floor(Math.random() * 4 + 3) : Math.floor(Math.random() * 4 + 5),
            exercise: isWeekend ? Math.floor(Math.random() * 30 + 10) : Math.floor(Math.random() * 30 + 20),
            goal: { water: 8, exercise: 30 }
        };
    });
    
    return health;
}

// 生成财务数据
function generateFinanceData() {
    const days = getLast7Days();
    const finance = {};
    
    days.forEach(date => {
        const isWeekend = new Date(date).getDay() === 0 || new Date(date).getDay() === 6;
        
        finance[date] = {
            expenses: [
                {
                    amount: isWeekend ? Math.floor(Math.random() * 100 + 80) : Math.floor(Math.random() * 50 + 30),
                    category: 'food',
                    description: isWeekend ? '聚餐' : '午餐',
                    time: new Date(date + 'T12:30:00').toISOString()
                }
            ],
            income: [],
            budget: 150
        };
    });
    
    return finance;
}

// 生成心情数据
function generateMoodData() {
    const days = getLast7Days();
    const mood = {};
    
    const moods = ['happy', 'good', 'normal', 'sad'];
    const emojis = { 'happy': '😊', 'good': '😄', 'normal': '😐', 'sad': '😢' };
    
    days.forEach(date => {
        // 周五心情好，周一心情相对差
        const dayOfWeek = new Date(date).getDay();
        let moodType;
        
        if (dayOfWeek === 5) {
            moodType = Math.random() > 0.3 ? 'happy' : 'good';
        } else if (dayOfWeek === 1) {
            moodType = Math.random() > 0.5 ? 'normal' : 'sad';
        } else {
            moodType = moods[Math.floor(Math.random() * 3)]; // happy, good, normal
        }
        
        mood[date] = {
            moods: [{
                mood: moodType,
                emoji: emojis[moodType],
                note: '',
                time: new Date(date + 'T20:00:00').toISOString()
            }]
        };
    });
    
    return mood;
}

// 生成习惯数据
function generateHabitsData() {
    const days = getLast7Days();
    const completedDates = [];
    
    // 假设坚持了7天
    days.slice(0, 7).forEach(date => {
        completedDates.push(date);
    });
    
    return {
        habits: [
            {
                id: 1,
                name: '早起',
                frequency: 'daily',
                streak: 7,
                totalDays: 15,
                createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
                completedDates
            }
        ]
    };
}

// 生成睡眠数据
function generateSleepData() {
    const days = getLast7Days();
    const sleep = {};
    
    days.forEach(date => {
        const goodSleep = Math.random() > 0.3;
        
        sleep[date] = {
            sleep: {
                bedtime: goodSleep ? '23:00' : '01:00',
                wakeTime: goodSleep ? '7:00' : '8:00',
                hours: goodSleep ? 8 : 7,
                quality: goodSleep ? 'good' : 'normal',
                recordedAt: new Date(date + 'T07:30:00').toISOString()
            }
        };
    });
    
    return sleep;
}

// 主函数
function main() {
    console.log('🦞 生活龙虾 - 演示数据生成器');
    console.log('='.repeat(40));
    console.log('\n正在生成过去7天的模拟数据...\n');
    
    // 生成所有数据
    const health = generateHealthData();
    const finance = generateFinanceData();
    const mood = generateMoodData();
    const habits = generateHabitsData();
    const sleep = generateSleepData();
    
    // 保存数据
    fs.writeFileSync(path.join(DATA_DIR, 'health.json'), JSON.stringify(health, null, 2));
    console.log('✅ 健康数据已生成');
    
    fs.writeFileSync(path.join(DATA_DIR, 'finance.json'), JSON.stringify(finance, null, 2));
    console.log('✅ 财务数据已生成');
    
    fs.writeFileSync(path.join(DATA_DIR, 'mood.json'), JSON.stringify(mood, null, 2));
    console.log('✅ 心情数据已生成');
    
    fs.writeFileSync(path.join(DATA_DIR, 'habits.json'), JSON.stringify(habits, null, 2));
    console.log('✅ 习惯数据已生成');
    
    fs.writeFileSync(path.join(DATA_DIR, 'sleep.json'), JSON.stringify(sleep, null, 2));
    console.log('✅ 睡眠数据已生成');
    
    console.log('\n' + '='.repeat(40));
    console.log('🎉 演示数据生成完成！');
    console.log('\n现在可以运行高级分析了：');
    console.log('  node scripts/lobster.js advanced');
    console.log('  node scripts/lobster.js analyze');
    console.log('\n');
}

main();