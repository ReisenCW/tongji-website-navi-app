# 同济大学网站导航App
## 项目简介
- 这是一个基于Apache Cordova构建的简单Android移动应用，旨在为同济大学的师生提供便捷的校园网站导航服务。用户可以快速访问常用的同济大学网站，并且可以自定义添加/删除常用网址。

## 环境需求
- Node.js
- Java 17/21
- Gradle 8.13
- Apache Cordova
- Android SDK以及模拟器

<br>

- 具体可见 [Apache Cordova官网文档](https://cordova.apache.ac.cn/docs/en/latest/guide/platforms/android/index.html)

## 安装与运行
- cordova的安装
```shell
# 保证已安装npm
npm install -g cordova
```

- 项目构建
```shell
# 添加平台, 添加成功后项目目录会出现"platforms/android"文件夹
cordova platform add android

# 添加插件
# 通知插件
cordova plugin add cordova-plugin-local-notifications
# 响铃插件
cordova plugin add cordova-plugin-dialogs

# 构建项目, 生成apk文件在"platforms/android/app/build/outputs/apk/debug/"目录下
# 注意配置环境变量ANDROID_HOME和JAVA_HOME
cordova build android

# 在模拟器上运行项目, 如果控制台出现乱码可以在cmd/powershell中执行chcp 65001切换到utf-8编码(也可以在终端启动项就加入该命令自动切换)
cordova run android --emulated
```

- 如果没有安卓SDK环境，可以使用cordova的browser平台在浏览器中调试
```shell
# 添加浏览器平台
cordova platform add browser

# 添加插件同上
cordova plugin add cordova-plugin-local-notifications
cordova plugin add cordova-plugin-dialogs

# 在浏览器中运行
cordova run browser
```

## 功能说明
- 预置常用的同济大学网站链接，如1系统、canvas、同济邮箱、同济SITP项目管理系统等。
- 用户可以通过应用界面添加自定义的网址，并保存到本地存储中。
- 用户可以删除已添加的网址，预置的网址不可删除。
- 点击网址链接时，会在系统默认浏览器中打开对应的网站。
- 用户可以通过搜索框快速查找已保存的网址。

## 目录结构
- www/: 应用的前端代码，包括HTML、CSS和JavaScript文件。
  - index.html: 应用的主HTML文件。
  - css/: 存放样式文件。
  - js/: 存放JavaScript文件。
- platforms/: Cordova生成的各个平台相关代码。

## 模拟器运行截图

![android_emulator_run](image/emulator.png)

## 手机运行截图

![android_app_run](image/app.png)

## 代码介绍

### 配置信息
- `.css`与`.js`文件的导入
```html
<head>
  <!-- other codes... -->
  <!-- 导入css样式文件 -->
  <link rel="stylesheet" href="css/index.css">
</head>
<body>
  <!-- other codes... -->
  <!-- 导入js脚本文件 -->
  <script src="js/index.js"></script>
</body>
```

- `index.html`的`<head>`中通过meta标签来配置页面的基本信息和安全策略
```html
<!-- 指明使用utf8编码, 防止乱码 -->
<meta charset="utf-8">
<!-- 限制页面能加载的资源来源,防止 XSS 攻击(跨站脚本攻击) -->
<meta http-equiv="Content-Security-Policy"
    content="default-src 'self' data: https://ssl.gstatic.com 'unsafe-eval'; style-src 'self' 'unsafe-inline'; media-src *; img-src 'self' data: content:;">
<!-- 禁止手机浏览器自动把页面中的数字识别为电话号码 -->
<meta name="format-detection" content="telephone=no">
<!-- 禁止部分微软设备点击页面元素时出现的边框高亮 -->
<meta name="msapplication-tap-highlight" content="no">
<!-- 移动端视口适配(决定 App 适配手机屏幕) -->
<meta name="viewport" content="initial-scale=1, maximum-scale=1, width=device-width, user-scalable=no, viewport-fit=cover">
<!-- 浅色/深色模式,随系统切换 -->
<meta name="color-scheme" content="light dark">
<!-- 导入css样式文件 -->
<link rel="stylesheet" href="css/index.css">
```

### 页面样式
- 主要由两部分组成
  - `header`：包含同济logo以及主副标题
  - `content`：包含app主题界面，包括搜索框，网站列表，以及添加网站的输入框和按钮

- 按钮和网站列表的点击特效实现
```css
.web-url a:hover {
    background-color: #3399ff;
}

.web-url a:active {
    background-color: #004080;
}

.delete-btn:hover {
    background-color: #c82333;
}

.add-url-button:hover {
    background-color: #34ce57;
    transform: translateY(-2px);
}

.add-url-button:active {
    background-color: #1e7e34;
    transform: translateY(0);
}
```

![click url](image/click.png)


- 实现网站列表的滚动
```css
.web-url-displayer {
    background-color: white;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    margin: 0 auto;
    overflow-y: auto;
    padding: 10px;
    width: 90%;
}
```

- 实现响应式布局，适配不同屏幕尺寸
```css
.content {
    display: flex;
    flex-direction: column;
    margin: 0 auto;
    max-width: 600px;
    overflow: hidden;
    width: 95%;
}

.search-input input {
    border: 1px solid #ccc;
    border-radius: 4px;
    box-sizing: border-box;
    display: block;
    font-size: 12px;
    margin: 0 auto;
    min-width: 0;
    padding: 10px;
    width: 95%;
}
```

![web](image/web_display.png)

### 功能实现
- 使用`localStorage`来存储用户添加的网站，实现数据的持久化
```javascript
// 保存到localStorage
const urls = JSON.parse(localStorage.getItem('tongjiUrls')) || [];
urls.push({ name, url });
localStorage.setItem('tongjiUrls', JSON.stringify(urls));

// 从localStorage加载
const savedUrls = JSON.parse(localStorage.getItem('tongjiUrls')) || [];
savedUrls.forEach(url => {
    addUrlToList(url.name, url.url, true);
});
```

- 通过事件监听实现用户交互功能，如添加、删除网站，过滤(搜索)网站等
```javascript
// 为添加网址button添加事件监听器
document.querySelector('.add-url-button').addEventListener('click', addUrl);

// 为删除按钮添加事件监听器（事件委托）
document.querySelector('.web-list').addEventListener('click', function(e) {
    if (e.target.classList.contains('delete-btn')) {
        // 删除逻辑
        const li = e.target.parentElement;
        const a = li.querySelector('a');
        const url = a.href;
        const name = a.textContent;
        const urls = JSON.parse(localStorage.getItem('tongjiUrls')) || [];
        const index = urls.findIndex(u => u.name === name && u.url === url);
        if (index > -1) {
            urls.splice(index, 1);
            localStorage.setItem('tongjiUrls', JSON.stringify(urls));
        }
        li.remove();
    }
});

// 为搜索框添加事件监听器
document.getElementById('search-box').addEventListener('input', filterUrls);
```

- 添加网址的逻辑实现
```javascript
function addUrl() {
    // 获取输入值(网站名+url)
    const name = document.getElementById('site-name').value.trim();
    const url = document.getElementById('site-url').value.trim();

    // 简单验证输入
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
```

![null_input](image/null_input.png)

- 搜索过滤的逻辑实现
```javascript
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
