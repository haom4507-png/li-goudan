#!/usr/bin/env node
/**
 * 生活龙虾 - 快速安装脚本
 * 适用于没有 ClawHub 的用户
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🦞 生活龙虾 v0.6.0 - 快速安装');
console.log('='.repeat(50));

// 检测操作系统
const isWindows = process.platform === 'win32';
const homeDir = process.env.HOME || process.env.USERPROFILE;

console.log(`\n📦 检测到系统：${isWindows ? 'Windows' : 'Unix-like'}`);

// 步骤1：检查 Node.js
console.log('\n[1/5] 检查 Node.js...');
try {
    const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim();
    console.log(`✅ Node.js ${nodeVersion}`);
    
    const majorVersion = parseInt(nodeVersion.replace('v', '').split('.')[0]);
    if (majorVersion < 18) {
        console.log('❌ 需要 Node.js 18 或更高版本');
        console.log('请从 https://nodejs.org 下载安装');
        process.exit(1);
    }
} catch (err) {
    console.log('❌ 未检测到 Node.js');
    console.log('请从 https://nodejs.org 下载安装 Node.js 18+');
    process.exit(1);
}

// 步骤2：检查 OpenClaw
console.log('\n[2/5] 检查 OpenClaw...');
try {
    const openclawVersion = execSync('openclaw --version', { encoding: 'utf8' }).trim();
    console.log(`✅ OpenClaw ${openclawVersion}`);
} catch (err) {
    console.log('❌ 未检测到 OpenClaw');
    console.log('请从 https://openclaw.ai 下载安装 OpenClaw');
    console.log('或运行：npm install -g openclaw');
    process.exit(1);
}

// 步骤3：安装技能
console.log('\n[3/5] 安装生活龙虾技能...');
try {
    // 方法1：尝试使用 ClawHub
    try {
        execSync('clawhub install life-lobster', { stdio: 'inherit' });
        console.log('✅ 通过 ClawHub 安装成功');
    } catch (err) {
        // 方法2：从本地安装
        console.log('ClawHub 不可用，从本地安装...');
        execSync('npm link', { stdio: 'inherit' });
        console.log('✅ 本地安装成功');
    }
} catch (err) {
    console.log('❌ 安装失败');
    console.log('请手动安装：');
    console.log('  cd life-lobster');
    console.log('  npm link');
    process.exit(1);
}

// 步骤4：初始化数据
console.log('\n[4/5] 初始化数据...');
const dataDir = path.join(homeDir, '.openclaw', 'workspace', 'life-lobster', 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log('✅ 数据目录已创建');
} else {
    console.log('✅ 数据目录已存在');
}

// 步骤5：测试安装
console.log('\n[5/5] 测试安装...');
try {
    const result = execSync('lobster version', { encoding: 'utf8' });
    console.log(result);
    console.log('✅ 安装测试成功');
} catch (err) {
    console.log('❌ 测试失败');
    process.exit(1);
}

// 完成
console.log('\n' + '='.repeat(50));
console.log('🎉 安装完成！');
console.log('='.repeat(50));
console.log('\n现在你可以使用：');
console.log('  lobster help         - 查看所有命令');
console.log('  lobster drink 1      - 记录喝水');
console.log('  lobster food 鸡蛋 早餐 - 记录饮食');
console.log('  lobster analyze      - 智能分析');
console.log('\n🦞 生活龙虾 - 让生活更美好！');
console.log('='.repeat(50));