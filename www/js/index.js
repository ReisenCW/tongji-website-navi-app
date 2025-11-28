// deviceready:Cordova事件, 当 原生容器、WebView、Cordova 插件 (如相机、定位) 全部初始化完成后，才会触发
document.addEventListener('deviceready', onDeviceReady, false);

// 开发调试用, 方便在电脑浏览器(如 Chrome)中直接测试(cordova run browser)
document.addEventListener('DOMContentLoaded', function() {
    // 页面加载动画
    document.body.style.opacity = '1';
    
    if (!window.cordova) {
        onDeviceReady();
    }
});

function initializeApp() {
    // 获取通知权限
    requestNotificationPermission();

    // 创建通知频道
    createNotificationChannel();

    // 重新调度所有未来的日程提醒
    rescheduleAllReminders();

    // 加载已保存的网址
    loadUrls();

    // 填充网站选择列表
    populateWebsiteSelect();

    // 为自定义select添加事件监听器
    const selectedDiv = document.getElementById('schedule-website-selected');
    const itemsDiv = document.getElementById('schedule-website-items');
    if (selectedDiv && itemsDiv) {
        selectedDiv.addEventListener('click', function(e) {
            e.stopPropagation();
            closeAllSelect(this);
            itemsDiv.classList.toggle('select-hide');
            this.classList.toggle('select-arrow-active');
        });

        itemsDiv.addEventListener('click', function(e) {
            if (e.target.tagName === 'DIV') {
                selectedDiv.textContent = e.target.textContent;
                selectedDiv.setAttribute('data-value', e.target.getAttribute('data-value'));
                selectedDiv.classList.remove('select-arrow-active');
                this.classList.add('select-hide');
            }
        });
    }

    // 为timezone自定义select添加事件监听器
    const tzSelectedDiv = document.getElementById('timezone-selected');
    const tzItemsDiv = document.getElementById('timezone-items');
    if (tzSelectedDiv && tzItemsDiv) {
        tzSelectedDiv.addEventListener('click', function(e) {
            e.stopPropagation();
            closeAllSelect(this);
            tzItemsDiv.classList.toggle('select-hide');
            this.classList.toggle('select-arrow-active');
        });

        tzItemsDiv.addEventListener('click', function(e) {
            if (e.target.tagName === 'DIV') {
                tzSelectedDiv.textContent = e.target.textContent;
                tzSelectedDiv.setAttribute('data-value', e.target.getAttribute('data-value'));
                tzSelectedDiv.classList.remove('select-arrow-active');
                this.classList.add('select-hide');
            }
        });
    }

    // 为添加网址button添加事件监听器
    document.querySelector('.add-url-button').addEventListener('click', addUrl);

    // 为设置按钮添加事件监听器
    document.querySelector('.settings-button').addEventListener('click', function() {
        switchPage('settings-page');
    });

    // 为日程按钮添加事件监听器
    document.querySelector('.schedule-button').addEventListener('click', function() {
        showSchedulePanel();
    });

    // 为返回按钮添加事件监听器（如果在设置页面）
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('back-button')) {
            switchPage('main-page');
        }
    });

    // 为关闭日程按钮添加事件监听器
    document.getElementById('close-schedule').addEventListener('click', function() {
        hideSchedulePanel();
    });

    // 点击日程面板背景关闭
    document.getElementById('schedule-panel').addEventListener('click', function(e) {
        if (e.target.id === 'schedule-panel') {
            hideSchedulePanel();
        }
    });

    // 为添加日程按钮添加事件监听器
    document.getElementById('add-schedule-btn').addEventListener('click', function() {
        showAddSchedulePanel();
    });

    // 为关闭添加日程按钮添加事件监听器
    document.getElementById('close-add-schedule').addEventListener('click', function() {
        hideAddSchedulePanel();
    });

    // 点击添加日程面板背景关闭
    document.getElementById('add-schedule-panel').addEventListener('click', function(e) {
        if (e.target.id === 'add-schedule-panel') {
            hideAddSchedulePanel();
        }
    });

    // 日程表单提交
    document.getElementById('schedule-form').addEventListener('submit', function(e) {
        e.preventDefault();
        saveSchedule();
    });

    // 删除日程按钮事件委托
    document.getElementById('schedule-list').addEventListener('click', function(e) {
        if (e.target.classList.contains('delete-schedule-btn')) {
            const index = parseInt(e.target.getAttribute('data-index'));
            deleteSchedule(index);
        }
    });

    // 主题切换
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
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
    }

    // 清除数据按钮
    const clearButton = document.querySelector('.clear-button');
    if (clearButton) {
        clearButton.addEventListener('click', function() {
            if (confirm('确定要清除所有自定义网址吗？此操作不可撤销。')) {
                localStorage.removeItem('tongjiUrls');
                alert('已清除所有自定义网址。');
                // 重新加载网址列表
                loadUrls();
            }
        });
    }

    // 为返回按钮添加事件监听器（如果在设置页面）
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('back-button')) {
            switchPage('main-page');
        }
    });

    // 为删除按钮添加事件监听器（事件委托）
    document.querySelector('.web-list').addEventListener('click', function(e) {
        if (e.target.classList.contains('delete-btn')) {
            const li = e.target.parentElement;
            const a = li.querySelector('a');
            const url = a.href;
            const name = a.textContent;

            // 从localStorage移除
            const urls = JSON.parse(localStorage.getItem('tongjiUrls')) || [];
            const index = urls.findIndex(u => u.name === name && u.url === url);
            if (index > -1) {
                urls.splice(index, 1);
                localStorage.setItem('tongjiUrls', JSON.stringify(urls));
            }

            // 从DOM移除
            li.remove();

            // 更新网站选择列表
            populateWebsiteSelect();
        }
    });
}

