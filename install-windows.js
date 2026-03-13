#!/usr/bin/env node
/**
 * Windows 用户一键安装脚本
 * 双击运行即可
 */

const { execSync } = require('child_process');
const path = require('path');

console.log('🦞 生活龙虾 - Windows 一键安装');
console.log('='.repeat(50));
console.log('\n正在安装，请稍候...\n');

try {
    // 运行安装脚本
    require('./quick-install.js');
} catch (err) {
    console.log('\n❌ 安装失败');
    console.log('错误信息：', err.message);
    console.log('\n请尝试手动安装：');
    console.log('1. 打开 PowerShell');
    console.log('2. 运行：npm install -g openclaw');
    console.log('3. 运行：clawhub install life-lobster');
    console.log('\n或访问：https://github.com/haom4507/life-lobster');
}

console.log('\n按任意键退出...');
process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.on('data', process.exit.bind(process, 0));