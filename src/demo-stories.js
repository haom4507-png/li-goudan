/**
 * 生活龙虾 - 睡前故事库
 * 为家庭陪伴功能提供故事内容
 */

// 童话故事集合
const stories = {
    classicStories: {
        "小蝌蚪找妈妈": {
            content: `
从前，在一个美丽的池塘里，住着一只青蛙妈妈。她有好多好多的青蛙宝宝，它们都是黑黑的小蝌蚪。

一天，小蝌蚪们醒来发现妈妈不见了！"妈妈去哪里了？"它们游来游去，到处找妈妈。

遇到了鲤鱼奶奶："你们好呀，小蝌蚪！"
"奶奶，您看到我们的妈妈了吗？"
"你们妈妈长什么样子？"
"我们有四条腿，白白的肚皮，绿绿的皮肤。"

鲤鱼奶奶摇摇头："没看到，你们可以去问问别的水生动物。"

遇到了乌龟伯伯："老人家，您看到我们的妈妈了吗？"
"妈妈有四条腿，白白的肚皮。"
乌龟伯伯说："我去问问我认识的朋友。"

最后，他们遇到了青蛙阿姨："你们找妈妈吗？我就是你们的妈妈呀！"
"可是您和我们的样子不一样呀！"
"我小时候也像你们一样，慢慢长大了就变成这样啦！"

青蛙妈妈带着小蝌蚪们回了家，幸福地生活在一起。
            `,
            moral: "耐心等待，妈妈永远爱你",
            duration: "3分钟",
            age: "3-8岁"
        },
        
        "三只小猪": {
            content: `
有三只小猪，老大叫大懒猪，老二叫二傻猪，老三叫三勤猪。

老大用稻草盖房子："这样很快就盖好了！"
老二用树枝盖房子："我也盖好了！"
老三用砖头盖房子："虽然慢，但是很结实！"

大灰狼来了："我要吹倒你们的房子！"
老大：呼~~稻草房子被吹倒了，大懒猪逃跑了。
老二：呼~~树枝房子被吹倒了，二傻猪逃跑了。
老三：呼呼呼~~砖头房子纹丝不动！

大灰狼从烟囱爬进去，掉进了开水里，烫得逃跑了。
            `,
            moral: "勤劳是最好的习惯",
            duration: "4分钟",
            age: "4-10岁"
        },
        
        "小兔子乖乖": {
            content: `
兔妈妈有三个宝宝：大兔、二兔和小兔。

兔妈妈要去采蘑菇："宝宝们在家，妈妈很快就回来。"
"妈妈，妈妈，你要带我们去吗？"
"不，你们在家要听话。妈妈给你们带了美味的胡萝卜。"

兔妈妈走了，大灰狼来了："宝宝们，开门啊，我是妈妈。"
大兔说："你不是妈妈，妈妈有温柔的说话声。"
二兔说："妈妈不会这么大声说话。"
小兔说："妈妈不会让我们乱开门。"

狼学妈妈说话："宝宝们，开门啊。"
小兔说："妈妈有白白的尾巴，你把尾巴露出来我看看。"
狼把尾巴伸进窗户，小兔用剪刀剪掉了狼尾巴，狼疼得逃跑了。
            
兔妈妈回来了："你们真乖，是妈妈的乖宝宝。"
            `,
            moral: "不要给陌生人开门",
            duration: "3分钟",
            age: "3-8岁"
        }
    },
    
    learningStories: {
        "骄傲的小蚂蚁": {
            content: `
有一只小蚂蚁，他跑得很快，力气也很大。

"我比谁都厉害！我要一个人去探险！"

他爬上一棵大树，看到了美丽的风景。但是迷路了，找不到回家的路。

太阳快下山了，小蚂蚁急哭了："我要回家，我想妈妈了！"

一只善良的大蜘蛛看到了："小蚂蚁，别哭，我送你回家。"
"谢谢你，蜘蛛先生！"

蜘蛛先生用丝线做了一根绳子，小蚂蚁顺着绳子爬下了大树。

回到家，小蚂蚁抱住妈妈："以后我不骄傲了，要和大家一起。"
            `,
            moral: "团结就是力量，不要骄傲",
            duration: "3分钟",
            age: "4-9岁"
        },
        
        "学不会的小猴子": {
            content: `
小猴子想学本领，去找各种动物老师。

向小兔子学跑步："跑步太简单了！"
向小松鼠学爬树："爬树太简单了！"
向大象学搬木头："搬木头太简单了！"

但是小猴子什么都没学好。

猴妈妈说："孩子，要学会坚持和专注。"
小猴子说："我想学一门真本事。"

后来，小猴子专心向猴子爷爷学摘果子。
他天天练习，终于成为了摘果子的高手。

他说："专注和坚持是最好的老师！"
            `,
            moral: "坚持和专注才能成功",
            duration: "3分钟",
            age: "4-10岁"
        }
    },
    
    funnyStories: {
        "笨笨的小熊": {
            content: `
小熊很笨，常常做傻事。

他想喝水，把脑袋塞进水桶里，拔不出来了。
他想吃蜂蜜，把整罐蜂蜜抹在脸上，被蜜蜂追着跑。
他想抓鱼，掉进了河里，湿透了。

动物们笑他："笨笨的小熊！"
小熊很伤心："我想变聪明。"

智慧老人说："只要你肯学习，就会越来越聪明。"

小熊开始认真学习，他学会了钓鱼、种蜂蜜、种苹果。
虽然还是有点笨，但大家都很喜欢他，因为他善良又努力。
            `,
            moral: "善良比聪明更重要",
            duration: "3分钟",
            age: "3-8岁"
        }
    }
};

// 随机获取一个故事
function getRandomStory(category = 'classic') {
    // 修正 category 映射
    const categoryMap = {
        'classic': 'classicStories',
        'learning': 'learningStories',
        'funny': 'funnyStories'
    };
    
    const actualCategory = categoryMap[category] || category;
    const storiesList = stories[actualCategory];
    
    if (!storiesList) {
        console.warn(`Category ${actualCategory} not found, using classicStories`);
        return getRandomStory('classic');
    }
    
    const storyNames = Object.keys(storiesList);
    const randomName = storyNames[Math.floor(Math.random() * storyNames.length)];
    return {
        name: randomName,
        ...storiesList[randomName]
    };
}

// 获取故事列表
function getStoriesByCategory(category) {
    return Object.keys(stories[category]).map(name => ({
        name,
        duration: stories[category][name].duration,
        age: stories[category][name].age,
        moral: stories[category][name].moral
    }));
}

// 获取所有分类
function getAllCategories() {
    return Object.keys(stories);
}

// 生成睡前故事推荐
function getBedtimeRecommendations() {
    const recommendations = [];
    
    // 每个类别推荐一个故事
    for (const category in stories) {
        const story = getRandomStory(category);
        recommendations.push({
            category,
            title: story.name,
            duration: story.duration,
            reason: category === 'classic' ? '经典故事' : 
                   category === 'learning' ? '教育故事' : '搞笑故事'
        });
    }
    
    return recommendations;
}

// 导出函数供其他模块使用
module.exports = {
    getRandomStory,
    getStoriesByCategory,
    getAllCategories,
    getBedtimeRecommendations,
    stories
};