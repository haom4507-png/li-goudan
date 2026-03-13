/**
 * 生活龙虾 - 家庭备忘录模块
 * 家庭成员管理、家务分配、家庭备忘
 */

const fs = require('fs');
const path = require('path');

// 家庭数据路径
const FAMILY_DATA_PATH = path.join(process.env.HOME || process.env.USERPROFILE, 
                                    '.openclaw', 'workspace', 'family');

// 确保数据目录存在
function ensureDataDir() {
    if (!fs.existsSync(FAMILY_DATA_PATH)) {
        fs.mkdirSync(FAMILY_DATA_PATH, { recursive: true });
    }
}

// 家庭成员管理
const FamilyManager = {
    dataFile: path.join(FAMILY_DATA_PATH, 'members.json'),
    
    // 初始化数据
    initData() {
        ensureDataDir();
        if (!fs.existsSync(this.dataFile)) {
            const initialData = {
                members: [],
                createdAt: new Date().toISOString()
            };
            fs.writeFileSync(this.dataFile, JSON.stringify(initialData, null, 2));
        }
    },
    
    // 加载数据
    loadData() {
        this.initData();
        try {
            return JSON.parse(fs.readFileSync(this.dataFile, 'utf8'));
        } catch (err) {
            console.error('加载家庭成员数据失败:', err);
            return { members: [] };
        }
    },
    
    // 保存数据
    saveData(data) {
        ensureDataDir();
        fs.writeFileSync(this.dataFile, JSON.stringify(data, null, 2));
    },
    
    // 添加家庭成员
    addMember(name, role = 'member', birthday = null) {
        const data = this.loadData();
        
        const member = {
            id: Date.now(),
            name: name,
            role: role, // 'parent', 'child', 'grandparent', 'other'
            birthday: birthday,
            addedAt: new Date().toISOString(),
            preferences: {}
        };
        
        data.members.push(member);
        this.saveData(data);
        
        return {
            success: true,
            member: member,
            message: `✅ 已添加家庭成员：${name}`
        };
    },
    
    // 获取所有成员
    getAllMembers() {
        const data = this.loadData();
        return {
            success: true,
            members: data.members
        };
    },
    
    // 更新成员信息
    updateMember(memberId, updates) {
        const data = this.loadData();
        const member = data.members.find(m => m.id === memberId);
        
        if (!member) {
            return { success: false, message: '成员不存在' };
        }
        
        Object.assign(member, updates);
        this.saveData(data);
        
        return {
            success: true,
            member: member,
            message: `✅ 已更新 ${member.name} 的信息`
        };
    },
    
    // 获取即将到来的生日
    getUpcomingBirthdays() {
        const data = this.loadData();
        const today = new Date();
        const upcoming = [];
        
        data.members.forEach(member => {
            if (member.birthday) {
                const birthday = new Date(member.birthday);
                const thisYearBirthday = new Date(
                    today.getFullYear(), 
                    birthday.getMonth(), 
                    birthday.getDate()
                );
                
                const daysUntil = Math.ceil((thisYearBirthday - today) / (1000 * 60 * 60 * 24));
                
                if (daysUntil >= 0 && daysUntil <= 30) {
                    upcoming.push({
                        member: member.name,
                        date: thisYearBirthday,
                        daysUntil: daysUntil,
                        age: today.getFullYear() - birthday.getFullYear()
                    });
                }
            }
        });
        
        upcoming.sort((a, b) => a.daysUntil - b.daysUntil);
        
        return {
            success: true,
            upcoming: upcoming
        };
    }
};

