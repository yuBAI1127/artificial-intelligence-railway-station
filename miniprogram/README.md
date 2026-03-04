# 火车站客流预测与智能调度系统 - 微信小程序

## 📱 项目概述

这是一个基于微信小程序开发的火车站客流预测应用，通过调用后端API提供智能预测、趋势分析、客流分析等功能。

## 🚀 快速开始

### 1. 环境准备

**必需软件**：
- 微信开发者工具：[下载地址](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
- 后端服务（确保已启动）

### 2. 项目配置

**修改API地址**：
在 `app.js` 中配置后端API地址：
```javascript
globalData: {
  apiBaseUrl: 'http://localhost:5000', // 开发环境
  // apiBaseUrl: 'https://your-server.com', // 生产环境
}
```

**配置服务器域名**（生产环境）：
1. 登录[微信公众平台](https://mp.weixin.qq.com/)
2. 进入"开发" → "开发设置" → "服务器域名"
3. 添加request合法域名：`https://your-server.com`

### 3. 导入项目

1. 打开微信开发者工具
2. 点击"导入项目"
3. 选择 `miniprogram` 目录
4. 填写AppID（如果没有，选择"测试号"）
5. 点击"确定"

### 4. 运行项目

1. 点击"编译"按钮
2. 在模拟器中查看效果
3. 点击"预览"生成二维码，用手机微信扫描测试

## 📁 项目结构

```
miniprogram/
├── app.js                 ← 小程序入口
├── app.json               ← 全局配置
├── app.wxss               ← 全局样式
├── pages/                 ← 页面目录
│   ├── index/             ← 首页
│   ├── prediction/        ← 智能预测页面
│   ├── trend/             ← 趋势预测页面
│   ├── analysis/          ← 客流分析页面
│   ├── route/             ← 路线分析页面
│   ├── statistics/        ← 数据统计页面
│   └── profile/           ← 个人中心页面
├── images/                ← 图片资源
└── utils/                 ← 工具函数
```

## 🎯 功能特点

### 核心功能
- ✅ **智能预测** - 基于机器学习的客流量预测
- ✅ **趋势分析** - 历史数据趋势展示
- ✅ **客流分析** - 实时客流分布
- ✅ **路线分析** - 路线准点率统计
- ✅ **数据统计** - 综合数据报表

### 用户体验
- 🎨 现代化深色主题设计
- 📱 适配各种手机屏幕
- ⚡ 快速响应的交互体验
- 📊 直观的数据可视化

### 技术优势
- 🔄 实时数据同步
- 🎯 精准的预测算法
- 📱 原生小程序体验
- 🔧 易于维护和更新

## 🔧 开发指南

### 添加新页面

1. 在 `pages` 目录下创建新页面文件夹
2. 创建四个文件：`page.js`, `page.json`, `page.wxml`, `page.wxss`
3. 在 `app.json` 的 `pages` 数组中添加页面路径

### 调用后端API

```javascript
wx.request({
  url: app.globalData.apiBaseUrl + '/api/your-endpoint',
  method: 'GET', // 或 'POST'
  data: {
    // 请求参数
  },
  success: (res) => {
    console.log('请求成功:', res.data)
  },
  fail: (err) => {
    console.error('请求失败:', err)
  }
})
```

### 数据绑定

```xml
<!-- WXML -->
<view>{{message}}</view>
<input value="{{inputValue}}" bindinput="onInput" />
```

```javascript
// JS
Page({
  data: {
    message: 'Hello World',
    inputValue: ''
  },
  onInput(e) {
    this.setData({
      inputValue: e.detail.value
    })
  }
})
```

## 📦 发布流程

### 1. 上传代码

1. 在微信开发者工具中点击"上传"
2. 填写版本号和项目备注
3. 点击"上传"

### 2. 提交审核

1. 登录[微信公众平台](https://mp.weixin.qq.com/)
2. 进入"管理" → "版本管理"
3. 找到开发版本，点击"提交审核"
4. 填写小程序信息并提交

### 3. 发布上线

审核通过后，在"版本管理"中点击"发布"即可上线。

## ⚠️ 注意事项

### 开发环境
- 确保后端服务已启动
- 手机需要与电脑在同一局域网（开发环境）
- 在开发者工具中开启"不校验合法域名"（开发环境）

### 生产环境
- 配置HTTPS域名
- 配置服务器域名白名单
- 优化API响应速度
- 配置适当的数据缓存策略

### 常见问题

**真机调试白屏**：
- 检查网络连接
- 检查API地址是否正确
- 检查服务器域名是否已配置

**数据加载失败**：
- 检查后端服务是否运行
- 检查网络权限是否开启
- 查看控制台错误信息

**样式显示异常**：
- 检查基础库版本
- 检查样式单位（rpx）
- 检查微信版本兼容性

## 🎯 后续优化

### 功能扩展
- [ ] 添加用户登录功能
- [ ] 添加历史记录功能
- [ ] 添加推送通知功能
- [ ] 添加离线缓存功能

### 性能优化
- [ ] 优化图片加载
- [ ] 添加数据分页
- [ ] 优化列表渲染
- [ ] 添加骨架屏

## 📚 参考资源

- [微信小程序官方文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)
- [微信小程序组件库](https://developers.weixin.qq.com/miniprogram/dev/component/)
- [微信小程序API文档](https://developers.weixin.qq.com/miniprogram/dev/api/)

---

**祝您开发顺利！🎉**
