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

## App快照

![alt text](image/image.png)
