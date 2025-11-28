<h1> 同济大学网站导航App </h1>

# 1. 项目简介

这是一个基于Apache Cordova构建的简单Android移动应用，旨在为同济大学的师生提供便捷的校园网站导航服务。用户可以快速访问常用的同济大学网站，并且可以自定义添加/删除常用网址。同时，应用还支持浅色/深色主题切换以及日程管理功能，方便用户记录和提醒重要事项。

## 1.1. 主要特性

- **快速导航**：预置常用的同济大学网站链接
- **智能搜索**：通过搜索框快速查找已保存的网址
- **自定义管理**：用户可以添加、删除自定义的网址链接
- **颜色主题**：支持浅色/深色模式切换
- **日程管理**：支持添加、删除日程, 支持日程的提醒和通知

# 2. 环境需求

- **Node.js** (推荐最新LTS版本)
- **Java** 17/21
- **Gradle** 8.13+
- **Apache Cordova** CLI
- **Android SDK** 以及模拟器 (用于Android开发)
<br></br>
- 详细的Cordova Android平台要求请参考 [Apache Cordova官网文档](https://cordova.apache.ac.cn/docs/en/latest/guide/platforms/android/index.html)

# 3. 安装与运行

## 3.1. 安装Cordova CLI

```bash
# 确保已安装npm
npm install -g cordova
```

## 3.2. 项目初始化

```bash
# 克隆项目
git clone https://github.com/ReisenCW/tongji-website-navi-app.git
cd tongji-website-navi-app

# 添加Android平台
cordova platform add android

# 添加必要的插件
# 通知插件 (用于日程提醒)
cordova plugin add cordova-plugin-local-notifications
# 对话框插件 (用于确认对话框)
cordova plugin add cordova-plugin-dialogs
```

## 3.3. 构建项目

```bash
# 构建Android APK
# 注意：需要正确配置ANDROID_HOME和JAVA_HOME环境变量
cordova build android

# 生成的APK文件位于 platforms/android/app/build/outputs/apk/debug/
```

## 3.4. 运行项目

```bash
# 在Android模拟器上运行
cordova run android --emulator

# 在连接的Android设备上运行
cordova run android --device
```

- 模拟器运行截图
![Emulator Screenshot](./image/emulated.png)

- 手机实机运行截图
![Phone Screenshot](./image/phone.png)

## 3.5. 浏览器调试

如果没有完整的Android开发环境，可以使用浏览器平台进行开发调试：

```bash
# 添加浏览器平台
cordova platform add browser

# 安装插件 (同上)
cordova plugin add cordova-plugin-local-notifications
cordova plugin add cordova-plugin-dialogs

# 在浏览器中运行
cordova run browser
```

- **注意**: 如果控制台出现乱码，可以在终端中执行 `chcp 65001` 切换到UTF-8编码(也可以在终端设置的启动项命令行中加入该命令实现打开终端自动执行)

# 4. 代码分析
## 4.1. 项目结构

```plain
tongji-website-navi-app/
├── www/                      # Web资源目录
│   ├── index.html              # 主页面
│   ├── css/                    # 样式文件
│   │   ├── index.css             # 主页面样式
│   │   ├── settings.css          # 设置页面样式
│   │   └── buttons.css           # 按钮和组件样式
│   ├── js/                     # JavaScript文件
│   │   ├── index.js              # 主逻辑脚本
│   │   └── settings.js           # 设置页面脚本
│   └── img/                    # 图片资源
├── platforms/                # 支持平台
│   └── android/                # Android平台
├── plugins/                  # Cordova插件
```

## 4.2. 功能实现
### 4.2.1. 主界面-添加网站功能
- 在 `index.js` 中，`addUrl` 函数实现了添加新网站的功能。用户输入网站名称和URL后，数据会被保存到 `localStorage` 中，并动态更新页面显示。
```JavaScript
// 添加url
function addUrl() {
    // 获取输入值(网站名+url)
    const name = document.getElementById('site-name').value.trim();
    const url = document.getElementById('site-url').value.trim();
    // 简单的空输入验证
    if (!name || !url) {
        alert('请填写网站名称和网址');
        return;
    }
    // 添加到url列表
    addUrlToList(name, url, true);
    // 保存到localStorage
    const urls = JSON.parse(localStorage.getItem('tongjiUrls')) || [];
    urls.push({ name, url });
    localStorage.setItem('tongjiUrls', JSON.stringify(urls));
    // 更新日志界面网站选择列表
    populateWebsiteSelect();
    // 清空输入框
    document.getElementById('site-name').value = '';
    document.getElementById('site-url').value = '';
}
```

- 添加网站或url为空会报警告提示
![null_alert](./image/null_alert.png)

### 4.2.2. 主界面-网站搜索过滤功能
- 在 `index.js` 中，`filterUrls` 函数实现了网站搜索过滤功能。用户在搜索框输入关键词时，页面会实时过滤显示匹配的网址。
```JavaScript
// 过滤网址
function filterUrls() {
    const query = document.getElementById('search-box').value.toLowerCase();
    const lis = document.querySelectorAll('.web-url');
    lis.forEach(li => {
        const a = li.querySelector('a');
        const text = a ? a.textContent.toLowerCase() : '';
        if (text.includes(query)) {
            li.style.display = '';
        } else {
            li.style.display = 'none';
        }
    });
}
```
![filter](./image/filter.png)

### 4.2.3. 设置-颜色主题切换
- 在 `settings.js` 和 `index.js` 中实现了颜色主题切换功能。应用支持浅色和深色模式，用户可以手动切换或根据系统偏好自动设置。主题设置保存在 `localStorage` 中。
```JavaScript
// 主题切换
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

// 加载保存的主题
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
    body.classList.add('dark');
    themeToggle.checked = true;
}

themeToggle.addEventListener('change', function() {
    if (this.checked) {
        body.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    } else {
        body.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    }
});
```

- 设置界面
![Settings](./image/settings.png)

### 4.2.4. 日程界面-日程列表显示
- 在 `index.js` 中，`loadSchedules` 函数负责加载和显示日程列表。日程数据存储在 `localStorage` 中，包括名称、时间、时区、关联网站、提醒设置等信息。
```JavaScript
// 加载日程列表
function loadSchedules() {
    const scheduleList = document.getElementById('schedule-list');
    const schedules = JSON.parse(localStorage.getItem('schedules') || '[]');
    
    if (schedules.length === 0) {
        scheduleList.innerHTML = '<p style="text-align: center; color: #666;">暂无日程</p>';
        return;
    }

    scheduleList.innerHTML = '';
    schedules.forEach((schedule, index) => {
        // 创建日程项HTML
        const scheduleItem = document.createElement('div');
        scheduleItem.className = 'schedule-item';
        scheduleItem.innerHTML = `
            <div class="schedule-info">
                <h4>${schedule.name}</h4>
                <p>时间: ${formatDateTime(schedule.startTime)} - ${formatDateTime(schedule.endTime)}</p>
                <p>时区: ${schedule.timezone}</p>
                ${websiteInfo}
                <p>提醒: ${schedule.reminderEnabled ? `${schedule.reminderMinutes}分钟前${schedule.reminderSound ? '（响铃）' : ''}` : '未启用'}</p>
                ${schedule.notes ? `<p>备注: ${schedule.notes}</p>` : ''}
            </div>
            <button data-index="${index}" class="delete-schedule-btn">删除</button>
        `;
        scheduleList.appendChild(scheduleItem);
    });
}
```

- 日程列表显示
![Schedule List](./image/schedule.png)

### 4.2.5. 日程界面-添加日程功能
- 在 `index.js` 中，`saveSchedule` 函数实现了添加新日程的功能。用户可以设置日程名称、开始和结束时间、时区、关联网站、提醒设置等。数据保存到 `localStorage` 并可设置本地通知提醒。
```JavaScript
// 保存日程
function saveSchedule() {
    const name = document.getElementById('schedule-name').value.trim();
    const startTime = document.getElementById('start-time').value;
    const endTime = document.getElementById('end-time').value;
    const timezone = document.getElementById('timezone-selected').getAttribute('data-value') || 'Asia/Beijing';
    const website = document.getElementById('schedule-website-selected').getAttribute('data-value') || '';
    const reminderEnabled = document.getElementById('reminder-enabled').checked;
    const reminderMinutes = reminderEnabled ? parseInt(document.getElementById('reminder-minutes').value) || 5 : 0;
    const reminderSound = reminderEnabled ? document.getElementById('reminder-sound').checked : false;
    const notes = document.getElementById('schedule-notes').value.trim();

    if (!name || !startTime || !endTime) {
        alert('请填写完整信息');
        return;
    }

    const schedule = {
        name,
        startTime,
        endTime,
        timezone,
        website,
        reminderEnabled,
        reminderMinutes,
        reminderSound,
        notes,
        createdAt: new Date().toISOString()
    };

    const schedules = JSON.parse(localStorage.getItem('schedules') || '[]');
    schedules.push(schedule);
    localStorage.setItem('schedules', JSON.stringify(schedules));

    // 设置提醒（如果启用）
    if (reminderEnabled) {
        scheduleReminder(schedule);
    }

    // 重置表单并隐藏面板
    hideAddSchedulePanel();
}
```

- 添加日程界面
![Add Schedule](./image/add_schedule.png)

### 4.2.6. 日程-日程提醒功能
- 在 `index.js` 中，`scheduleReminder` 函数使用 `cordova-plugin-local-notifications` 插件实现日程提醒功能。用户可以设置提醒时间（提前分钟数）和是否播放声音。
```JavaScript
// 设置提醒
function scheduleReminder(schedule) {
    if (window.cordova && cordova.plugins && cordova.plugins.notification) {
        const reminderTime = new Date(schedule.startTime);
        reminderTime.setMinutes(reminderTime.getMinutes() - schedule.reminderMinutes);

        if (reminderTime > new Date()) {
            let reminderText = `${schedule.name} - ${formatDateTime(schedule.startTime)}`;
            
            // 如果有网站信息，添加到提醒文本中
            if (schedule.website) {
                try {
                    const website = JSON.parse(schedule.website);
                    reminderText += ` (${website.name})`;
                } catch (e) {
                    // 如果解析失败，忽略
                }
            }
            cordova.plugins.notification.local.schedule({
                id: Date.now(),
                title: '日程提醒',
                text: reminderText,
                trigger: { at: reminderTime },
                sound: schedule.reminderSound ? 'default' : null
            });
        }
    }
}
```

![notification](image/notification.png)
