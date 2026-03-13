/**
 * 生活龙虾 - 天气关怀模块
 * 根据天气提供穿衣、出行、运动建议
 */

const fs = require('fs');
const path = require('path');

// 天气数据路径
const WEATHER_DATA_PATH = path.join(process.env.HOME || process.env.USERPROFILE, 
                                      '.openclaw', 'workspace', 'weather');

// 确保数据目录存在
function ensureDataDir() {
    if (!fs.existsSync(WEATHER_DATA_PATH)) {
        fs.mkdirSync(WEATHER_DATA_PATH, { recursive: true });
    }
}

// 天气关怀建议
const WeatherCare = {
    dataFile: path.join(WEATHER_DATA_PATH, 'preferences.json'),
    
    // 加载用户偏好
    loadPreferences() {
        ensureDataDir();
        try {
            if (fs.existsSync(this.dataFile)) {
                return JSON.parse(fs.readFileSync(this.dataFile, 'utf8'));
            }
        } catch (err) {
            console.error('加载天气偏好失败:', err);
        }
        
        // 默认偏好
        return {
            location: '杭州', // 默认城市
            temperatureUnit: 'celsius',
            sensitivity: 'normal', // 'cold', 'normal', 'hot'
            outdoorActivities: true,
            commute: {
                morning: '08:00',
                evening: '18:00'
            }
        };
    },
    
    // 保存用户偏好
    savePreferences(prefs) {
        ensureDataDir();
        fs.writeFileSync(this.dataFile, JSON.stringify(prefs, null, 2));
        return { success: true, preferences: prefs };
    },
    
    // 根据温度获取穿衣建议
    getClothingAdvice(temperature, weather, windSpeed = 0) {
        const prefs = this.loadPreferences();
        const temp = temperature;
        const sensitivity = prefs.sensitivity;
        
        // 基础建议
        let advice = {
            top: '',
            bottom: '',
            outerwear: '',
            accessories: [],
            umbrella: false,
            overall: ''
        };
        
        // 温度分段（考虑体感）
        const tempAdjusted = sensitivity === 'cold' ? temp - 3 : 
                            sensitivity === 'hot' ? temp + 3 : temp;
        
        if (tempAdjusted >= 30) {
            advice.top = '短袖T恤';
            advice.bottom = '短裤/薄长裤';
            advice.overall = '天气很热，穿轻薄透气的衣服';
            advice.accessories.push('太阳帽', '太阳镜');
        } else if (tempAdjusted >= 25) {
            advice.top = '短袖/薄长袖';
            advice.bottom = '长裤';
            advice.overall = '温度适宜，穿着舒适';
        } else if (tempAdjusted >= 20) {
            advice.top = '长袖衬衫';
            advice.bottom = '长裤';
            advice.outerwear = '薄外套（室内）';
            advice.overall = '温度舒适，适合外出';
        } else if (tempAdjusted >= 15) {
            advice.top = '长袖';
            advice.bottom = '长裤';
            advice.outerwear = '薄外套';
            advice.overall = '有点凉，建议带件外套';
        } else if (tempAdjusted >= 10) {
            advice.top = '长袖 + 毛衣';
            advice.bottom = '厚长裤';
            advice.outerwear = '外套/夹克';
            advice.overall = '天气较凉，注意保暖';
        } else if (tempAdjusted >= 5) {
            advice.top = '保暖内衣 + 毛衣';
            advice.bottom = '保暖裤';
            advice.outerwear = '厚外套/羽绒服';
            advice.accessories.push('围巾');
            advice.overall = '天气寒冷，注意保暖';
        } else {
            advice.top = '保暖内衣 + 毛衣';
            advice.bottom = '保暖裤';
            advice.outerwear = '厚羽绒服';
            advice.accessories.push('围巾', '手套', '帽子');
            advice.overall = '非常寒冷，减少外出';
        }
        
        // 天气因素
        if (weather.includes('雨') || weather.includes('雪')) {
            advice.umbrella = true;
            advice.outerwear += '（防水）';
            advice.accessories.push('雨伞');
        }
        
        // 风力因素
        if (windSpeed > 5) {
            advice.outerwear += '（防风）';
            advice.overall += '，风力较大';
        }
        
        return advice;
    },
    
    // 出行建议
    getTravelAdvice(weather, temperature, aqi = null) {
        const advice = {
            suitable: true,
            transportation: [],
            warnings: [],
            tips: []
        };
        
        // 天气因素
        if (weather.includes('大雨') || weather.includes('暴雨')) {
            advice.suitable = false;
            advice.warnings.push('⚠️ 大雨天气，建议减少外出');
            advice.transportation.push('地铁', '公交（室内等候）');
        } else if (weather.includes('雨')) {
            advice.warnings.push('☂️ 有雨，带好雨具');
            advice.transportation.push('地铁', '打车');
        } else if (weather.includes('雪')) {
            advice.warnings.push('❄️ 下雪，路面湿滑');
            advice.transportation.push('地铁');
        } else {
            advice.transportation.push('步行', '骑行', '地铁', '公交');
        }
        
        // 温度因素
        if (temperature > 35) {
            advice.warnings.push('🌡️ 高温天气，避免中午外出');
            advice.tips.push('多喝水', '选择阴凉路线');
        } else if (temperature < 0) {
            advice.warnings.push('🥶 天气严寒，注意防冻');
            advice.tips.push('穿保暖衣物', '缩短室外停留时间');
        }
        
        // 空气质量
        if (aqi && aqi > 150) {
            advice.warnings.push('😷 空气质量较差，建议戴口罩');
        }
        
        return advice;
    },
    
    // 运动建议
    getExerciseAdvice(weather, temperature, humidity = 50) {
        const advice = {
            indoor: [],
            outdoor: [],
            recommendation: '',
            precautions: []
        };
        
        // 户外运动条件
        const outdoorSuitable = 
            !weather.includes('雨') && 
            !weather.includes('雪') &&
            temperature >= 10 && 
            temperature <= 30 &&
            humidity <= 80;
        
        if (outdoorSuitable) {
            advice.outdoor.push('跑步', '骑行', '散步', '打球');
            advice.recommendation = '✅ 天气适合户外运动';
        } else {
            if (weather.includes('雨')) {
                advice.recommendation = '🌧️ 下雨，建议室内运动';
            } else if (temperature > 30) {
                advice.recommendation = '🌡️ 温度过高，建议室内运动或早晚时段';
                advice.precautions.push('避免中午时段', '注意补水');
            } else if (temperature < 10) {
                advice.recommendation = '🥶 温度过低，注意保暖';
                advice.precautions.push('充分热身', '穿保暖运动服');
            }
        }
        
        // 室内运动（始终推荐）
        advice.indoor.push('瑜伽', '健身操', '跳绳', '力量训练', '游泳');
        
        return advice;
    },
    
    // 综合天气关怀
    getDailyCare(weatherData) {
        const { weather, temperature, humidity, windSpeed, aqi } = weatherData;
        
        const clothing = this.getClothingAdvice(temperature, weather, windSpeed);
        const travel = this.getTravelAdvice(weather, temperature, aqi);
        const exercise = this.getExerciseAdvice(weather, temperature, humidity);
        
        return {
            clothing: clothing,
            travel: travel,
            exercise: exercise,
            summary: this.generateSummary(weather, temperature)
        };
    },
    
    // 生成天气摘要
    generateSummary(weather, temperature) {
        let summary = `今天 ${weather}，温度 ${temperature}°C`;
        
        if (weather.includes('晴')) {
            summary += '，是个好天气！';
        } else if (weather.includes('雨')) {
            summary += '，记得带伞哦！';
        } else if (weather.includes('云')) {
            summary += '，温度适中。';
        }
        
        if (temperature > 30) {
            summary += ' 注意防暑降温。';
        } else if (temperature < 10) {
            summary += ' 注意保暖。';
        }
        
        return summary;
    },
    
    // 生成天气提醒消息
    generateWeatherAlert(weatherData) {
        const care = this.getDailyCare(weatherData);
        
        let message = `🌤️ 今日天气关怀\n\n`;
        message += `${care.summary}\n\n`;
        message += `👕 穿衣建议：\n${care.clothing.overall}\n`;
        message += `  上衣：${care.clothing.top}\n`;
        message += `  外套：${care.clothing.outerwear || '不需要'}\n`;
        
        if (care.clothing.umbrella) {
            message += `  ☂️ 记得带伞\n`;
        }
        
        message += `\n🏃 运动建议：\n${care.exercise.recommendation}\n`;
        
        if (care.travel.warnings.length > 0) {
            message += `\n⚠️ 出行提醒：\n`;
            care.travel.warnings.forEach(w => message += `  ${w}\n`);
        }
        
        return message;
    }
};

// 导出模块
module.exports = {
    WeatherCare
};