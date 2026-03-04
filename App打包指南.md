# 火车站客流预测系统 - App打包指南

## 📱 方案选择

本项目使用 **Capacitor** 将Web应用打包成移动App。

**Capacitor优势**：
- ✅ 与Vue.js完美集成
- ✅ 访问原生设备功能
- ✅ 性能接近原生App
- ✅ 支持iOS和Android

---

## 🚀 快速开始

### 1. 环境准备

**必需软件**：
- Node.js (v16+)
- Android Studio（打包Android）
- Xcode（打包iOS，仅Mac）
- Java JDK 11+
- Android SDK

### 2. 已完成的配置

✅ **Capacitor已安装**
- `@capacitor/core`
- `@capacitor/cli`

✅ **配置文件已创建**
- `capacitor.config.json` - 应用配置
  - App ID: `com.railway.passengerflow`
  - App名称: `火车站客流预测`
  - 启动画面已配置

### 3. 打包步骤

#### 步骤一：构建Web应用

```bash
npm run build
```

这会生成 `dist` 目录，包含所有静态文件。

#### 步骤二：添加移动平台

**Android平台**：
```bash
npm install @capacitor/android
npx cap add android
```

**iOS平台**（仅Mac）：
```bash
npm install @capacitor/ios
npx cap add ios
```

#### 步骤三：同步Web代码到原生项目

```bash
npx cap sync
```

#### 步骤四：打开原生IDE

**Android**：
```bash
npx cap open android
```

**iOS**：
```bash
npx cap open ios
```

#### 步骤五：打包生成APK/IPA

**Android打包**：
1. 在Android Studio中，选择 `Build` → `Generate Signed Bundle / APK`
2. 选择 `APK`
3. 配置签名密钥（首次需要创建）
4. 选择 `release` 版本
5. 点击 `Finish` 生成APK

**iOS打包**（仅Mac）：
1. 在Xcode中，选择 `Product` → `Archive`
2. 等待编译完成
3. 在Organizer中选择Archive，点击 `Distribute App`
4. 选择分发方式（App Store、Ad Hoc等）

---

## 📋 详细配置说明

### 应用配置 (capacitor.config.json)

```json
{
  "appId": "com.railway.passengerflow",
  "appName": "火车站客流预测",
  "webDir": "dist",
  "plugins": {
    "SplashScreen": {
      "launchShowDuration": 3000,
      "backgroundColor": "#1a1a2e",
      "showSpinner": true,
      "spinnerColor": "#00d4aa"
    }
  }
}
```

### 图标和启动画面

**图标配置**：
1. 准备图标文件（1024x1024像素）
2. 放在 `resources/icon.png`
3. 运行：`npx capacitor-resources`

**启动画面配置**：
1. 准备启动画面（2732x2732像素）
2. 放在 `resources/splash.png`
3. 运行：`npx capacitor-resources`

---

## 🔧 常用命令

```bash
# 构建Web应用
npm run build

# 同步Web代码到原生项目
npx cap sync

# 复制Web资源（不更新原生配置）
npx cap copy

# 更新原生配置
npx cap update

# 打开Android Studio
npx cap open android

# 打开Xcode
npx cap open ios

# 运行到Android设备
npx cap run android

# 运行到iOS设备
npx cap run ios
```

---

## 📱 原生功能集成

### 安装常用插件

```bash
# 相机
npm install @capacitor/camera

# 文件系统
npm install @capacitor/filesystem

# 本地存储
npm install @capacitor/preferences

# 网络状态
npm install @capacitor/network

# 推送通知
npm install @capacitor/push-notifications

# 地理位置
npm install @capacitor/geolocation
```

### 同步插件

```bash
npx cap sync
```

---

## 🎨 适配移动端的优化建议

### 1. 响应式设计

确保所有页面都支持移动端显示：
- 使用响应式布局（已配置）
- 触摸友好的按钮大小（最小44x44像素）
- 适配不同屏幕尺寸

### 2. 性能优化

- 图片懒加载
- 代码分割
- 减少HTTP请求
- 启用Gzip压缩

### 3. 移动端特性

- 支持手势操作
- 下拉刷新
- 上拉加载更多
- 触摸滑动

---

## 📦 发布到应用商店

### Android发布流程

1. **准备材料**：
   - 应用图标（512x512）
   - 应用截图（手机+平板）
   - 应用描述
   - 隐私政策链接

2. **生成签名APK**：
   - 使用Android Studio生成签名APK
   - 或使用命令行：`./gradlew assembleRelease`

3. **上传到Google Play**：
   - 登录 [Google Play Console](https://play.google.com/console)
   - 创建新应用
   - 上传APK
   - 填写应用信息
   - 提交审核

### iOS发布流程

1. **准备材料**：
   - Apple Developer账号（$99/年）
   - 应用图标
   - 应用截图
   - 应用描述

2. **打包上传**：
   - 使用Xcode Archive
   - 上传到App Store Connect

3. **提交审核**：
   - 登录 [App Store Connect](https://appstoreconnect.apple.com)
   - 填写应用信息
   - 提交审核

---

## ⚠️ 注意事项

### 1. 网络请求

移动端需要配置允许HTTP请求：
- Android：已在 `capacitor.config.json` 中配置 `cleartext: true`
- iOS：需要在 `Info.plist` 中配置 `NSAppTransportSecurity`

### 2. 后端API地址

确保移动端能访问后端API：
- 开发环境：使用局域网IP
- 生产环境：使用HTTPS域名

### 3. 本地存储

Web端的 `localStorage` 在App中可用，但建议使用Capacitor的 `Preferences` 插件：

```javascript
import { Preferences } from '@capacitor/preferences';

// 存储数据
await Preferences.set({
  key: 'user',
  value: JSON.stringify(userData)
});

// 读取数据
const { value } = await Preferences.get({ key: 'user' });
```

---

## 🔍 调试技巧

### Android调试

1. **Chrome DevTools**：
   - 打开 Chrome → `chrome://inspect`
   - 选择设备，点击 `Inspect`

2. **Android Studio**：
   - 使用Logcat查看日志
   - 设置断点调试

### iOS调试

1. **Safari DevTools**：
   - 打开 Safari → 偏好设置 → 高级 → 勾选"在菜单栏中显示开发菜单"
   - 连接设备，选择 `开发` → 设备名称 → 页面

2. **Xcode**：
   - 使用控制台查看日志
   - 设置断点调试

---

## 📚 参考资源

- [Capacitor官方文档](https://capacitorjs.com/docs)
- [Capacitor插件列表](https://capacitorjs.com/docs/plugins)
- [Android开发者文档](https://developer.android.com/)
- [iOS开发者文档](https://developer.apple.com/documentation/)

---

## ✅ 打包检查清单

- [ ] Web应用构建成功 (`npm run build`)
- [ ] 移动平台已添加 (`npx cap add android/ios`)
- [ ] 代码已同步 (`npx cap sync`)
- [ ] 图标和启动画面已配置
- [ ] 原生功能插件已安装
- [ ] 网络请求配置正确
- [ ] 测试通过（真机测试）
- [ ] 应用签名已配置
- [ ] 应用商店信息已准备

---

**祝您打包顺利！🎉**
