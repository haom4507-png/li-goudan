#!/usr/bin/env node
/**
 * 生活龙虾 - OpenClaw 安装脚本
 */

const fs = require('fs');
const path = require('path');

console.log('🦞 生活龙虾 - 安装中...\n');

// 1. 创建数据目录
const dataDir = path.join(process.env.HOME || process.env.USERPROFILE, 
                          '.openclaw', 'workspace', 'life-lobster', 'data');

if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log('✅ 数据目录已创建:', dataDir);
} else {
    console.log('✅ 数据目录已存在:', dataDir);
}

// 2. 初始化数据文件（全部为空）
const dataFiles = {
    'health.json': {},  // 首次使用时自动初始化为 {water: 0, exercise: 0}
    'shopping.json': { items: [] },
    'family.json': { members: [] },
    'housework.json': { tasks: [] }
};

Object.entries(dataFiles).forEach(([filename, defaultData]) => {
    const filepath = path.join(dataDir, filename);
    if (!fs.existsSync(filepath)) {
        fs.writeFileSync(filepath, JSON.stringify(defaultData, null, 2));
        console.log(`✅ 初始化数据文件: ${filename}`);
    } else {
        console.log(`✅ 数据文件已存在: ${filename}`);
    }
});

// 3. 添加命令行别名（可选）
console.log('\n📋 安装完成！');
console.log('\n使用方法:');
console.log('  lobster drink 1        - 记录喝水');
console.log('  lobster health         - 查看健康状态');
console.log('  lobster add-item 牛奶  - 添加购物清单');
console.log('  lobster story          - 听睡前故事');
console.log('  lobster help           - 查看所有命令');
console.log('\n或者直接在 OpenClaw 中对话使用！');
console.log('\n🦞 生活龙虾 - 让每个家庭都有一只贴心的龙虾！');