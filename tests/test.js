// 生活龙虾测试套件

const assert = require('assert');
const path = require('path');

console.log('🦞 生活龙虾 - 测试套件');
console.log('='.repeat(50));

// 导入模块
const WaterReminder = require('../src/health-reminder').WaterReminder;
const ExerciseReminder = require('../src/health-reminder').ExerciseReminder;
const ShoppingList = require('../src/shopping-list').ShoppingList;
const FamilyManager = require('../src/family-memo').FamilyManager;
const HouseworkManager = require('../src/family-memo').HouseworkManager;
const WeatherCare = require('../src/weather-care').WeatherCare;

let testCount = 0;
let passCount = 0;

function test(name, fn) {
    testCount++;
    try {
        fn();
        passCount++;
        console.log(`✅ ${name}`);
    } catch (error) {
        console.log(`❌ ${name}`);
        console.log(`   Error: ${error.message}`);
    }
}

// 健康提醒测试
console.log('\n💧 健康提醒测试');
console.log('-'.repeat(30));

test('喝水提醒 - 初始化', () => {
    const today = WaterReminder.initToday();
    assert(today !== undefined);
    assert(today.goal === 8);
});

test('喝水提醒 - 记录喝水', () => {
    const result = WaterReminder.drinkGlass();
    assert(result.success === true);
    assert(result.glasses > 0);
});

test('喝水提醒 - 获取进度', () => {
    const progress = WaterReminder.getTodayProgress();
    assert(progress !== undefined);
    assert(progress.goal === 8);
});

test('运动提醒 - 记录运动', () => {
    const result = ExerciseReminder.logExercise(30, '跑步');
    assert(result.success === true);
    assert(result.minutes >= 30);
});

test('运动建议', () => {
    const suggestion = ExerciseReminder.getExerciseSuggestion('rainy');
    assert(suggestion.includes('室内'));
});

// 购物清单测试
console.log('\n🛒 购物清单测试');
console.log('-'.repeat(30));

test('添加商品', () => {
    const result = ShoppingList.addItem('test', '测试商品', 1, '食品');
    assert(result.success === true);
    assert(result.item.name === '测试商品');
});

test('获取清单', () => {
    const list = ShoppingList.getList('test');
    assert(list.success === true);
    assert(list.list.pending.length > 0);
});

test('按分类查看', () => {
    const categorized = ShoppingList.getItemsByCategory('test');
    assert(categorized.success === true);
});

test('智能分类', () => {
    const category = ShoppingList.suggestCategory('苹果');
    assert(category === '蔬菜水果');
});

// 家庭管理测试
console.log('\n👨‍👩‍👧‍👦 家庭管理测试');
console.log('-'.repeat(30));

test('添加家庭成员', () => {
    const result = FamilyManager.addMember('测试成员', 'parent');
    assert(result.success === true);
});

test('获取所有成员', () => {
    const members = FamilyManager.getAllMembers();
    assert(members.success === true);
    assert(members.members.length > 0);
});

test('添加家务', () => {
    const result = HouseworkManager.addTask('测试家务', '爸爸', 'daily');
    assert(result.success === true);
});

test('完成家务', () => {
    const tasks = HouseworkManager.getTodayTasks();
    if (tasks.tasks.length > 0) {
        const result = HouseworkManager.completeTask(tasks.tasks[0].id, '爸爸');
        assert(result.success === true);
    }
});

// 天气关怀测试
console.log('\n🌤️ 天气关怀测试');
console.log('-'.repeat(30));

test('穿衣建议 - 热天', () => {
    const advice = WeatherCare.getClothingAdvice(35, '晴');
    assert(advice.top.includes('短袖'));
});

test('穿衣建议 - 冷天', () => {
    const advice = WeatherCare.getClothingAdvice(5, '阴');
    assert(advice.outerwear.includes('羽绒服'));
});

test('运动建议 - 下雨天', () => {
    const advice = WeatherCare.getExerciseAdvice('大雨', 25);
    assert(advice.recommendation.includes('室内'));
});

test('出行建议 - 高温', () => {
    const advice = WeatherCare.getTravelAdvice('晴', 38);
    assert(advice.warnings.length > 0);
});

// 输出测试结果
console.log('\n' + '='.repeat(50));
console.log(`测试完成：${passCount}/${testCount} 通过`);
console.log('='.repeat(50));

if (passCount === testCount) {
    console.log('✅ 所有测试通过！');
    process.exit(0);
} else {
    console.log('❌ 部分测试失败');
    process.exit(1);
}