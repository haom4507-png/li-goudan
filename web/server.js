/**
 * 李狗蛋 Web UI - 完整数据服务器
 * 包含所有API端点和图表数据
 */

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');

// 数据目录
const DATA_DIR = path.join(process.env.HOME || process.env.USERPROFILE,
                            '.openclaw', 'workspace', 'li-goudan', 'data');

// 创建 HTTP 服务器
const server = http.createServer((req, res) => {
    // CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.end();
        return;
    }

    // 处理 API 请求
    if (req.url.startsWith('/api/')) {
        handleAPI(req, res);
        return;
    }

    // 处理静态文件
    handleStatic(req, res);
});

// API 处理
async function handleAPI(req, res) {
    res.setHeader('Content-Type', 'application/json');

    const url = req.url.replace('/api/', '');

    try {
        let data = {};

        switch (url) {
            case 'health':
                data = readJSON('health.json');
                break;
            case 'food':
                data = readJSON('food.json');
                break;
            case 'finance':
                data = readJSON('finance.json');
                break;
            case 'habits':
                data = readJSON('habits.json');
                break;
            case 'mood':
                data = readJSON('mood.json');
                break;
            case 'sleep':
                data = readJSON('sleep.json');
                break;
            case 'shopping':
                data = readJSON('shopping.json');
                break;
            case 'family':
                data = readJSON('family.json');
                break;
            case 'anniversary':
                data = readJSON('anniversary.json');
                break;
            case 'housework':
                data = readJSON('housework.json');
                break;
            case 'goals':
                data = readJSON('goals.json');
                break;
            case 'stories':
                data = getStories();
                break;
            case 'weather':
                data = await getWeatherData();
                break;
            case 'openclaw-status':
                data = getOpenClawStatus();
                break;
            case 'system-health':
                data = getSystemHealth();
                break;
            case 'summary':
                data = getSummary();
                break;
            case 'analyze':
                data = getAnalyze();
                break;
            case 'chart/weekly':
                data = getWeeklyChartData();
                break;
            case 'chart/trend':
                data = getTrendChartData();
                break;
            case 'chart/category':
                data = getCategoryChartData();
                break;
            default:
                data = { error: 'Unknown endpoint' };
        }

        res.end(JSON.stringify(data, null, 2));
    } catch (err) {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: err.message }));
    }
}

// 读取 JSON 文件
function readJSON(filename) {
    const filepath = path.join(DATA_DIR, filename);
    if (!fs.existsSync(filepath)) {
        return {};
    }
    const content = fs.readFileSync(filepath, 'utf8');
    return JSON.parse(content);
}

// 获取综合摘要
function getSummary() {
    const today = new Date().toISOString().split('T')[0];
    const health = readJSON('health.json');
    const food = readJSON('food.json');
    const finance = readJSON('finance.json');
    const habits = readJSON('habits.json');

    return {
        health: {
            water: health[today]?.water || 0,
            exercise: health[today]?.exercise || 0
        },
        food: {
            meals: food[today]?.meals?.length || 0,
            calories: calculateTotalCalories(food[today]?.meals || [])
        },
        finance: {
            expense: calculateTodayExpense(finance[today] || {}),
            income: calculateTodayIncome(finance[today] || {})
        },
        habits: {
            total: habits.habits?.length || 0,
            completed: countCompletedHabits(habits, today)
        }
    };
}

// 获取分析数据
function getAnalyze() {
    const summary = getSummary();

    const healthScore = calculateHealthScore(summary);
    const financeScore = calculateFinanceScore(summary);
    const habitsScore = calculateHabitsScore(summary);

    return {
        score: {
            health: healthScore,
            mood: 80,
            finance: financeScore,
            habits: habitsScore
        },
        insights: generateInsights(summary),
        suggestions: generateSuggestions(summary)
    };
}

