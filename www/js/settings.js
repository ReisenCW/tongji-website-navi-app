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

function onDeviceReady() {
    // 返回按钮
    document.querySelector('.back-button').addEventListener('click', function() {
        window.location.href = 'index.html';
    });

    // 主题切换
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    // 检测系统主题偏好
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    // 加载保存的主题，如果没有保存，则根据系统偏好设置
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        if (savedTheme === 'dark') {
            body.classList.add('dark');
            themeToggle.checked = true;
        } else {
            body.classList.remove('dark');
            themeToggle.checked = false;
        }
    } else {
        // 没有保存的主题，根据系统偏好设置
        if (prefersDark) {
            body.classList.add('dark');
            themeToggle.checked = true;
            localStorage.setItem('theme', 'dark');
        } else {
            body.classList.remove('dark');
            themeToggle.checked = false;
            localStorage.setItem('theme', 'light');
        }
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

    // 清除数据按钮
    document.querySelector('.clear-button').addEventListener('click', function() {
        if (confirm('确定要清除所有自定义网址吗？此操作不可撤销。')) {
            localStorage.removeItem('tongjiUrls');
            alert('已清除所有自定义网址。');
        }
    });
}