function requestNotificationPermission() {
    if (window.cordova && cordova.plugins && cordova.plugins.notification) {
        cordova.plugins.notification.local.requestPermission(function(granted) {
            console.log('通知权限:', granted);
        });
    }
}

function createNotificationChannel() {
    if (window.cordova && cordova.plugins && cordova.plugins.notification) {
        cordova.plugins.notification.local.createChannel({
            id: 'default-channel',
            name: '默认频道',
            importance: 4,
            description: '用于日程提醒的默认通知频道'
        }, function() {
            console.log('通知频道已创建');
        });
    }
}

function onDeviceReady() {
    initializeApp();
}


function loadUrls() {
    const webList = document.querySelector('.web-list');

    webList.innerHTML = '';

    // 默认urls
    const initialUrls = [
        { name: '同济大学1系统', url: 'https://1.tongji.edu.cn/locallogin' },
        { name: '同济canvas系统', url: 'https://canvas.tongji.edu.cn/login' },
        { name: '同济邮箱', url: 'https://mail.tongji.edu.cn/' },
        { name: '专业排名查询系统', url: 'https://zzfw.tongji.edu.cn/wec-self-print-app-console/mobile.html#/mobile/orderDetail?id=1798312171055091713' },
        { name: 'SITP项目管理系统', url: 'https://cxcy.tongji.edu.cn/' },
        { name: '同济大学移动门户', url: 'https://all4u.tongji.edu.cn/tj-portal/page/mobile' },
        { name: '宿舍购电系统', url: 'http://goudian.tongji.edu.cn/' }
    ];

    initialUrls.forEach(url => {
        addUrlToList(url.name, url.url, false);
    });

    // 保存的urls
    const urls = JSON.parse(localStorage.getItem('tongjiUrls')) || [];
    urls.forEach(url => {
        addUrlToList(url.name, url.url, true);
    });
}

function addUrl() {
    // 获取输入值(网站名+url)
    const name = document.getElementById('site-name').value.trim();
    const url = document.getElementById('site-url').value.trim();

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

    // 更新网站选择列表
    populateWebsiteSelect();

    // 清空输入框
    document.getElementById('site-name').value = '';
    document.getElementById('site-url').value = '';
}

// 添加url到列表
function addUrlToList(name, url, isDeletable = false) {
    const webList = document.querySelector('.web-list');
    const li = document.createElement('li');
    li.className = 'web-url';
    li.innerHTML = `<a href="${url}" target="_blank">${name}</a>${isDeletable ? '<button class="delete-btn">删除</button>' : ''}`;
    webList.appendChild(li);
}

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