// 图表数据：健康趋势
function getWeeklyChartData() {
    const days = [];
    const waterData = [];
    const exerciseData = [];
    const sleepData = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const dayName = date.toLocaleDateString('zh-CN', { weekday: 'short' });
        
        days.push(dayName);
        
        const health = readJSON('health.json');
        const sleep = readJSON('sleep.json');
        
        waterData.push(health[dateStr]?.water || 0);
        exerciseData.push(health[dateStr]?.exercise || 0);
        sleepData.push(sleep[dateStr]?.duration || 0);
    }
    
    return {
        labels: days,
        datasets: [
            {
                label: '喝水（杯）',
                data: waterData,
                borderColor: '#06b6d4',
                backgroundColor: 'rgba(6, 182, 212, 0.1)',
                tension: 0.4
            },
            {
                label: '运动（分钟）',
                data: exerciseData,
                borderColor: '#8b5cf6',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                tension: 0.4
            },
            {
                label: '睡眠（小时）',
                data: sleepData,
                borderColor: '#ec4899',
                backgroundColor: 'rgba(236, 72, 153, 0.1)',
                tension: 0.4
            }
        ]
    };
}

// 图表数据：财务趋势
function getTrendChartData() {
    const days = [];
    const expenseData = [];
    const incomeData = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const dayName = date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
        
        days.push(dayName);
        
        const finance = readJSON('finance.json');
        let dayExpense = 0;
        let dayIncome = 0;
        
        if (finance[dateStr]?.expenses) {
            finance[dateStr].expenses.forEach(exp => {
                dayExpense += exp.amount || 0;
            });
        }
        
        if (finance[dateStr]?.income) {
            finance[dateStr].income.forEach(inc => {
                dayIncome += inc.amount || 0;
            });
        }
        
        expenseData.push(dayExpense);
        incomeData.push(dayIncome);
    }
    
    return {
        labels: days,
        datasets: [
            {
                label: '支出（元）',
                data: expenseData,
                backgroundColor: 'rgba(236, 72, 153, 0.8)',
                borderColor: '#ec4899',
                borderWidth: 1
            },
            {
                label: '收入（元）',
                data: incomeData,
                backgroundColor: 'rgba(16, 185, 129, 0.8)',
                borderColor: '#10b981',
                borderWidth: 1
            }
        ]
    };
}

// 图表数据：支出分类
function getCategoryChartData() {
    const finance = readJSON('finance.json');
    
    const categories = {
        'food': { label: '餐饮', amount: 0 },
        'transport': { label: '交通', amount: 0 },
        'shopping': { label: '购物', amount: 0 },
        'entertainment': { label: '娱乐', amount: 0 },
        'other': { label: '其他', amount: 0 }
    };
    
    // 统计所有支出
    Object.keys(finance).forEach(date => {
        if (finance[date]?.expenses) {
            finance[date].expenses.forEach(exp => {
                if (categories[exp.category]) {
                    categories[exp.category].amount += exp.amount || 0;
                }
            });
        }
    });
    
    const labels = Object.values(categories).map(c => c.label);
    const data = Object.values(categories).map(c => c.amount);
    
    return {
        labels: labels,
        datasets: [{
            data: data,
            backgroundColor: [
                '#06b6d4',
                '#8b5cf6',
                '#ec4899',
                '#10b981',
                '#f59e0b'
            ],
            borderWidth: 0
        }]
    };
}

