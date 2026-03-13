#!/bin/bash
# 生活龙虾 - Unix/Linux/macOS 一键安装脚本

echo "🦞 生活龙虾 - Unix 一键安装"
echo "=================================================="
echo ""
echo "正在安装，请稍候..."
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 未检测到 Node.js"
    echo "请从 https://nodejs.org 下载安装 Node.js 18+"
    exit 1
fi

echo "✅ Node.js $(node --version)"

# 检查 OpenClaw
if ! command -v openclaw &> /dev/null; then
    echo "❌ 未检测到 OpenClaw"
    echo "请运行：npm install -g openclaw"
    exit 1
fi

echo "✅ OpenClaw $(openclaw --version)"

# 安装技能
echo ""
echo "安装生活龙虾..."
if command -v clawhub &> /dev/null; then
    clawhub install life-lobster
else
    npm link
fi

# 测试
echo ""
echo "测试安装..."
lobster version

echo ""
echo "=================================================="
echo "🎉 安装完成！"
echo "=================================================="
echo ""
echo "现在你可以使用："
echo "  lobster help         - 查看所有命令"
echo "  lobster drink 1      - 记录喝水"
echo "  lobster analyze      - 智能分析"
echo ""
echo "🦞 生活龙虾 - 让生活更美好！"
echo "=================================================="