// deviceready:Cordova事件, 当 原生容器、WebView、Cordova 插件 (如相机、定位) 全部初始化完成后，才会触发
document.addEventListener('deviceready', onDeviceReady, false);

// 开发调试用, 方便在电脑浏览器(如 Chrome)中直接测试(cordova run browser)
document.addEventListener('DOMContentLoaded', function() {
    if (!window.cordova) {
        onDeviceReady();
    }
});

function onDeviceReady() {
    // 加载已保存的网址
    loadUrls();

    // 为添加网址button添加事件监听器
    document.querySelector('.add-url-button').addEventListener('click', addUrl);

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
        }
    });

    // 为搜索框添加事件监听器
    document.getElementById('search-box').addEventListener('input', filterUrls);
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