// 获取OpenClaw状态
function getOpenClawStatus() {
    try {
        // 检查OpenClaw网关状态
        let gatewayStatus = 'unknown';
        let gatewayPort = 18789;
        let gatewayPID = null;
        
        try {
            // 使用PowerShell执行命令
            const result = execSync('openclaw gateway status 2>&1', { 
                encoding: 'utf8', 
                timeout: 5000,
                shell: 'powershell.exe'
            });
            
            // 检查输出中是否包含 "Listening"
            gatewayStatus = result.includes('Listening') || result.includes('RPC probe: ok') ? 'running' : 'stopped';
            
            // 提取PID
            const pidMatch = result.match(/PID[:\s]+(\d+)/i);
            if (pidMatch) gatewayPID = pidMatch[1];
            
            // 提取端口
            const portMatch = result.match(/port[:\s]+(\d+)/i);
            if (portMatch) gatewayPort = parseInt(portMatch[1]);
        } catch (err) {
            // 如果命令执行失败，尝试检查端口是否在监听
            try {
                const netstat = execSync('netstat -ano | findstr :18789 | findstr LISTENING', { 
                    encoding: 'utf8',
                    shell: 'powershell.exe'
                });
                gatewayStatus = netstat.trim() ? 'running' : 'stopped';
            } catch (e) {
                gatewayStatus = 'stopped';
            }
        }
        
        // 检查数据目录
        const dataDir = DATA_DIR;
        let dataFiles = 0;
        let totalSize = 0;
        
        if (fs.existsSync(dataDir)) {
            const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.json'));
            dataFiles = files.length;
            
            files.forEach(file => {
                const filePath = path.join(dataDir, file);
                const stats = fs.statSync(filePath);
                totalSize += stats.size;
            });
        }
        
        // 获取配置信息
        const configPath = path.join(os.homedir(), '.openclaw', 'openclaw.json');
        let configExists = fs.existsSync(configPath);
        
        // 获取版本
        let openclawVersion = 'unknown';
        try {
            const versionResult = execSync('openclaw --version 2>&1', { 
                encoding: 'utf8', 
                timeout: 3000,
                shell: 'powershell.exe'
            });
            const versionMatch = versionResult.match(/(\d+\.\d+\.\d+)/);
            if (versionMatch) openclawVersion = versionMatch[1];
        } catch (err) {
            openclawVersion = '2026.3.7'; // 默认版本
        }
        
        return {
            success: true,
            gateway: {
                status: gatewayStatus,
                port: gatewayPort,
                pid: gatewayPID,
                url: `http://127.0.0.1:${gatewayPort}`
            },
            data: {
                directory: dataDir,
                files: dataFiles,
                totalSize: formatBytes(totalSize)
            },
            config: {
                path: configPath,
                exists: configExists
            },
            version: openclawVersion,
            uptime: process.uptime(),
            nodeVersion: process.version,
            platform: os.platform(),
            arch: os.arch()
        };
    } catch (err) {
        return {
            success: false,
            error: err.message
        };
    }
}

// 获取系统健康状态
function getSystemHealth() {
    try {
        // CPU使用率
        const cpus = os.cpus();
        const cpuUsage = process.cpuUsage();
        
        // 内存使用
        const totalMemory = os.totalmem();
        const freeMemory = os.freemem();
        const usedMemory = totalMemory - freeMemory;
        const memoryUsagePercent = ((usedMemory / totalMemory) * 100).toFixed(1);
        
        // 磁盘使用（Windows）
        let diskUsage = null;
        try {
            const diskResult = execSync('wmic logicaldisk get size,freespace,caption', { encoding: 'utf8' });
            const lines = diskResult.split('\n').filter(l => l.trim());
            
            if (lines.length > 1) {
                const parts = lines[1].split(/\s+/).filter(p => p);
                if (parts.length >= 3) {
                    const freeSpace = parseInt(parts[1]);
                    const totalSize = parseInt(parts[2]);
                    const usedDisk = totalSize - freeSpace;
                    
                    diskUsage = {
                        drive: parts[0],
                        total: formatBytes(totalSize),
                        free: formatBytes(freeSpace),
                        used: formatBytes(usedDisk),
                        usagePercent: ((usedDisk / totalSize) * 100).toFixed(1)
                    };
                }
            }
        } catch (err) {
            // 磁盘检测失败，忽略
        }
        
        // 网络状态
        let networkStatus = 'online';
        try {
            execSync('ping -n 1 8.8.8.8', { encoding: 'utf8', timeout: 3000 });
        } catch (err) {
            networkStatus = 'offline';
        }
        
        return {
            success: true,
            cpu: {
                cores: cpus.length,
                model: cpus[0].model,
                speed: cpus[0].speed + ' MHz',
                usage: cpuUsage
            },
            memory: {
                total: formatBytes(totalMemory),
                free: formatBytes(freeMemory),
                used: formatBytes(usedMemory),
                usagePercent: memoryUsagePercent + '%'
            },
            disk: diskUsage,
            network: {
                status: networkStatus
            },
            system: {
                hostname: os.hostname(),
                platform: os.platform(),
                arch: os.arch(),
                uptime: formatUptime(os.uptime())
            },
            process: {
                uptime: formatUptime(process.uptime()),
                memoryUsage: formatBytes(process.memoryUsage().rss),
                nodeVersion: process.version
            }
        };
    } catch (err) {
        return {
            success: false,
            error: err.message
        };
    }
}

