# 🦞 生活龙虾 v0.3.0 - 功能更新说明

**更新时间：** 2026-03-12 20:50  
**版本：** v0.3.0  
**更新类型：** 重大功能更新

---

## ✨ 新增功能（5个模块）

### 1. 💰 **财务管理** ⭐
**记录日常开支和收入，控制预算**

#### 命令
```bash
# 记录支出
lobster expense <金额> <类别> [描述]
lobster expense 35 food 午餐
lobster expense 150 shopping 买衣服

# 记录收入
lobster income <金额> [描述]
lobster income 5000 发工资

# 设置预算
lobster budget <金额>
lobster budget 100

# 查看财务状况
lobster finance
```

#### 功能特点
- ✅ 自动统计今日收支
- ✅ 支出分类统计（food/transport/shopping/entertainment/other）
- ✅ 预算提醒（超支警告）
- ✅ 结余计算

#### 示例输出
```
💰 今日财务状况
==================
💵 收入：0.00元
💸 支出：35.00元
📊 结余：-35.00元

📋 支出分类：
  food: 35.00元
```

---

### 2. ✅ **习惯追踪** ⭐
**养成好习惯，坚持打卡**

#### 命令
```bash
# 添加习惯
lobster add-habit <名称> [频率]
lobster add-habit 早起 daily
lobster add-habit 锻炼 daily
lobster add-habit 读书 weekly

# 打卡
lobster check-habit <名称>
lobster check-habit 早起

# 查看习惯列表
lobster habits
```

#### 功能特点
- ✅ 连续天数统计（streak）
- ✅ 总打卡天数
- ✅ 今日完成状态标记
- ✅ 成就提醒（7天、21天里程碑）

#### 示例输出
```
📋 习惯清单
==================

1. ✅ 早起
   🔥 连续：3天 | 📊 总计：15天

2. ⭕ 锻炼
   🔥 连续：0天 | 📊 总计：7天
```

---

### 3. 😊 **心情日记** ⭐
**记录每日心情，了解情绪变化**

#### 命令
```bash
# 记录心情
lobster mood <心情> [备注]
lobster mood happy 今天心情不错
lobster mood sad 有点累
lobster mood anxious 工作压力

# 查看今日心情
lobster moods
```

#### 心情类型
- `happy` - 开心 😊
- `good` - 不错 😄
- `normal` - 一般 😐
- `sad` - 难过 😢
- `angry` - 生气 😠
- `anxious` - 焦虑 😰

#### 功能特点
- ✅ 多次记录（一天可以记录多次）
- ✅ 时间戳记录
- ✅ 主导心情统计
- ✅ 备注功能

#### 示例输出
```
😊 今日心情记录
==================

1. 😊 开心 (14:30)
   📝 今天完成了项目

2. 😄 不错 (18:00)
   📝 晚饭很好吃

📊 今日主导心情：😊 开心
```

---

### 4. 😴 **睡眠追踪** ⭐
**记录睡眠，关注睡眠质量**

#### 命令
```bash
# 记录睡眠
lobster sleep <入睡时间> <醒来时间> [质量]
lobster sleep 23:00 7:30 good
lobster sleep 22:30 6:30 excellent
lobster sleep 1:00 9:00 poor

# 查看睡眠统计
lobster sleep
```

#### 睡眠质量
- `excellent` - 极好 😴
- `good` - 良好 😊
- `normal` - 一般 😐
- `poor` - 较差 😫

#### 功能特点
- ✅ 自动计算睡眠时长
- ✅ 睡眠质量记录
- ✅ 睡眠建议（不足/过多警告）
- ✅ 跨日睡眠支持

#### 示例输出
```
😴 已记录睡眠
==================
🌙 入睡：23:00
☀️ 醒来：7:30
⏱️ 时长：8.5 小时
📊 质量：良好 😊

✅ 睡眠时长合理！
```

---

### 5. 🎉 **纪念日提醒** ⭐
**记录重要日期，不再错过**

