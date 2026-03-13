/**
 * 生活龙虾 - 实时交互示例
 * 模拟用户与龙虾的对话
 */

const LifeLobster = require('../src/index').LifeLobster;

// 创建龙虾实例
const lobster = new LifeLobster();

console.log(lobster.welcome());
console.log('\n' + '='.repeat(50) + '\n');

// 模拟对话
const conversations = [
    {
        user: '今天状态怎么样？',
        action: () => lobster.getTodayOverview()
    },
    {
        user: '喝了一杯水',
        action: () => lobster.processCommand('喝了一杯水')
    },
    {
        user: '今天喝水了吗？',
        action: () => lobster.processCommand('今天喝水了吗？')
    },
    {
        user: '运动了30分钟',
        action: () => lobster.processCommand('运动了30分钟')
    },
    {
        user: '添加购物清单：牛奶2盒、鸡蛋1斤',
        action: () => lobster.processCommand('添加购物清单：牛奶2盒、鸡蛋1斤')
    },
    {
        user: '看看购物清单',
        action: () => lobster.processCommand('购物清单')
    },
    {
        user: '今天天气怎么样？',
        action: () => lobster.processCommand('今天天气怎么样？')
    },
    {
        user: '今天谁做家务？',
        action: () => lobster.processCommand('家务分配')
    },
    {
        user: '讲个睡前故事',
        action: () => lobster.processCommand('讲个睡前故事')
    }
];

// 执行对话
conversations.forEach((conv, index) => {
    console.log(`\n[用户]: ${conv.user}`);
    const response = conv.action();
    console.log(`\n[龙虾]: ${response.message || response}`);
    
    if (index < conversations.length - 1) {
        console.log('\n' + '-'.repeat(50));
    }
});

console.log('\n\n' + '='.repeat(50));
console.log('🦞 交互示例完成！');
console.log('='.repeat(50));