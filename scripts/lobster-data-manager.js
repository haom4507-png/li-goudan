/**
 * 生活龙虾 - 数据导出和备份系统
 * 支持多种格式导出、自动备份、数据恢复
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(process.env.HOME || process.env.USERPROFILE, 
                            '.openclaw', 'workspace', 'life-lobster', 'data');
const BACKUP_DIR = path.join(process.env.HOME || process.env.USERPROFILE, 
                              '.openclaw', 'workspace', 'life-lobster', 'backups');
const EXPORT_DIR = path.join(process.env.HOME || process.env.USERPROFILE, 
                              '.openclaw', 'workspace', 'life-lobster', 'exports');

// ============ 数据导出 ============

const DataExporter = {
    // 导出所有数据
    exportAll(format = 'json', dateRange = null) {
        const data = this.collectAllData(dateRange);
        
        switch (format) {
            case 'json':
                return this.exportToJSON(data);
            case 'csv':
                return this.exportToCSV(data);
            case 'markdown':
            case 'md':
                return this.exportToMarkdown(data);
            case 'txt':
                return this.exportToTxt(data);
            default:
                return this.exportToJSON(data);
        }
    },
    
    // 收集所有数据
    collectAllData(dateRange = null) {
        const dataFiles = [
            'health.json',
            'shopping.json',
            'family.json',
            'housework.json',
            'finance.json',
            'habits.json',
            'mood.json',
            'sleep.json',
            'anniversary.json',
            'food.json'
        ];
        
        const allData = {
            exportDate: new Date().toISOString(),
            version: '0.6.0',
            data: {}
        };
        
        dataFiles.forEach(file => {
            const filepath = path.join(DATA_DIR, file);
            if (fs.existsSync(filepath)) {
                try {
                    allData.data[file.replace('.json', '')] = JSON.parse(
                        fs.readFileSync(filepath, 'utf8')
                    );
                } catch (err) {
                    console.error(`读取 ${file} 失败:`, err.message);
                }
            }
        });
        
        return allData;
    },
    
    // 导出为 JSON
    exportToJSON(data) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `life-lobster-${timestamp}.json`;
        const filepath = path.join(EXPORT_DIR, filename);
        
        this.ensureDir(EXPORT_DIR);
        fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
        
        return {
            success: true,
            filepath,
            filename,
            size: fs.statSync(filepath).size,
            message: `✅ 已导出到：${filepath}`
        };
    },
    
    // 导出为 CSV
    exportToCSV(data) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `life-lobster-${timestamp}.csv`;
        const filepath = path.join(EXPORT_DIR, filename);
        
        this.ensureDir(EXPORT_DIR);
        
        let csv = 'Category,Date,Key,Value\n';
        
        // 遍历所有数据类别
        Object.keys(data.data).forEach(category => {
            const categoryData = data.data[category];
            
            // 处理按日期组织的数据
            if (typeof categoryData === 'object') {
                Object.keys(categoryData).forEach(date => {
                    if (date.match(/^\d{4}-\d{2}-\d{2}$/)) {
                        const dayData = categoryData[date];
                        csv += `${category},${date},data,"${JSON.stringify(dayData)}"\n`;
                    }
                });
            }
        });
        
        fs.writeFileSync(filepath, csv, 'utf8');
        
        return {
            success: true,
            filepath,
            filename,
            size: fs.statSync(filepath).size,
            message: `✅ 已导出到：${filepath}`
        };
    },
    
    // 导出为 Markdown
    exportToMarkdown(data) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `life-lobster-${timestamp}.md`;
        const filepath = path.join(EXPORT_DIR, filename);
        
        this.ensureDir(EXPORT_DIR);
        
        let md = `# 生活龙虾 - 数据导出\n\n`;
        md += `**导出时间：** ${new Date().toLocaleString('zh-CN')}\n`;
        md += `**版本：** v0.6.0\n\n`;
        md += `---\n\n`;
        
        // 健康数据
        if (data.data.health) {
            md += `## 💧 健康数据\n\n`;
            Object.keys(data.data.health).forEach(date => {
                const day = data.data.health[date];
                md += `### ${date}\n`;
                md += `- 喝水：${day.water || 0}/${day.goal?.water || 8} 杯\n`;
                md += `- 运动：${day.exercise || 0}/${day.goal?.exercise || 30} 分钟\n\n`;
            });
        }
        
        // 财务数据
        if (data.data.finance) {
            md += `## 💰 财务数据\n\n`;
            Object.keys(data.data.finance).forEach(date => {
                const day = data.data.finance[date];
                const totalExpense = day.expenses?.reduce((sum, e) => sum + e.amount, 0) || 0;
                md += `### ${date}\n`;
                md += `- 支出：${totalExpense.toFixed(2)} 元\n`;
                md += `- 预算：${day.budget || 0} 元\n\n`;
            });
        }
        
        // 习惯数据
        if (data.data.habits && data.data.habits.habits) {
            md += `## ✅ 习惯追踪\n\n`;
            data.data.habits.habits.forEach(habit => {
                md += `### ${habit.name}\n`;
                md += `- 连续：${habit.streak || 0} 天\n`;
                md += `- 总计：${habit.totalDays || 0} 天\n\n`;
            });
        }
        
        // 心情数据
        if (data.data.mood) {
            md += `## 😊 心情日记\n\n`;
            Object.keys(data.data.mood).forEach(date => {
                const day = data.data.mood[date];
                if (day.moods && day.moods.length > 0) {
                    md += `### ${date}\n`;
                    day.moods.forEach(m => {
                        md += `- ${m.emoji} ${m.mood}`;
                        if (m.note) md += `：${m.note}`;
                        md += `\n`;
                    });
                    md += `\n`;
                }
            });
        }
        
        // 睡眠数据
        if (data.data.sleep) {
            md += `## 😴 睡眠记录\n\n`;
            Object.keys(data.data.sleep).forEach(date => {
                const day = data.data.sleep[date];
                if (day.sleep) {
                    md += `### ${date}\n`;
                    md += `- 时长：${day.sleep.hours} 小时\n`;
                    md += `- 质量：${day.sleep.quality}\n\n`;
                }
            });
        }
        
        fs.writeFileSync(filepath, md, 'utf8');
        
        return {
            success: true,
            filepath,
            filename,
            size: fs.statSync(filepath).size,
            message: `✅ 已导出到：${filepath}`
        };
    },
    
    // 导出为纯文本
    exportToTxt(data) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `life-lobster-${timestamp}.txt`;
        const filepath = path.join(EXPORT_DIR, filename);
        
        this.ensureDir(EXPORT_DIR);
        
        let txt = `生活龙虾 - 数据导出\n`;
        txt += `导出时间：${new Date().toLocaleString('zh-CN')}\n`;
        txt += `版本：v0.6.0\n`;
        txt += `\n${'='.repeat(50)}\n\n`;
        
        txt += JSON.stringify(data, null, 2);
        
        fs.writeFileSync(filepath, txt, 'utf8');
        
        return {
            success: true,
            filepath,
            filename,
            size: fs.statSync(filepath).size,
            message: `✅ 已导出到：${filepath}`
        };
    },
    
    // 确保目录存在
    ensureDir(dir) {
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
    }
};

// ============ 数据备份 ============

const DataBackup = {
    // 创建备份
    createBackup(description = '') {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupPath = path.join(BACKUP_DIR, `backup-${timestamp}`);
        
        this.ensureDir(BACKUP_DIR);
        this.ensureDir(backupPath);
        
        // 复制所有数据文件
        const dataFiles = fs.readdirSync(DATA_DIR);
        let copiedCount = 0;
        
        dataFiles.forEach(file => {
            if (file.endsWith('.json')) {
                const src = path.join(DATA_DIR, file);
                const dest = path.join(backupPath, file);
                
                try {
                    fs.copyFileSync(src, dest);
                    copiedCount++;
                } catch (err) {
                    console.error(`备份 ${file} 失败:`, err.message);
                }
            }
        });
        
        // 创建备份元数据
        const metadata = {
            timestamp: new Date().toISOString(),
            description: description,
            filesCount: copiedCount,
            version: '0.6.0'
        };
        
        fs.writeFileSync(
            path.join(backupPath, 'metadata.json'),
            JSON.stringify(metadata, null, 2)
        );
        
        return {
            success: true,
            backupPath,
            filesCount: copiedCount,
            message: `✅ 备份完成！\n路径：${backupPath}\n文件数：${copiedCount}`
        };
    },
    
    // 列出所有备份
    listBackups() {
        this.ensureDir(BACKUP_DIR);
        
        const backups = fs.readdirSync(BACKUP_DIR)
            .filter(name => name.startsWith('backup-'))
            .map(name => {
                const backupPath = path.join(BACKUP_DIR, name);
                const metadataPath = path.join(backupPath, 'metadata.json');
                
                let metadata = {};
                if (fs.existsSync(metadataPath)) {
                    try {
                        metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
                    } catch (err) {
                        // 忽略错误
                    }
                }
                
                const stat = fs.statSync(backupPath);
                
                return {
                    name: name,
                    path: backupPath,
                    date: metadata.timestamp || stat.birthtime.toISOString(),
                    description: metadata.description || '',
                    filesCount: metadata.filesCount || 0,
                    size: this.getDirectorySize(backupPath)
                };
            })
            .sort((a, b) => new Date(b.date) - new Date(a.date));
        
        return {
            success: true,
            backups,
            count: backups.length,
            message: backups.length > 0 ? 
                `找到 ${backups.length} 个备份` : 
                '暂无备份'
        };
    },
    
    // 恢复备份
    restoreBackup(backupName) {
        const backupPath = path.join(BACKUP_DIR, backupName);
        
        if (!fs.existsSync(backupPath)) {
            return {
                success: false,
                message: `备份不存在：${backupName}`
            };
        }
        
        // 先创建当前数据的备份
        this.createBackup('恢复前自动备份');
        
        // 复制备份文件到数据目录
        const backupFiles = fs.readdirSync(backupPath)
            .filter(file => file.endsWith('.json') && file !== 'metadata.json');
        
        let restoredCount = 0;
        
        backupFiles.forEach(file => {
            const src = path.join(backupPath, file);
            const dest = path.join(DATA_DIR, file);
            
            try {
                fs.copyFileSync(src, dest);
                restoredCount++;
            } catch (err) {
                console.error(`恢复 ${file} 失败:`, err.message);
            }
        });
        
        return {
            success: true,
            restoredCount,
            message: `✅ 已从备份恢复\n备份：${backupName}\n文件数：${restoredCount}`
        };
    },
    
    // 删除备份
    deleteBackup(backupName) {
        const backupPath = path.join(BACKUP_DIR, backupName);
        
        if (!fs.existsSync(backupPath)) {
            return {
                success: false,
                message: `备份不存在：${backupName}`
            };
        }
        
        // 递归删除目录
        fs.rmSync(backupPath, { recursive: true, force: true });
        
        return {
            success: true,
            message: `✅ 已删除备份：${backupName}`
        };
    },
    
    // 自动备份检查
    autoBackupCheck() {
        const config = require('./lobster-config.js');
        const configData = config.loadConfig();
        
        if (!configData.data.autoBackup) {
            return { needed: false, message: '自动备份已禁用' };
        }
        
        const backups = this.listBackups().backups;
        
        if (backups.length === 0) {
            return { needed: true, reason: '没有备份' };
        }
        
        const lastBackup = new Date(backups[0].date);
        const daysSinceLastBackup = Math.floor(
            (new Date() - lastBackup) / (1000 * 60 * 60 * 24)
        );
        
        if (daysSinceLastBackup >= configData.data.backupInterval) {
            return {
                needed: true,
                reason: `距上次备份已 ${daysSinceLastBackup} 天`,
                lastBackup: backups[0].date
            };
        }
        
        return {
            needed: false,
            lastBackup: backups[0].date,
            daysSinceLastBackup
        };
    },
    
    // 辅助函数
    ensureDir(dir) {
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
    },
    
    getDirectorySize(dir) {
        let size = 0;
        
        const files = fs.readdirSync(dir);
        files.forEach(file => {
            const filePath = path.join(dir, file);
            const stat = fs.statSync(filePath);
            
            if (stat.isDirectory()) {
                size += this.getDirectorySize(filePath);
            } else {
                size += stat.size;
            }
        });
        
        return size;
    }
};

module.exports = {
    DataExporter,
    DataBackup
};