// 页面切换函数
function switchPage(pageId) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');

    // 控制设置按钮显示
    const settingsButton = document.querySelector('.settings-button');
    if (pageId === 'settings-page') {
        settingsButton.style.display = 'none';
    } else {
        settingsButton.style.display = 'block';
    }

    // 控制日志按钮显示
    const scheduleButton = document.querySelector('.schedule-button');
    if (pageId === 'settings-page') {
        scheduleButton.style.display = 'none';
    } else {
        scheduleButton.style.display = 'block';
    }
}

// 显示日程面板
function showSchedulePanel() {
    const schedulePanel = document.getElementById('schedule-panel');
    schedulePanel.classList.add('show');
    loadSchedules();
}

// 隐藏日程面板
function hideSchedulePanel() {
    const schedulePanel = document.getElementById('schedule-panel');
    schedulePanel.classList.remove('show');
}

// 显示添加日程面板
function showAddSchedulePanel() {
    hideSchedulePanel();
    const addSchedulePanel = document.getElementById('add-schedule-panel');
    addSchedulePanel.classList.add('show');

    // 设置默认时间
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    const dayAfterTomorrow = new Date(now);
    dayAfterTomorrow.setDate(now.getDate() + 2);

    document.getElementById('start-time').value = tomorrow.toISOString().slice(0, 16);
    document.getElementById('end-time').value = dayAfterTomorrow.toISOString().slice(0, 16);

    // 绑定启用提醒复选框事件
    const reminderEnabled = document.getElementById('reminder-enabled');
    const reminderDetails = document.getElementById('reminder-details');

    reminderEnabled.addEventListener('change', function() {
        reminderDetails.style.display = this.checked ? 'flex' : 'none';
    });

    // 初始状态
    reminderDetails.style.display = reminderEnabled.checked ? 'flex' : 'none';
}

// 隐藏添加日程面板
function hideAddSchedulePanel() {
    const addSchedulePanel = document.getElementById('add-schedule-panel');
    addSchedulePanel.classList.remove('show');
    showSchedulePanel();
}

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
        let websiteInfo = '';
        if (schedule.website) {
            try {
                const website = JSON.parse(schedule.website);
                websiteInfo = `<p>网站: <a href="${website.url}" target="_blank">${website.name}</a></p>`;
            } catch (e) {
                // 如果解析失败，忽略
            }
        }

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

// 保存日程
function saveSchedule() {
    const name = document.getElementById('schedule-name').value.trim();
    const startTime = document.getElementById('start-time').value;
    const endTime = document.getElementById('end-time').value;
    const tzSelectedDiv = document.getElementById('timezone-selected');
    const timezone = tzSelectedDiv.getAttribute('data-value') || 'Asia/Beijing';
    const selectedDiv = document.getElementById('schedule-website-selected');
    const website = selectedDiv.getAttribute('data-value') || '';
    const reminderEnabled = document.getElementById('reminder-enabled').checked;
    const reminderMinutes = reminderEnabled ? parseInt(document.getElementById('reminder-minutes').value) || 5 : 0;
    const reminderSound = reminderEnabled ? document.getElementById('reminder-sound').checked : false;
    const notes = document.getElementById('schedule-notes').value.trim();

    if (!name || !startTime || !endTime) {
        alert('请填写完整信息');
        return;
    }

    const schedule = {
        id: Date.now(), // 添加唯一ID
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

    // 重置表单
    document.getElementById('schedule-form').reset();
    document.getElementById('reminder-minutes').value = '5';
    document.getElementById('reminder-sound').checked = true;
    document.getElementById('reminder-enabled').checked = true;
    document.getElementById('reminder-details').style.display = 'flex';
    // 重置自定义select
    selectedDiv.textContent = '无';
    selectedDiv.setAttribute('data-value', '');
    tzSelectedDiv.textContent = '北京 (UTC+8)';
    tzSelectedDiv.setAttribute('data-value', 'Asia/Beijing');

    hideAddSchedulePanel();
}

// 删除日程
function deleteSchedule(index) {
    if (confirm('确定要删除这个日程吗？')) {
        const schedules = JSON.parse(localStorage.getItem('schedules') || '[]');
        const deletedSchedule = schedules.splice(index, 1)[0];
        localStorage.setItem('schedules', JSON.stringify(schedules));
        
        // 取消相关的提醒通知
        if (window.cordova && cordova.plugins && cordova.plugins.notification && deletedSchedule.reminderEnabled) {
            cordova.plugins.notification.local.cancel(deletedSchedule.id, function() {
                console.log('提醒已取消:', deletedSchedule.id);
            });
        }
        
        loadSchedules();
    }
}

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
                id: schedule.id, // 使用日程ID作为通知ID
                title: '日程提醒',
                text: reminderText,
                trigger: { at: reminderTime },
                sound: schedule.reminderSound ? 'default' : null
            });
        }
    }
}

