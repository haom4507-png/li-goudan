// ============ 饮食记录模块 ============

const FoodManager = {
    file: 'food.json',
    
    // 记录饮食
    logFood(food, meal = '早餐', calories = null, note = '') {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        if (!data[today]) {
            data[today] = { meals: [] };
        }
        
        const entry = {
            id: Date.now(),
            food: food,
            meal: meal, // 早餐/午餐/晚餐/加餐
            calories: calories,
            note: note,
            time: new Date().toISOString()
        };
        
        data[today].meals.push(entry);
        saveData(this.file, data);
        
        let message = `🍽️ 已记录${meal}：${food}`;
        if (calories) {
            message += `\n🔥 热量：${calories} 卡路里`;
        }
        if (note) {
            message += `\n📝 ${note}`;
        }
        
        return {
            success: true,
            message,
            data: entry
        };
    },
    
    // 查看今日饮食
    getTodayFood() {
        const today = getTodayStr();
        const data = loadData(this.file);
        
        if (!data[today] || data[today].meals.length === 0) {
            return {
                success: true,
                message: '🍽️ 今日饮食记录\n\n还没有记录任何饮食'
            };
        }
        
        const meals = data[today].meals;
        let message = `🍽️ 今日饮食记录\n`;
        message += `==================\n\n`;
        
        const mealGroups = {
            '早餐': [],
            '午餐': [],
            '晚餐': [],
            '加餐': []
        };
        
        meals.forEach(m => {
            if (mealGroups[m.meal]) {
                mealGroups[m.meal].push(m);
            }
        });
        
        let totalCalories = 0;
        
        Object.keys(mealGroups).forEach(meal => {
            if (mealGroups[meal].length > 0) {
                message += `${meal}：\n`;
                mealGroups[meal].forEach(m => {
                    message += `  • ${m.food}`;
                    if (m.calories) {
                        message += ` (${m.calories}卡)`;
                        totalCalories += m.calories;
                    }
                    message += `\n`;
                });
                message += `\n`;
            }
        });
        
        if (totalCalories > 0) {
            message += `🔥 今日总热量：${totalCalories} 卡路里`;
        }
        
        return {
            success: true,
            message
        };
    },
    
    // 食物热量参考（常见食物）
    getCalorieReference(food) {
        const calorieDB = {
            '热辣香骨鸡': 280,
            '原味鸡': 320,
            '香辣鸡腿堡': 550,
            '薯条（中）': 340,
            '可乐（中）': 180,
            '米饭（一碗）': 230,
            '面条（一碗）': 280,
            '包子': 200,
            '油条': 380,
            '豆浆': 80,
            '牛奶': 120,
            '鸡蛋': 75,
            '苹果': 52,
            '香蕉': 90
        };
        
        return calorieDB[food] || null;
    }
};

// 添加到命令行接口
case 'food':
case 'eat':
    if (params.length >= 1) {
        const food = params[0];
        const meal = params[1] || '早餐';
        const calories = params[2] ? parseInt(params[2]) : FoodManager.getCalorieReference(food);
        const note = params.slice(3).join(' ');
        result = FoodManager.logFood(food, meal, calories, note);
    } else {
        result = FoodManager.getTodayFood();
    }
    break;