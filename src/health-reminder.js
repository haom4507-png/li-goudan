/**
 * 生活龙虾 - 健康提醒模块
 * 管理喝水、运动、用眼等健康提醒
 */

const fs = require('fs');
const path = require('path');

// 健康数据存储路径
const HEALTH_DATA_PATH = path.join(process.env.HOME || process.env.USERPROFILE, 
                                    '.openclaw', 'workspace', 'health');

// 确保数据目录存在
function ensureDataDir() {
    if (!fs.existsSync(HEALTH_DATA_PATH)) {
        fs.mkdirSync(HEALTH_DATA_PATH, { recursive: true });
    }
}

// 今日日期字符串
function getTodayStr() {
    return new Date().toISOString().split('T')[0];
}

// 喝水提醒管理
const WaterReminder = {
    dataFile: path.join(HEALTH_DATA_PATH, 'water.json'),
    
    // 初始化今日数据
    initToday() {
        ensureDataDir();
        const today = getTodayStr();
        const data = this.loadData();
        
        if (!data[today]) {
            data[today] = {
                glasses: 0,
                goal: 8,
                history: [],
                startTime: new Date().toISOString()
            };
            this.saveData(data);
        }
        
        return data[today];
    },
    
    // 加载数据
    loadData() {
        try {
            if (fs.existsSync(this.dataFile)) {
                return JSON.parse(fs.readFileSync(this.dataFile, 'utf8'));
            }
        } catch (err) {
            console.error('加载喝水数据失败:', err);
        }
        return {};
    },
    
    // 保存数据
    saveData(data) {
        ensureDataDir();
        fs.writeFileSync(this.dataFile, JSON.stringify(data, null, 2));
    },
    
    // 记录喝水
    drinkGlass(size = 250) {
        const today = getTodayStr();
        const data = this.loadData();
        
        if (!data[today]) {
            this.initToday();
            return this.drinkGlass(size);
        }
        
        data[today].glasses += 1;
        data[today].history.push({
            time: new Date().toISOString(),
            size: size
        });
        
        this.saveData(data);
        
        return {
            success: true,
            glasses: data[today].glasses,
            goal: data[today].goal,
            progress: `${data[today].glasses}/${data[today].goal} 杯`,
            percentage: Math.round((data[today].glasses / data[today].goal) * 100)
        };
    },
    
    // 获取今日进度
    getTodayProgress() {
        const today = getTodayStr();
        const data = this.loadData();
        
        if (!data[today]) {
            return this.initToday();
        }
        
        return {
            glasses: data[today].glasses,
            goal: data[today].goal,
            progress: `${data[today].glasses}/${data[today].goal} 杯`,
            percentage: Math.round((data[today].glasses / data[today].goal) * 100),
            remaining: Math.max(0, data[today].goal - data[today].glasses)
        };
    },
    
    // 设置目标
    setGoal(goal) {
        const today = getTodayStr();
        const data = this.loadData();
        
        if (!data[today]) {
            this.initToday();
        }
        
        data[today].goal = goal;
        this.saveData(data);
        
        return { success: true, goal };
    }
};

// 运动提醒管理
const ExerciseReminder = {
    dataFile: path.join(HEALTH_DATA_PATH, 'exercise.json'),
    
    // 初始化今日数据
    initToday() {
        ensureDataDir();
        const today = getTodayStr();
        const data = this.loadData();
        
        if (!data[today]) {
            data[today] = {
                minutes: 0,
                goal: 30, // 每日30分钟运动目标
                activities: [],
                startTime: new Date().toISOString()
            };
            this.saveData(data);
        }
        
        return data[today];
    },
    
    // 加载数据
    loadData() {
        try {
            if (fs.existsSync(this.dataFile)) {
                return JSON.parse(fs.readFileSync(this.dataFile, 'utf8'));
            }
        } catch (err) {
            console.error('加载运动数据失败:', err);
        }
        return {};
    },
    
    // 保存数据
    saveData(data) {
        ensureDataDir();
        fs.writeFileSync(this.dataFile, JSON.stringify(data, null, 2));
    },
    
    // 记录运动
    logExercise(minutes, type = 'general') {
        const today = getTodayStr();
        const data = this.loadData();
        
        if (!data[today]) {
            this.initToday();
            return this.logExercise(minutes, type);
        }
        
        data[today].minutes += minutes;
        data[today].activities.push({
            time: new Date().toISOString(),
            minutes: minutes,
            type: type
        });
        
        this.saveData(data);
        
        return {
            success: true,
            minutes: data[today].minutes,
            goal: data[today].goal,
            progress: `${data[today].minutes}/${data[today].goal} 分钟`,
            percentage: Math.round((data[today].minutes / data[today].goal) * 100)
        };
    },
    
    // 获取今日进度
    getTodayProgress() {
        const today = getTodayStr();
        const data = this.loadData();
        
        if (!data[today]) {
            return this.initToday();
        }
        
        return {
            minutes: data[today].minutes,
            goal: data[today].goal,
            progress: `${data[today].minutes}/${data[today].goal} 分钟`,
            percentage: Math.round((data[today].minutes / data[today].goal) * 100),
            remaining: Math.max(0, data[today].goal - data[today].minutes)
        };
    },
    
    // 获取运动建议（根据天气）
    getExerciseSuggestion(weather) {
        const suggestions = {
            sunny: "今天阳光明媚，适合户外跑步、骑行或散步",
            cloudy: "今天多云，温度适宜，可以在户外运动",
            rainy: "今天下雨，建议室内运动：瑜伽、跳绳或健身操",
            hot: "今天很热，选择清晨或傍晚运动，注意补水",
            cold: "今天很冷，注意保暖，可以做热身运动"
        };
        
        return suggestions[weather] || suggestions.cloudy;
    }
};