// 格式化字节
function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// 格式化运行时间
function formatUptime(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    let result = '';
    if (days > 0) result += days + '天 ';
    if (hours > 0) result += hours + '小时 ';
    result += minutes + '分钟';
    
    return result;
}

// 获取天气数据（服务器端）
async function getWeatherData() {
    return new Promise((resolve, reject) => {
        // wttr.in 会根据请求的IP自动定位
        https.get('https://wttr.in/?format=j1', (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                try {
                    const weatherData = JSON.parse(data);
                    const current = weatherData.current_condition[0];
                    const area = weatherData.nearest_area[0];
                    
                    // 穿衣建议
                    const temp = parseInt(current.temp_C);
                    let clothing = '';
                    if (temp < 5) clothing = '🧥 羽绒服+毛衣';
                    else if (temp < 10) clothing = '🧥 厚外套+毛衣';
                    else if (temp < 15) clothing = '🧥 薄外套+长袖';
                    else if (temp < 20) clothing = '👕 长袖+薄外套';
                    else if (temp < 25) clothing = '👕 T恤+薄外套';
                    else if (temp < 30) clothing = '👕 短袖';
                    else clothing = '👕 短袖+防晒';
                    
                    // 运动建议
                    const desc = current.weatherDesc[0].value;
                    const badWeather = ['雨', '雪', '雷', '雾', '霾', 'Rain', 'Snow', 'Thunder', 'Fog', 'Mist'];
                    const isBadWeather = badWeather.some(w => desc.includes(w));
                    
                    let exercise = '';
                    if (isBadWeather) {
                        exercise = '🏠 室内运动';
                    } else if (temp < 0 || temp > 35) {
                        exercise = '🏠 室内运动';
                    } else if (temp >= 15 && temp <= 25) {
                        exercise = '🏃 适宜户外';
                    } else {
                        exercise = '⚠️ 适量运动';
                    }
                    
                    resolve({
                        success: true,
                        temperature: current.temp_C,
                        description: current.weatherDesc[0].value,
                        city: area.areaName[0].value,
                        country: area.country[0].value,
                        humidity: current.humidity,
                        windSpeed: current.windspeedKmph,
                        clothing: clothing,
                        exercise: exercise,
                        updateTime: new Date().toLocaleString('zh-CN')
                    });
                } catch (err) {
                    reject({ success: false, error: err.message });
                }
            });
        }).on('error', (err) => {
            reject({ success: false, error: err.message });
        });
    });
}

// 获取故事数据
function getStories() {
    const defaultStories = [
        {
            id: 1,
            title: '🌙 月亮婆婆的摇篮曲',
            content: '从前，月亮婆婆每天晚上都会唱摇篮曲，让所有的小动物都能安心入睡。她的声音温柔如水，传遍了整个森林。'
        },
        {
            id: 2,
            title: '⭐ 小星星的愿望',
            content: '有一颗小星星，它总是梦想着能落到地球上，看看人类的世界。有一天，它终于鼓起勇气，开始了一段奇妙的旅程。'
        },
        {
            id: 3,
            title: '🐰 小兔子的冒险',
            content: '小兔子白白第一次离开家门，去探索神秘的森林。它遇到了许多新朋友，也学会了很多本领。'
        },
        {
            id: 4,
            title: '🦊 智慧狐狸的故事',
            content: '森林里最聪明的狐狸，用智慧帮助了很多小动物。它教会大家：遇到困难不要怕，动动脑筋就能解决。'
        },
        {
            id: 5,
            title: '🌸 春天的魔法',
            content: '春天来了，万物复苏，花儿们开始施展魔法。每一朵花都有自己的故事，都在等待被发现。'
        }
    ];
    
    return { stories: defaultStories };
}

// 辅助函数
function calculateTotalCalories(meals) {
    return meals.reduce((total, meal) => total + (meal.calories || 0), 0);
}

function calculateTodayExpense(todayData) {
    let total = 0;
    if (todayData.expenses) {
        todayData.expenses.forEach(exp => {
            total += exp.amount || 0;
        });
    }
    return total;
}

function calculateTodayIncome(todayData) {
    let total = 0;
    if (todayData.income) {
        todayData.income.forEach(inc => {
            total += inc.amount || 0;
        });
    }
    return total;
}

