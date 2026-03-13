// 测试脚本 - 简化版本
console.log('=== 开始测试 ===');

async function testAPI() {
    try {
        const response = await fetch('/api/health');
        const data = await response.json();
        console.log('API响应:', data);
        
        // 手动更新页面
        const today = new Date().toISOString().split('T')[0];
        if (data[today]) {
            const waterEl = document.getElementById('waterCount');
            if (waterEl) {
                waterEl.textContent = data[today].water + '/8杯';
                console.log('✅ 已更新喝水数据:', data[today].water);
            }
        }
        
        return { success: true, data };
    } catch (error) {
        console.error('❌ API错误:', error);
        return { success: false, error: error.message };
    }
}

// 立即执行
testAPI().then(result => {
    console.log('测试结果:', result);
});

console.log('=== 测试完成 ===');