#### 命令
```bash
# 添加纪念日
lobster anniversary <名称> <日期> [类型]
lobster anniversary 妈妈生日 03-15 birthday
lobster anniversary 结婚纪念日 2020-05-20 wedding
lobster anniversary 入职纪念日 2023-01-01 memorial

# 查看即将到来的纪念日
lobster anniversary
```

#### 纪念日类型
- `birthday` - 生日 🎂
- `wedding` - 结婚纪念日 💒
- `memorial` - 其他纪念日 🎊

#### 功能特点
- ✅ 未来30天提醒
- ✅ 今天/明天特殊标记
- ✅ 每年重复（MM-DD格式）
- ✅ 倒计时显示

#### 示例输出
```
🎉 即将到来的纪念日
==================

🎂 妈妈生日
📅 2026/03/15
⏰ 还有 3 天

💒 结婚纪念日
📅 2026/05/20
⏰ 还有 69 天
```

---

## 📊 功能统计

### 总功能数：11 个
1. ✅ 健康管理（喝水、运动）
2. ✅ 购物清单
3. ✅ 家庭管理（成员、家务）
4. ✅ 天气关怀（穿衣、运动建议）
5. ✅ 睡前故事
6. ⭐ **财务管理**（NEW）
7. ⭐ **习惯追踪**（NEW）
8. ⭐ **心情日记**（NEW）
9. ⭐ **睡眠追踪**（NEW）
10. ⭐ **纪念日提醒**（NEW）
11. ✅ 故事库

### 总命令数：25+ 个

---

## 🔧 技术改进

### 代码结构优化
- ✅ 模块化设计，便于维护
- ✅ 独立的数据文件
- ✅ 统一的数据格式
- ✅ 完善的错误处理

### 数据存储
- ✅ 所有数据存储在 `~/.openclaw/workspace/life-lobster/data/`
- ✅ 新增5个数据文件：
  - `finance.json` - 财务数据
  - `habits.json` - 习惯数据
  - `mood.json` - 心情数据
  - `sleep.json` - 睡眠数据
  - `anniversary.json` - 纪念日数据

---

## 🎯 使用场景

### 🌅 **早晨**
```
1. 记录睡眠：lobster sleep 23:00 7:30 good
2. 打卡习惯：lobster check-habit 早起
3. 记录心情：lobster mood good 新的一天
```

### 🌞 **白天**
```
1. 记录喝水：lobster drink 1
2. 记录运动：lobster exercise 30
3. 记录支出：lobster expense 35 food 午餐
4. 添加购物：lobster add-item 牛奶 2
```

### 🌙 **晚上**
```
1. 查看今日：lobster health / lobster finance
2. 记录心情：lobster mood happy 今天很充实
3. 听个故事：lobster story
4. 查看纪念日：lobster anniversary
```

---

## 📈 版本历史

- **v0.3.0** (2026-03-12) - 新增5个模块
- **v0.2.0** (2026-03-12) - 转换为 OpenClaw 技能
- **v0.1.0** (2026-03-12) - 初始版本

---

## 🚀 快速开始

### 安装
```bash
cd ~/clawd/new-project
node scripts/install.js
```

### 测试
```bash
node scripts/lobster.js help
```

### 使用
```bash
# 财务
lobster expense 100 shopping 买书

# 习惯
lobster add-habit 读书 daily
lobster check-habit 读书

# 心情
lobster mood happy 今天很棒

# 睡眠
lobster sleep 23:00 7:00 good

# 纪念日
lobster anniversary 生日 03-15 birthday
```

---

## 💡 小贴士

1. **每天记录** - 养成记录习惯，数据更有价值
2. **设置预算** - 每天设置预算，控制支出
3. **坚持打卡** - 习惯养成需要21天，坚持打卡
4. **记录心情** - 了解自己的情绪模式
5. **关注睡眠** - 睡眠影响健康，重视睡眠质量

---

## 🎉 总结

**生活龙虾 v0.3.0 现在拥有 11 个功能模块，25+ 命令！**

**从健康管理到财务追踪，从习惯养成到心情记录，全方位陪伴你的生活！**

---

**🦞 生活龙虾 - 让每个家庭都有一只贴心的龙虾！**

**功能丰富，实用贴心，持续进化中！** ✨