function countCompletedHabits(habits, today) {
    if (!habits.habits) return 0;
    let count = 0;
    habits.habits.forEach(habit => {
        if (habit.completedDates && habit.completedDates.includes(today)) {
            count++;
        }
    });
    return count;
}

function calculateHealthScore(summary) {
    const waterScore = (summary.health.water / 8) * 50;
    const exerciseScore = (summary.health.exercise / 30) * 50;
    return Math.min(100, Math.round(waterScore + exerciseScore));
}

function calculateFinanceScore(summary) {
    const budget = 150; // 假设日预算150元
    const ratio = summary.finance.expense / budget;
    if (ratio <= 0.5) return 100;
    if (ratio <= 1) return Math.round(100 - (ratio - 0.5) * 60);
    return Math.max(0, Math.round(70 - (ratio - 1) * 50));
}

function calculateHabitsScore(summary) {
    if (summary.habits.total === 0) return 0;
    return Math.round((summary.habits.completed / summary.habits.total) * 100);
}

function generateInsights(summary) {
    const insights = [];
    
    if (summary.health.water < 8) {
        insights.push(`今天喝水还差 ${8 - summary.health.water} 杯`);
    }
    
    if (summary.health.exercise < 30) {
        insights.push(`今天还差 ${30 - summary.health.exercise} 分钟运动`);
    }
    
    if (summary.finance.expense > 100) {
        insights.push(`今日支出已达 ¥${summary.finance.expense.toFixed(2)}`);
    }
    
    if (summary.habits.completed < summary.habits.total) {
        insights.push(`还有 ${summary.habits.total - summary.habits.completed} 个习惯未打卡`);
    }
    
    return insights.length > 0 ? insights : ['今天的数据很棒，继续保持！'];
}

function generateSuggestions(summary) {
    const suggestions = [];
    
    if (summary.health.water < 8) {
        suggestions.push('建议下午3点再喝2杯水');
    }
    
    if (summary.health.exercise < 30) {
        suggestions.push('晚饭后可以散步30分钟');
    }
    
    if (summary.food.calories > 2000) {
        suggestions.push('今日热量偏高，晚餐可以清淡一些');
    }
    
    if (summary.habits.completed < summary.habits.total) {
        suggestions.push('记得打卡今天的习惯');
    }
    
    return suggestions.length > 0 ? suggestions : ['保持良好的生活习惯！'];
}

// 处理静态文件
function handleStatic(req, res) {
    let filepath = req.url === '/' ? '/index.html' : req.url;
    
    // 处理 monitor.html
    if (filepath === '/monitor.html') {
        const monitorPath = path.join(__dirname, 'public', 'monitor.html');
        if (fs.existsSync(monitorPath)) {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(fs.readFileSync(monitorPath, 'utf8'));
            return;
        }
    }
    
    filepath = path.join(__dirname, 'public', filepath);

    const ext = path.extname(filepath);
    const contentTypes = {
        '.html': 'text/html',
        '.css': 'text/css',
        '.js': 'application/javascript',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg'
    };

    const contentType = contentTypes[ext] || 'text/plain';

    fs.readFile(filepath, (err, content) => {
        if (err) {
            res.statusCode = 404;
            res.end('404 Not Found');
            return;
        }

        res.setHeader('Content-Type', contentType);
        res.end(content);
    });
}

// 启动服务器
const PORT = process.env.GOUDAN_PORT || 8080;

server.listen(PORT, () => {
    console.log('');
    console.log('🐕 李狗蛋 Web UI 已启动！');
    console.log('='.repeat(50));
    console.log(`🌐 访问地址: http://localhost:${PORT}`);
    console.log(`📊 API 地址: http://localhost:${PORT}/api/summary`);
    console.log('='.repeat(50));
    console.log('');
    console.log('💡 提示:');
    console.log('  - 按 Ctrl+C 停止服务器');
    console.log('  - 所有数据实时更新');
    console.log('  - 支持多浏览器同时访问');
    console.log('');
});

// 优雅退出
process.on('SIGINT', () => {
    console.log('\n👋 正在关闭 Web UI...');
    server.close(() => {
        console.log('✅ 服务器已关闭');
        process.exit(0);
    });
});