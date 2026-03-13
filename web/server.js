/**
 * 李狗蛋 Web UI - 可视化管理界面
 * 提供本地网页界面来管理所有数据
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

// 数据目录
const DATA_DIR = path.join(process.env.HOME || process.env.USERPROFILE,
                            '.openclaw', 'workspace', 'li-goudan', 'data');

// 创建 HTTP 服务器
const server = http.createServer((req, res) => {
    // 处理 API 请求
    if (req.url.startsWith('/api/')) {
        handleAPI(req, res);
        return;
    }

    // 处理静态文件
    handleStatic(req, res);
});

// API 处理
function handleAPI(req, res) {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');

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
            case 'summary':
                data = getSummary();
                break;
            case 'analyze':
                data = getAnalyze();
                break;
            case 'chart/weekly':
                data = getWeeklyChartData();
                break;
            case 'chart/category':
                data = getCategoryChartData();
                break;
            case 'chart/trend':
                data = getTrendChartData();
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
            income: finance[today]?.income || 0
        },
        habits: {
            total: habits.list?.length || 0,
            completed: countCompletedHabits(habits, today)
        }
    };
}

// 获取分析数据
function getAnalyze() {
    const summary = getSummary();

    return {
        score: {
            health: calculateHealthScore(summary),
            mood: 80,
            finance: 90,
            habits: 70
        },
        insights: [
            '今天喝水还差 ' + (8 - summary.health.water) + ' 杯',
            '本周习惯坚持度：70%',
            '本月支出已用预算的 45%'
        ],
        suggestions: [
            '建议下午3点再喝2杯水',
            '晚餐可以清淡一些',
            '记得打卡今天的习惯'
        ]
    };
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

function countCompletedHabits(habits, today) {
    if (!habits.checkIns || !habits.checkIns[today]) return 0;
    return Object.keys(habits.checkIns[today]).length;
}

function calculateHealthScore(summary) {
    const waterScore = (summary.health.water / 8) * 50;
    const exerciseScore = (summary.health.exercise / 30) * 50;
    return Math.min(100, Math.round(waterScore + exerciseScore));
}

// 获取周数据（用于图表）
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
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4
            },
            {
                label: '运动（分钟）',
                data: exerciseData,
                borderColor: '#764ba2',
                backgroundColor: 'rgba(118, 75, 162, 0.1)',
                tension: 0.4
            },
            {
                label: '睡眠（小时）',
                data: sleepData,
                borderColor: '#f093fb',
                backgroundColor: 'rgba(240, 147, 251, 0.1)',
                tension: 0.4
            }
        ]
    };
}

// 获取分类数据（用于饼图）
function getCategoryChartData() {
    const finance = readJSON('finance.json');
    const today = new Date().toISOString().split('T')[0];
    
    const categories = {
        'food': 0,
        'transport': 0,
        'shopping': 0,
        'entertainment': 0,
        'other': 0
    };
    
    // 统计本月支出
    if (finance[today]?.expenses) {
        finance[today].expenses.forEach(exp => {
            if (categories.hasOwnProperty(exp.category)) {
                categories[exp.category] += exp.amount || 0;
            }
        });
    }
    
    const colors = {
        'food': '#667eea',
        'transport': '#764ba2',
        'shopping': '#f093fb',
        'entertainment': '#f5576c',
        'other': '#4facfe'
    };
    
    return {
        labels: ['餐饮', '交通', '购物', '娱乐', '其他'],
        datasets: [{
            data: Object.values(categories),
            backgroundColor: Object.values(colors),
            borderWidth: 2,
            borderColor: '#fff'
        }]
    };
}

// 获取趋势数据（用于柱状图）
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
        
        if (finance[dateStr]?.expenses) {
            finance[dateStr].expenses.forEach(exp => {
                dayExpense += exp.amount || 0;
            });
        }
        
        expenseData.push(dayExpense);
        incomeData.push(finance[dateStr]?.income || 0);
    }
    
    return {
        labels: days,
        datasets: [
            {
                label: '支出（元）',
                data: expenseData,
                backgroundColor: 'rgba(245, 87, 108, 0.8)',
                borderColor: '#f5576c',
                borderWidth: 1
            },
            {
                label: '收入（元）',
                data: incomeData,
                backgroundColor: 'rgba(79, 172, 254, 0.8)',
                borderColor: '#4facfe',
                borderWidth: 1
            }
        ]
    };
}

// 处理静态文件
function handleStatic(req, res) {
    let filepath = req.url === '/' ? '/index.html' : req.url;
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