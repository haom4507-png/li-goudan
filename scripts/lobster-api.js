/**
 * 生活龙虾 - 真实 API 集成
 * 天气、营养、汇率等真实数据
 */

const https = require('https');
const http = require('http');

// ============ 天气 API ============

const WeatherAPI = {
    // 使用 wttr.in（免费，无需API密钥）
    async getWeather(city = 'Hangzhou') {
        return new Promise((resolve, reject) => {
            const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1`;
            
            https.get(url, (res) => {
                let data = '';
                
                res.on('data', (chunk) => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    try {
                        const weather = JSON.parse(data);
                        
                        const current = weather.current_condition[0];
                        const today = weather.weather[0];
                        
                        resolve({
                            success: true,
                            data: {
                                city: weather.nearest_area[0].areaName[0].value,
                                temperature: parseInt(current.temp_C),
                                feelsLike: parseInt(current.FeelsLikeC),
                                humidity: parseInt(current.humidity),
                                weather: current.weatherDesc[0].value,
                                windSpeed: parseInt(current.windspeedKmph),
                                uvIndex: parseInt(current.uvIndex),
                                maxTemp: parseInt(today.maxtempC),
                                minTemp: parseInt(today.mintempC),
                                sunrise: today.astronomy[0].sunrise,
                                sunset: today.astronomy[0].sunset
                            }
                        });
                    } catch (err) {
                        reject({ success: false, error: err.message });
                    }
                });
            }).on('error', (err) => {
                reject({ success: false, error: err.message });
            });
        });
    },
    
    // 生成天气建议
    getWeatherAdvice(weatherData) {
        const advice = {
            clothing: '',
            exercise: '',
            warnings: [],
            tips: []
        };
        
        // 穿衣建议
        if (weatherData.temperature >= 30) {
            advice.clothing = '👕 建议：短袖T恤 + 短裤 + 防晒';
            advice.tips.push('高温天气，注意防暑降温');
        } else if (weatherData.temperature >= 20) {
            advice.clothing = '👕 建议：长袖衬衫 + 薄外套';
        } else if (weatherData.temperature >= 10) {
            advice.clothing = '👕 建议：保暖内衣 + 毛衣 + 外套';
        } else {
            advice.clothing = '👕 建议：保暖内衣 + 毛衣 + 厚羽绒服';
            advice.tips.push('天气寒冷，注意保暖');
        }
        
        // 运动建议
        if (weatherData.weather.includes('雨') || weatherData.weather.includes('雪')) {
            advice.exercise = '🏃 建议：室内运动（瑜伽、健身操、跳绳）';
            advice.warnings.push('今天有雨/雪，不适合户外运动');
        } else if (weatherData.temperature >= 10 && weatherData.temperature <= 30) {
            advice.exercise = '🏃 建议：适合户外运动（跑步、骑行、散步）';
        } else {
            advice.exercise = '🏃 建议：室内运动或选择合适时段';
        }
        
        // 紫外线警告
        if (weatherData.uvIndex >= 6) {
            advice.warnings.push('☀️ 紫外线强，注意防晒');
        }
        
        // 大风警告
        if (weatherData.windSpeed >= 30) {
            advice.warnings.push('💨 风力较大，注意安全');
        }
        
        return advice;
    }
};

// ============ 营养 API ============

const NutritionAPI = {
    // 本地营养数据库（常用食物）
    localDatabase: {
        // 主食
        '米饭': { calories: 116, protein: 2.6, carbs: 25.9, fat: 0.3 },
        '面条': { calories: 138, protein: 4.5, carbs: 28, fat: 1.2 },
        '馒头': { calories: 223, protein: 7, carbs: 47, fat: 1.1 },
        '包子': { calories: 230, protein: 8, carbs: 40, fat: 4 },
        '饺子': { calories: 240, protein: 9, carbs: 35, fat: 6 },
        
        // KFC
        '热辣香骨鸡': { calories: 450, protein: 25, carbs: 20, fat: 30 },
        '原味鸡': { calories: 320, protein: 20, carbs: 10, fat: 24 },
        '香辣鸡腿堡': { calories: 570, protein: 28, carbs: 48, fat: 28 },
        '薯条（中）': { calories: 340, protein: 4, carbs: 44, fat: 16 },
        
        // 饮料
        '可乐': { calories: 139, protein: 0, carbs: 35, fat: 0 },
        '雪碧': { calories: 136, protein: 0, carbs: 34, fat: 0 },
        '牛奶': { calories: 120, protein: 8, carbs: 12, fat: 5 },
        '豆浆': { calories: 80, protein: 7, carbs: 8, fat: 3 },
        
        // 早餐
        '油条': { calories: 386, protein: 7, carbs: 52, fat: 17 },
        '鸡蛋': { calories: 75, protein: 7, carbs: 0.6, fat: 5 },
        '面包': { calories: 265, protein: 9, carbs: 50, fat: 3 },
        
        // 蔬菜水果
        '苹果': { calories: 52, protein: 0.3, carbs: 14, fat: 0.2 },
        '香蕉': { calories: 93, protein: 1.2, carbs: 23, fat: 0.2 },
        '蔬菜': { calories: 25, protein: 2, carbs: 5, fat: 0.2 },
        
        // 肉类
        '猪肉': { calories: 143, protein: 20, carbs: 0.3, fat: 7 },
        '牛肉': { calories: 125, protein: 22, carbs: 0, fat: 4 },
        '鸡肉': { calories: 167, protein: 25, carbs: 0.3, fat: 7 },
        '鱼': { calories: 100, protein: 20, carbs: 0, fat: 2 }
    },
    
    // 查询营养信息
    getNutrition(food) {
        // 先查本地数据库
        if (this.localDatabase[food]) {
            return {
                success: true,
                source: 'local',
                data: {
                    food: food,
                    ...this.localDatabase[food]
                }
            };
        }
        
        // 模糊匹配
        const fuzzyMatch = this.fuzzySearch(food);
        if (fuzzyMatch) {
            return {
                success: true,
                source: 'local',
                match: fuzzyMatch,
                data: {
                    food: fuzzyMatch,
                    ...this.localDatabase[fuzzyMatch]
                }
            };
        }
        
        // 未找到
        return {
            success: false,
            message: `未找到"${food}"的营养信息，建议手动输入卡路里`
        };
    },
    
    // 模糊搜索
    fuzzySearch(query) {
        const foods = Object.keys(this.localDatabase);
        
        // 完全匹配
        if (foods.includes(query)) {
            return query;
        }
        
        // 包含匹配
        for (const food of foods) {
            if (food.includes(query) || query.includes(food)) {
                return food;
            }
        }
        
        // 拼音匹配等（可以扩展）
        return null;
    },
    
    // 添加自定义食物
    addCustomFood(name, calories, protein = 0, carbs = 0, fat = 0) {
        this.localDatabase[name] = { calories, protein, carbs, fat };
        return {
            success: true,
            message: `已添加自定义食物：${name}`
        };
    },
    
    // 列出所有食物
    listAllFoods() {
        return Object.keys(this.localDatabase).sort();
    }
};

// ============ 汇率 API ============

const CurrencyAPI = {
    // 使用 exchangerate-api（免费）
    async getExchangeRate(from = 'USD', to = 'CNY') {
        return new Promise((resolve, reject) => {
            const url = `https://api.exchangerate-api.com/v4/latest/${from}`;
            
            https.get(url, (res) => {
                let data = '';
                
                res.on('data', (chunk) => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    try {
                        const rates = JSON.parse(data);
                        
                        if (rates.rates && rates.rates[to]) {
                            resolve({
                                success: true,
                                data: {
                                    from: from,
                                    to: to,
                                    rate: rates.rates[to],
                                    date: rates.date
                                }
                            });
                        } else {
                            reject({ success: false, error: '未找到汇率信息' });
                        }
                    } catch (err) {
                        reject({ success: false, error: err.message });
                    }
                });
            }).on('error', (err) => {
                reject({ success: false, error: err.message });
            });
        });
    },
    
    // 货币转换
    async convert(amount, from = 'USD', to = 'CNY') {
        try {
            const rate = await this.getExchangeRate(from, to);
            const converted = amount * rate.data.rate;
            
            return {
                success: true,
                data: {
                    original: { amount, currency: from },
                    converted: { amount: converted.toFixed(2), currency: to },
                    rate: rate.data.rate
                }
            };
        } catch (err) {
            return {
                success: false,
                error: err.error || err.message
            };
        }
    }
};

// ============ 新闻 API ============

const NewsAPI = {
    // 获取简单新闻（使用公开 API）
    async getTopNews(category = 'general') {
        // 这里可以使用免费的新闻 API
        // 例如：https://newsapi.org/
        return {
            success: false,
            message: '新闻功能需要配置 API 密钥'
        };
    }
};

module.exports = {
    WeatherAPI,
    NutritionAPI,
    CurrencyAPI,
    NewsAPI
};