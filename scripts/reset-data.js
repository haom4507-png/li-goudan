#!/usr/bin/env node
/**
 * 生活龙虾 - 数据清理工具
 * 重置所有数据到初始状态
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(process.env.HOME || process.env.USERPROFILE, 
                            '.openclaw', 'workspace', 'life-lobster', 'data');

console.log('🦞 生活龙虾 - 数据清理工具');
console.log('='.repeat(40));

// 重置所有数据文件
const resetFiles = {
    'health.json': {},
    'shopping.json': { items: [] },
    'family.json': { members: [] },
    'housework.json': { tasks: [] }
};

Object.entries(resetFiles).forEach(([filename, defaultData]) => {
    const filepath = path.join(DATA_DIR, filename);
    fs.writeFileSync(filepath, JSON.stringify(defaultData, null, 2));
    console.log(`✅ 已重置: ${filename}`);
});

console.log('\n' + '='.repeat(40));
console.log('🎉 所有数据已清理完成！');
console.log('\n现在所有数据都是初始状态（0 或 空）');
console.log('可以重新开始记录了！\n');