// 家务管理
const HouseworkManager = {
    dataFile: path.join(FAMILY_DATA_PATH, 'housework.json'),
    
    // 初始化数据
    initData() {
        ensureDataDir();
        if (!fs.existsSync(this.dataFile)) {
            const initialData = {
                tasks: [],
                schedule: {},
                history: [],
                createdAt: new Date().toISOString()
            };
            fs.writeFileSync(this.dataFile, JSON.stringify(initialData, null, 2));
        }
    },
    
    // 加载数据
    loadData() {
        this.initData();
        try {
            return JSON.parse(fs.readFileSync(this.dataFile, 'utf8'));
        } catch (err) {
            console.error('加载家务数据失败:', err);
            return { tasks: [], schedule: {}, history: [] };
        }
    },
    
    // 保存数据
    saveData(data) {
        ensureDataDir();
        fs.writeFileSync(this.dataFile, JSON.stringify(data, null, 2));
    },
    
    // 添加家务任务
    addTask(taskName, assignedTo = null, frequency = 'daily', difficulty = 'easy') {
        const data = this.loadData();
        
        const task = {
            id: Date.now(),
            name: taskName,
            assignedTo: assignedTo,
            frequency: frequency, // 'daily', 'weekly', 'monthly'
            difficulty: difficulty, // 'easy', 'medium', 'hard'
            createdAt: new Date().toISOString(),
            lastCompleted: null,
            completedCount: 0
        };
        
        data.tasks.push(task);
        this.saveData(data);
        
        return {
            success: true,
            task: task,
            message: `✅ 已添加家务：${taskName}`
        };
    },
    
    // 完成家务
    completeTask(taskId, completedBy) {
        const data = this.loadData();
        const task = data.tasks.find(t => t.id === taskId);
        
        if (!task) {
            return { success: false, message: '任务不存在' };
        }
        
        task.lastCompleted = new Date().toISOString();
        task.completedCount += 1;
        
        data.history.push({
            taskId: taskId,
            taskName: task.name,
            completedBy: completedBy,
            completedAt: new Date().toISOString()
        });
        
        this.saveData(data);
        
        return {
            success: true,
            message: `✅ ${task.name} 已完成，干得好！`
        };
    },
    
    // 分配任务
    assignTask(taskId, assignedTo) {
        const data = this.loadData();
        const task = data.tasks.find(t => t.id === taskId);
        
        if (!task) {
            return { success: false, message: '任务不存在' };
        }
        
        task.assignedTo = assignedTo;
        this.saveData(data);
        
        return {
            success: true,
            message: `✅ ${task.name} 已分配给 ${assignedTo}`
        };
    },
    
    // 获取今日家务
    getTodayTasks() {
        const data = this.loadData();
        const today = new Date().toISOString().split('T')[0];
        
        const tasks = data.tasks.filter(task => {
            if (task.frequency === 'daily') return true;
            if (task.frequency === 'weekly') {
                // 简化：假设每周一做
                return new Date().getDay() === 1;
            }
            if (task.frequency === 'monthly') {
                // 简化：假设每月1号做
                return new Date().getDate() === 1;
            }
            return false;
        });
        
        return {
            success: true,
            tasks: tasks,
            date: today
        };
    },
    
    // 获取家务统计
    getStats(memberName = null) {
        const data = this.loadData();
        const stats = {};
        
        data.history.forEach(record => {
            const name = record.completedBy;
            if (!memberName || name === memberName) {
                if (!stats[name]) {
                    stats[name] = { count: 0, tasks: [] };
                }
                stats[name].count += 1;
                stats[name].tasks.push(record.taskName);
            }
        });
        
        return {
            success: true,
            stats: stats
        };
    },
    
    // 获取家务建议（公平分配）
    getSuggestedAssignment() {
        const data = this.loadData();
        const members = FamilyManager.getAllMembers().members;
        const stats = this.getStats();
        
        // 找出做家务最少的成员
        let minWorkMember = members[0]?.name || '未分配';
        let minWorkCount = Infinity;
        
        members.forEach(member => {
            const count = stats[member.name]?.count || 0;
            if (count < minWorkCount) {
                minWorkCount = count;
                minWorkMember = member.name;
            }
        });
        
        return {
            success: true,
            suggestedMember: minWorkMember,
            reason: `${minWorkMember} 完成的家务最少，建议优先分配`
        };
    }
};

// 家庭备忘录
const FamilyMemo = {
    dataFile: path.join(FAMILY_DATA_PATH, 'memos.json'),
    
    // 初始化数据
    initData() {
        ensureDataDir();
        if (!fs.existsSync(this.dataFile)) {
            const initialData = {
                memos: [],
                createdAt: new Date().toISOString()
            };
            fs.writeFileSync(this.dataFile, JSON.stringify(initialData, null, 2));
        }
    },
    
    // 加载数据
    loadData() {
        this.initData();
        try {
            return JSON.parse(fs.readFileSync(this.dataFile, 'utf8'));
        } catch (err) {
            console.error('加载备忘录失败:', err);
            return { memos: [] };
        }
    },
    
    // 保存数据
    saveData(data) {
        ensureDataDir();
        fs.writeFileSync(this.dataFile, JSON.stringify(data, null, 2));
    },
    
    // 添加备忘
    addMemo(content, category = 'general', importance = 'normal', author = 'system') {
        const data = this.loadData();
        
        const memo = {
            id: Date.now(),
            content: content,
            category: category, // 'general', 'important', 'urgent', 'idea'
            importance: importance, // 'low', 'normal', 'high'
            author: author,
            createdAt: new Date().toISOString(),
            completed: false,
            completedAt: null
        };
        
        data.memos.push(memo);
        this.saveData(data);
        
        return {
            success: true,
            memo: memo,
            message: `📝 备忘已添加：${content.substring(0, 20)}...`
        };
    },
    
    // 完成备忘
    completeMemo(memoId) {
        const data = this.loadData();
        const memo = data.memos.find(m => m.id === memoId);
        
        if (!memo) {
            return { success: false, message: '备忘不存在' };
        }
        
        memo.completed = true;
        memo.completedAt = new Date().toISOString();
        this.saveData(data);
        
        return {
            success: true,
            message: `✅ 备忘已完成：${memo.content.substring(0, 20)}...`
        };
    },
    
    // 获取未完成备忘
    getPendingMemos() {
        const data = this.loadData();
        const pending = data.memos
            .filter(m => !m.completed)
            .sort((a, b) => {
                // 按重要性和时间排序
                const importanceOrder = { high: 0, normal: 1, low: 2 };
                return importanceOrder[a.importance] - importanceOrder[b.importance];
            });
        
        return {
            success: true,
            memos: pending
        };
    },
    
    // 获取重要备忘
    getImportantMemos() {
        const data = this.loadData();
        const important = data.memos.filter(m => 
            !m.completed && (m.importance === 'high' || m.category === 'important')
        );
        
        return {
            success: true,
            memos: important
        };
    },
    
    // 搜索备忘
    searchMemos(keyword) {
        const data = this.loadData();
        const results = data.memos.filter(m => 
            m.content.toLowerCase().includes(keyword.toLowerCase())
        );
        
        return {
            success: true,
            memos: results,
            keyword: keyword
        };
    }
};

// 导出模块
module.exports = {
    FamilyManager,
    HouseworkManager,
    FamilyMemo
};