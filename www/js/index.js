document.addEventListener('deviceready', onDeviceReady, false);

function onDeviceReady() {
    console.log('Running cordova-' + cordova.platformId + '@' + cordova.version);
    document.getElementById('deviceready').classList.add('ready');

    // Load saved URLs
    loadUrls();

    // Add event listener for add URL button
    document.querySelector('.add-url').addEventListener('click', addUrl);
}

function loadUrls() {
    console.log('Loading saved URLs');
    const urls = JSON.parse(localStorage.getItem('tongjiUrls')) || [];
    const webList = document.querySelector('.web-list');

    // Clear existing list except initial ones
    const initialItems = Array.from(webList.children);
    webList.innerHTML = '';

    // Add initial URLs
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
        addUrlToList(url.name, url.url);
    });

    // Add saved URLs
    urls.forEach(url => {
        addUrlToList(url.name, url.url);
    });
}

function addUrl() {
    const name = document.getElementById('site-name').value.trim();
    const url = document.getElementById('site-url').value.trim();

    if (!name || !url) {
        alert('请填写网站名称和网址');
        return;
    }

    // Validate URL
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        alert('网址必须以http://或https://开头');
        return;
    }

    addUrlToList(name, url);

    // Save to localStorage
    const urls = JSON.parse(localStorage.getItem('tongjiUrls')) || [];
    urls.push({ name, url });
    localStorage.setItem('tongjiUrls', JSON.stringify(urls));

    // Clear inputs
    document.getElementById('site-name').value = '';
    document.getElementById('site-url').value = '';
}

function addUrlToList(name, url) {
    console.log(`Adding URL to list: ${name} - ${url}`);
    const webList = document.querySelector('.web-list');
    const li = document.createElement('li');
    li.className = 'web-url';
    li.innerHTML = `<a href="${url}" target="_blank">${name}</a>`;
    webList.appendChild(li);
}
