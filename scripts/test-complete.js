#!/usr/bin/env node
/**
 * 生活龙虾 v0.6.0 - 完整功能测试
 */

const { execSync } = require('child_process');
const path = require('path');

const lobsterPath = path.join(__dirname, 'lobster.js');

console.log('🦞 生活龙虾 v0.6.0 - 完整功能测试');
console.log('='.repeat(50));

let testCount = 0;
let passCount = 0;

function test(name, command) {
    testCount++;
    console.log(`\n[测试 ${testCount}] ${name}`);
    console.log('-'.repeat(40));
    
    try {
        const result = execSync(`node ${lobsterPath} ${command}`, { 
            encoding: 'utf8',
            cwd: __dirname
        });
        console.log(result);
        passCount++;
        console.log('✅ 通过');
    } catch (error) {
        console.log('❌ 失败');
        console.log(error.stdout || error.message);
    }
}

// 1. 基础功能测试
console.log('\n📦 基础功能测试');
test('帮助信息', 'help');
test('版本信息', 'version');

// 2. 健康管理测试
console.log('\n💧 健康管理');
test('记录喝水', 'drink 1');
test('记录运动', 'exercise 30');
test('查看健康状态', 'health');

// 3. 饮食记录测试
console.log('\n🍽️ 饮食记录');
test('记录早餐', 'food 包子 早餐');
test('查看饮食记录', 'food');

// 4. 财务管理测试
console.log('\n💰 财务管理');
test('记录支出', 'expense 50 food 午餐');
test('查看财务', 'finance');

// 5. 习惯追踪测试
console.log('\n✅ 习惯追踪');
test('添加习惯', 'add-habit 测试习惯 daily');
test('查看习惯', 'habits');

// 6. 心情日记测试
console.log('\n😊 心情日记');
test('记录心情', 'mood good 测试心情');
test('查看心情', 'moods');

// 7. 智能功能测试
console.log('\n🧠 智能功能');
test('智能分析', 'analyze');
test('智能建议', 'suggest');

// 8. 配置系统测试
console.log('\n⚙️ 配置系统');
test('查看配置', 'config show');

// 总结
console.log('\n' + '='.repeat(50));
console.log(`测试完成：${passCount}/${testCount} 通过`);
console.log('='.repeat(50));

if (passCount === testCount) {
    console.log('🎉 所有测试通过！v0.6.0 完美版本！');
    process.exit(0);
} else {
    console.log('⚠️ 部分测试失败');
    process.exit(1);
}