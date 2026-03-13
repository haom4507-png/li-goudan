# 🐕 李狗蛋 Web UI - 可视化管理界面

**版本：** v0.6.0  
**状态：** ✅ 可用  

---

## 🌟 功能特性

### **1. 实时仪表板**
- 📊 **综合评分** - 4维度100分制
- 💧 **健康管理** - 喝水、运动进度条
- 🍽️ **饮食记录** - 餐数、热量统计
- 💰 **财务管理** - 收支实时显示

### **2. 智能分析**
- 💡 **智能洞察** - 基于数据的发现
- 🎯 **智能建议** - 个性化推荐
- 📈 **趋势分析** - 数据可视化（可扩展）

### **3. 数据同步**
- ✅ **实时更新** - 30秒自动刷新
- ✅ **API 接口** - RESTful API
- ✅ **多端访问** - 支持多浏览器

---

## 🚀 快速开始

### **1. 启动 Web UI**

```bash
cd C:\Users\Lin_Mo\clawd\new-project\web
node server.js
```

### **2. 访问界面**

```
🌐 主页: http://localhost:8080
📊 API: http://localhost:8080/api/summary
```

### **3. 查看数据**

- 浏览器自动打开 `http://localhost:8080`
- 实时查看所有数据
- 每30秒自动刷新

---

## 📊 API 接口

### **基础接口**

| 接口 | 说明 | 示例 |
|------|------|------|
| `/api/health` | 健康数据 | `{ "2026-03-13": { water: 5, exercise: 30 } }` |
| `/api/food` | 饮食数据 | `{ "2026-03-13": { meals: [...] } }` |
| `/api/finance` | 财务数据 | `{ "2026-03-13": { expenses: [...] } }` |
| `/api/habits` | 习惯数据 | `{ list: [...], checkIns: {...} }` |
| `/api/mood` | 心情数据 | `{ "2026-03-13": [...] }` |
| `/api/sleep` | 睡眠数据 | `{ "2026-03-13": [...] }` |

### **聚合接口**

| 接口 | 说明 | 返回值 |
|------|------|--------|
| `/api/summary` | 综合摘要 | 健康、饮食、财务、习惯汇总 |
| `/api/analyze` | 智能分析 | 评分、洞察、建议 |

---

## 🎨 界面预览

### **主界面布局**

```
┌─────────────────────────────────────┐
│  🐕 李狗蛋 - 可视化管理界面          │
├─────────────────────────────────────┤
│  🏆 综合评分: 78/100                 │
│  [健康: 75] [心情: 80] [财务: 85]   │
├─────────────────────────────────────┤
│  💧 健康管理  │  🍽️ 饮食记录        │
│  💰 财务管理  │  ✅ 习惯追踪        │
├─────────────────────────────────────┤
│  💡 智能洞察  │  🎯 智能建议        │
├─────────────────────────────────────┤
│  📊 健康趋势  │  📈 财务分析        │
└─────────────────────────────────────┘
```

---

## 🔧 配置

### **端口设置**

默认端口：`8080`

自定义端口：
```bash
export GOUDAN_PORT=9000
node server.js
```

### **数据目录**

默认：`~/.openclaw/workspace/li-goudan/data/`

---

## 🚀 高级功能（可扩展）

### **1. 集成 Chart.js**

```html
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script>
// 创建图表
const ctx = document.getElementById('myChart');
new Chart(ctx, {
    type: 'line',
    data: {
        labels: ['周一', '周二', '周三', '周四', '周五'],
        datasets: [{
            label: '喝水量',
            data: [6, 7, 8, 5, 7]
        }]
    }
});
</script>
```

### **2. WebSocket 实时推送**

```javascript
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8081 });

wss.on('connection', ws => {
    // 数据更新时推送
    ws.send(JSON.stringify(newData));
});
```

### **3. 用户认证**

```javascript
const basicAuth = require('express-basic-auth');

app.use(basicAuth({
    users: { 'admin': 'password' },
    challenge: true
}));
```

---

## 📦 与 OpenClaw 集成

### **方式1：独立运行**
```bash
# 终端1：OpenClaw Gateway
openclaw gateway start

# 终端2：李狗蛋 Web UI
cd web && node server.js
```

### **方式2：作为 OpenClaw 插件**
```javascript
// 在 OpenClaw 配置中添加
{
  "plugins": {
    "li-goudan-web": {
      "enabled": true,
      "port": 8080
    }
  }
}
```

---

## 🛠️ 开发指南

### **添加新页面**

1. 创建 HTML 文件：`public/newpage.html`
2. 添加路由处理
3. 在主页添加链接

### **添加新 API**

```javascript
// 在 server.js 中添加
case 'newapi':
    data = getNewAPIData();
    break;
```

### **自定义样式**

编辑 `public/index.html` 中的 `<style>` 标签

---

## 📊 性能优化

### **缓存策略**
- 静态文件：1小时缓存
- API 响应：无缓存（实时数据）

### **压缩**
```bash
npm install compression
```

### **CDN 加速**
使用 CDN 加载 Chart.js 等库

---

## 🐛 故障排除

### **问题：端口被占用**
```bash
# 查找占用端口的进程
lsof -i :8080

# 或使用其他端口
export GOUDAN_PORT=9000
```

### **问题：数据不显示**
- 检查数据文件是否存在
- 查看 API 返回值
- 刷新浏览器

---

## 📝 更新日志

### v0.6.0 (2026-03-13)
- ✅ 初始版本
- ✅ 实时仪表板
- ✅ API 接口
- ✅ 智能分析

---

## 🎯 未来计划

- [ ] 集成 Chart.js 图表
- [ ] WebSocket 实时推送
- [ ] 多用户支持
- [ ] 移动端适配
- [ ] 暗黑模式
- [ ] 数据导出

---

**🐕 李狗蛋 Web UI - 让数据可视化！** ✨

**立即启动：** `cd web && node server.js`

**访问地址：** http://localhost:8080

---

**最后更新：** 2026-03-13 11:00  
**版本：** v0.6.0