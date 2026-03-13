#!/usr/bin/env node
/**
 * 生活龙虾 - 完整功能测试
 */

const { execSync } = require('child_process');
const path = require('path');

const lobsterPath = path.join(__dirname, 'lobster.js');

console.log('🦞 生活龙虾 - 完整功能测试');
console.log('='.repeat(50));

let testCount = 0;
let passCount = 0;

function test(name, command) {
    testCount++;
    console.log(`\n测试 ${testCount}: ${name}`);
    console.log('-'.repeat(30));
    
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
        console.log(error.message);
    }
}

// 健康管理测试
console.log('\n💧 健康管理测试');
test('记录喝水', 'drink 1');
test('记录运动', 'exercise 30');
test('查看健康状态', 'health');

// 购物清单测试
console.log('\n🛒 购物清单测试');
test('添加商品', 'add-item 苹果 3');
test('查看清单', 'list');

// 家庭管理测试
console.log('\n👨‍👩‍👧‍👦 家庭管理测试');
test('添加家庭成员', 'add-member 爸爸 parent');
test('查看成员', 'members');
test('添加家务', 'add-task 洗碗 爸爸');
test('查看家务', 'tasks');

// 天气关怀测试
console.log('\n🌤️ 天气关怀测试');
test('穿衣建议', 'clothing 18');
test('运动建议', 'exercise-advice 晴 20');

// 故事测试
console.log('\n🎙️ 故事测试');
test('随机故事', 'story');

// 总结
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