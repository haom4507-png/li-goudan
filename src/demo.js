/**
 * 生活龙虾 - 完整演示脚本
 * 展示所有核心功能
 */

const path = require('path');

// 导入核心模块
const WaterReminder = require('./health-reminder').WaterReminder;
const ExerciseReminder = require('./health-reminder').ExerciseReminder;
const ShoppingList = require('./shopping-list').ShoppingList;
const FamilyManager = require('./family-memo').FamilyManager;
const HouseworkManager = require('./family-memo').HouseworkManager;
const FamilyMemo = require('./family-memo').FamilyMemo;
const WeatherCare = require('./weather-care').WeatherCare;
const stories = require('./demo-stories');

console.log('🦞 生活龙虾 - 功能演示开始');
console.log('='.repeat(50));

// 演示函数
async function runDemo() {
    console.log('\n📅 1. 日程管理演示');
    console.log('-'.repeat(30));
    console.log('✅ reminder 技能已安装');
    console.log('功能：自然语言添加提醒、多次提醒、重复事件');
    console.log('示例："后天上午10点有个会议"');
    
    console.log('\n💧 2. 健康提醒演示');
    console.log('-'.repeat(30));
    
    // 喝水提醒
    console.log('【喝水提醒】');
    const waterResult = WaterReminder.drinkGlass();
    console.log(`  ${waterResult.progress} (${waterResult.percentage}%)`);
    
    const waterProgress = WaterReminder.getTodayProgress();
    console.log(`  今日进度：${waterProgress.glasses}/${waterProgress.goal} 杯`);
    console.log(`  还需要喝：${waterProgress.remaining} 杯`);
    
    // 运动提醒
    console.log('\n【运动提醒】');
    const exerciseResult = ExerciseReminder.logExercise(15, '跑步');
    console.log(`  ${exerciseResult.progress} (${exerciseResult.percentage}%)`);
    
    const exerciseProgress = ExerciseReminder.getTodayProgress();
    console.log(`  今日运动：${exerciseProgress.minutes}/${exerciseProgress.goal} 分钟`);
    
    // 运动建议
    const suggestion = ExerciseReminder.getExerciseSuggestion('sunny');
    console.log(`  💡 建议：${suggestion}`);
    
    console.log('\n🛒 3. 购物清单演示');
    console.log('-'.repeat(30));
    
    // 添加购物清单
    const items = [
        { name: '牛奶', quantity: 2, category: '饮料' },
        { name: '鸡蛋', quantity: 1, category: '食品' },
        { name: '蔬菜', quantity: 3, category: '蔬菜水果' },
        { name: '洗衣液', quantity: 1, category: '清洁用品' }
    ];
    
    items.forEach(item => {
        const result = ShoppingList.addItem('default', item.name, item.quantity, item.category);
        console.log(`  ${result.message}`);
    });
    
    // 查看清单
    const list = ShoppingList.getList('default');
    console.log(`\n  📋 当前购物清单（${list.list.pendingCount} 项）：`);
    list.list.pending.forEach((item, index) => {
        console.log(`    ${index + 1}. ${item.name} (${item.quantity}) - ${item.category}`);
    });
    
    // 按分类查看
    const categorized = ShoppingList.getItemsByCategory('default');
    console.log('\n  📂 按分类查看：');
    Object.keys(categorized.categories).forEach(category => {
        console.log(`    ${category}：${categorized.categories[category].map(i => i.name).join(', ')}`);
    });
    
    console.log('\n👨‍👩‍👧‍👦 4. 家庭管理演示');
    console.log('-'.repeat(30));
    
    // 添加家庭成员
    FamilyManager.addMember('爸爸', 'parent', '1975-03-15');
    FamilyManager.addMember('妈妈', 'parent', '1978-06-20');
    FamilyManager.addMember('小明', 'child', '2015-09-01');
    
    const members = FamilyManager.getAllMembers();
    console.log(`  家庭成员（${members.members.length} 人）：`);
    members.members.forEach(m => {
        console.log(`    - ${m.name} (${m.role})`);
    });
    
    // 家务分配
    console.log('\n  🧹 家务分配：');
    HouseworkManager.addTask('洗碗', '爸爸', 'daily', 'easy');
    HouseworkManager.addTask('拖地', '妈妈', 'weekly', 'medium');
    HouseworkManager.addTask('整理房间', '小明', 'daily', 'easy');
    
    const todayTasks = HouseworkManager.getTodayTasks();
    console.log(`    今日家务（${todayTasks.tasks.length} 项）：`);
    todayTasks.tasks.forEach(task => {
        const assignee = task.assignedTo || '未分配';
        console.log(`      - ${task.name} → ${assignee}`);
    });
    
    // 完成一个任务
    HouseworkManager.completeTask(todayTasks.tasks[0].id, '爸爸');
    console.log(`    ✅ 爸爸完成了洗碗！`);
    
    // 家庭备忘
    console.log('\n  📝 家庭备忘：');
    FamilyMemo.addMemo('明天记得交水电费', 'important', 'high', '妈妈');
    FamilyMemo.addMemo('周末去公园玩', 'general', 'normal', '小明');
    
    const memos = FamilyMemo.getPendingMemos();
    console.log(`    待办备忘（${memos.memos.length} 项）：`);
    memos.memos.forEach(memo => {
        console.log(`      - ${memo.content} (${memo.author})`);
    });
    
    console.log('\n🌤️ 5. 天气关怀演示');
    console.log('-'.repeat(30));
    
    // 模拟天气数据
    const weatherData = {
        weather: '多云',
        temperature: 22,
        humidity: 60,
        windSpeed: 3,
        aqi: 85
    };
    
    const weatherCare = WeatherCare.getDailyCare(weatherData);
    console.log(`  天气：${weatherData.weather} ${weatherData.temperature}°C`);
    
    console.log(`\n  👕 穿衣建议：`);
    console.log(`    ${weatherCare.clothing.overall}`);
    console.log(`    上衣：${weatherCare.clothing.top}`);
    console.log(`    外套：${weatherCare.clothing.outerwear || '不需要'}`);
    
    console.log(`\n  🏃 运动建议：`);
    console.log(`    ${weatherCare.exercise.recommendation}`);
    console.log(`    户外：${weatherCare.exercise.outdoor.join(', ')}`);
    console.log(`    室内：${weatherCare.exercise.indoor.join(', ')}`);
    
    if (weatherCare.travel.warnings.length > 0) {
        console.log(`\n  ⚠️ 出行提醒：`);
        weatherCare.travel.warnings.forEach(w => console.log(`    ${w}`));
    }
    
    console.log('\n🎙️ 6. 睡前故事演示');
    console.log('-'.repeat(30));
    
    const story = stories.getRandomStory('classic');
    console.log(`  📖 故事：《${story.name}》`);
    console.log(`  ⏱️ 时长：${story.duration}`);
    console.log(`  👶 适合年龄：${story.age}`);
    console.log(`  💡 寓意：${story.moral}`);
    console.log(`\n  内容预览：`);
    console.log(story.content.substring(0, 150) + '...');
    
    console.log('\n📊 7. 数据统计演示');
    console.log('-'.repeat(30));
    
    // 健康数据
    const finalWater = WaterReminder.getTodayProgress();
    const finalExercise = ExerciseReminder.getTodayProgress();
    
    console.log(`  💧 喝水：${finalWater.progress} (${finalWater.percentage}%)`);
    console.log(`  🏃 运动：${finalExercise.progress} (${finalExercise.percentage}%)`);
    
    // 家务统计
    const houseworkStats = HouseworkManager.getStats();
    console.log(`\n  🧹 家务完成情况：`);
    Object.keys(houseworkStats.stats).forEach(name => {
        console.log(`    ${name}：${houseworkStats.stats[name].count} 次`);
    });
    
    console.log('\n✅ 演示完成！');
    console.log('='.repeat(50));
    console.log('🦞 生活龙虾 - 让生活更美好');
}

// 运行演示
runDemo().catch(console.error);