// 用眼提醒管理
const EyeCareReminder = {
    dataFile: path.join(HEALTH_DATA_PATH, 'eyecare.json'),
    
    // 初始化今日数据
    initToday() {
        ensureDataDir();
        const today = getTodayStr();
        const data = this.loadData();
        
        if (!data[today]) {
            data[today] = {
                workSessions: 0,
                breaks: 0,
                totalWorkMinutes: 0,
                history: []
            };
            this.saveData(data);
        }
        
        return data[today];
    },
    
    // 加载数据
    loadData() {
        try {
            if (fs.existsSync(this.dataFile)) {
                return JSON.parse(fs.readFileSync(this.dataFile, 'utf8'));
            }
        } catch (err) {
            console.error('加载用眼数据失败:', err);
        }
        return {};
    },
    
    // 保存数据
    saveData(data) {
        ensureDataDir();
        fs.writeFileSync(this.dataFile, JSON.stringify(data, null, 2));
    },
    
    // 记录工作开始
    startWorkSession() {
        const today = getTodayStr();
        const data = this.loadData();
        
        if (!data[today]) {
            this.initToday();
        }
        
        data[today].workSessions += 1;
        data[today].history.push({
            type: 'start',
            time: new Date().toISOString()
        });
        
        this.saveData(data);
        
        return {
            success: true,
            message: "工作会话已开始，记得1小时后休息哦！",
            nextBreakIn: "60分钟"
        };
    },
    
    // 记录休息
    takeBreak(minutes = 10) {
        const today = getTodayStr();
        const data = this.loadData();
        
        if (!data[today]) {
            this.initToday();
        }
        
        data[today].breaks += 1;
        data[today].history.push({
            type: 'break',
            time: new Date().toISOString(),
            duration: minutes
        });
        
        this.saveData(data);
        
        return {
            success: true,
            message: "休息已记录！让眼睛放松一下",
            breaks: data[today].breaks
        };
    },
    
    // 获取今日统计
    getTodayStats() {
        const today = getTodayStr();
        const data = this.loadData();
        
        if (!data[today]) {
            return this.initToday();
        }
        
        return {
            workSessions: data[today].workSessions,
            breaks: data[today].breaks,
            totalWorkMinutes: data[today].totalWorkMinutes
        };
    },
    
    // 获取护眼建议
    getEyeCareTips() {
        const tips = [
            "每工作1小时，休息10分钟，看看远处的绿色植物",
            "保持正确的坐姿，屏幕距离眼睛50-70厘米",
            "调整屏幕亮度，避免过亮或过暗",
            "多眨眼，保持眼睛湿润",
            "可以做眼保健操，缓解眼疲劳",
            "保证充足的睡眠，让眼睛充分休息"
        ];
        
        return tips[Math.floor(Math.random() * tips.length)];
    }
};

// 健康提醒调度器
const HealthScheduler = {
    // 创建喝水提醒（每小时）
    createWaterReminder() {
        // 使用 OpenClaw cron 系统
        return {
            type: 'water',
            interval: 'every 1 hour',
            message: '💧 该喝水啦！这是今天的第 {glasses} 杯水\n已完成：{glasses}/{goal} 杯'
        };
    },
    
    // 创建用眼提醒（每工作1小时）
    createEyeCareReminder() {
        return {
            type: 'eyecare',
            interval: 'every 1 hour during work',
            message: '👀 工作已经1小时了，让眼睛休息一下吧！\n💡 建议：看看窗外，做做眼保健操'
        };
    },
    
    // 创建运动提醒（每日固定时间）
    createExerciseReminder(preferredTime = '18:00') {
        return {
            type: 'exercise',
            time: preferredTime,
            message: '🏃‍♂️ 该运动啦！今日目标：{goal}分钟\n已完成：{minutes}/{goal} 分钟'
        };
    }
};

// 导出模块
module.exports = {
    WaterReminder,
    ExerciseReminder,
    EyeCareReminder,
    HealthScheduler
};