// 重新调度所有未来的日程提醒
function rescheduleAllReminders() {
    if (window.cordova && cordova.plugins && cordova.plugins.notification) {
        const schedules = JSON.parse(localStorage.getItem('schedules') || '[]');
        const now = new Date();
        
        schedules.forEach(schedule => {
            if (schedule.reminderEnabled) {
                const startTime = new Date(schedule.startTime);
                const reminderTime = new Date(startTime);
                reminderTime.setMinutes(reminderTime.getMinutes() - schedule.reminderMinutes);
                
                // 只重新调度未来的提醒
                if (reminderTime > now) {
                    scheduleReminder(schedule);
                }
            }
        });
    }
}

// 格式化日期时间
function formatDateTime(dateTimeStr) {
    const date = new Date(dateTimeStr);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// 填充网站选择列表
function populateWebsiteSelect() {
    const container = document.getElementById('schedule-website-container');
    const selectedDiv = document.getElementById('schedule-website-selected');
    const itemsDiv = document.getElementById('schedule-website-items');
    if (!container || !selectedDiv || !itemsDiv) return;

    // 清空现有选项（保留"无"选项）
    itemsDiv.innerHTML = '<div data-value="">无</div>';

    // 默认urls
    const initialUrls = [
        { name: '同济大学1系统', url: 'https://1.tongji.edu.cn/locallogin' },
        { name: '同济canvas系统', url: 'https://canvas.tongji.edu.cn/login' },
        { name: '同济邮箱', url: 'https://mail.tongji.edu.cn/' },
        { name: '专业排名查询系统', url: 'https://zzfw.tongji.edu.cn/wec-self-print-app-console/mobile.html#/mobile/orderDetail?id=1798312171055091713' },
        { name: 'SITP项目管理系统', url: 'https://cxcy.tongji.edu.cn/' },
        { name: '同济大学移动门户', url: 'https://all4u.tongji.edu.cn/tj-portal/page/mobile' },
        { name: '宿舍购电系统', url: 'http://goudian.tongji.edu.cn/' }
    ];

    initialUrls.forEach(url => {
        const div = document.createElement('div');
        div.setAttribute('data-value', JSON.stringify(url));
        div.textContent = url.name;
        itemsDiv.appendChild(div);
    });

    // 保存的urls
    const urls = JSON.parse(localStorage.getItem('tongjiUrls')) || [];
    urls.forEach(url => {
        const div = document.createElement('div');
        div.setAttribute('data-value', JSON.stringify(url));
        div.textContent = url.name;
        itemsDiv.appendChild(div);
    });
}

function closeAllSelect(elmnt) {
    const items = document.getElementsByClassName('select-items');
    const selected = document.getElementsByClassName('select-selected');
    for (let i = 0; i < selected.length; i++) {
        if (elmnt !== selected[i]) {
            selected[i].classList.remove('select-arrow-active');
        }
    }
    for (let i = 0; i < items.length; i++) {
        if (elmnt !== items[i] && elmnt !== selected[i]) {
            items[i].classList.add('select-hide');
        }
    }
}

// 点击页面其他地方关闭select
document.addEventListener('click', closeAllSelect);