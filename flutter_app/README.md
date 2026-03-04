# 火车站客流预测系统 - Flutter App

## 📱 项目概述

这是一个使用Flutter开发的移动App，通过WebView集成现有的火车站客流预测与智能调度系统Web应用。

## 🚀 快速开始

### 1. 环境准备

**必需软件**：
- Flutter SDK (3.0+)
- Android Studio (或 VS Code + Flutter插件)
- Android SDK
- Java JDK 11+

### 2. 安装Flutter

**Windows安装步骤**：
1. 下载Flutter SDK：https://flutter.dev/docs/get-started/install/windows
2. 解压到 `C:\flutter`
3. 添加环境变量：
   - 系统变量 → 新建 → 变量名：`FLUTTER_HOME`，变量值：`C:\flutter`
   - 编辑系统变量 `Path` → 添加：`%FLUTTER_HOME%\bin`
4. 验证安装：
   ```bash
   flutter --version
   ```

### 3. 配置项目

**安装依赖**：
```bash
cd flutter_app
flutter pub get
```

**检查环境**：
```bash
flutter doctor
```

### 4. 运行项目

**连接Android设备**：
- 开启USB调试模式
- 连接电脑

**运行App**：
```bash
flutter run
```

**或使用VS Code**：
1. 打开项目
2. 按 `F5` 运行

### 5. 构建APK

**构建调试版本**：
```bash
flutter build apk
```

**构建发布版本**：
```bash
flutter build apk --release
```

**APK位置**：
```
build/app/outputs/flutter-apk/app-release.apk
```

## 🔧 项目配置

### WebView配置

**Web应用地址**：
- 开发环境：`http://localhost:5173/`
- 生产环境：需要修改为服务器地址

**修改方法**：
在 `lib/main.dart` 文件中：
```dart
initialUrl: 'http://localhost:5173/',  // 开发环境
// initialUrl: 'https://your-server.com/',  // 生产环境
```

### 权限配置

**已配置的权限**：
- `INTERNET` - 访问网络
- `ACCESS_NETWORK_STATE` - 检查网络状态
- `ACCESS_WIFI_STATE` - 检查WiFi状态

### 依赖包

- `webview_flutter` - WebView组件
- `connectivity_plus` - 网络状态检查
- `url_launcher` - 打开链接
- `flutter_svg` - SVG图标支持

## 📱 功能特点

### 核心功能
- ✅ 集成Web应用
- ✅ 网络状态检测
- ✅ 加载状态显示
- ✅ 错误处理
- ✅ 响应式布局

### 用户体验
- 🎨 现代Material Design界面
- 📱 适配不同屏幕尺寸
- ⚡ 流畅的加载动画
- 📊 完整的Web应用功能

### 技术优势
- 🔄 实时同步Web应用更新
- 🎯 无需重复开发
- 📱 跨平台支持（Android/iOS）
- 🔧 易于维护和更新

## 🌐 后端API配置

**开发环境**：
- 确保后端服务运行在 `http://localhost:5000`
- 手机需要与电脑在同一局域网

**生产环境**：
1. 部署后端服务到服务器
2. 修改Web应用中的API地址
3. 修改Flutter App中的WebView地址

## 📦 发布流程

### Android发布

1. **生成签名密钥**：
   ```bash
   keytool -genkey -v -keystore key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias key
   ```

2. **配置签名**：
   在 `android/app/build.gradle` 中添加：
   ```gradle
   android {
     ...
     signingConfigs {
       release {
         storeFile file('key.jks')
         storePassword 'your_password'
         keyAlias 'key'
         keyPassword 'your_password'
       }
     }
     buildTypes {
       release {
         signingConfig signingConfigs.release
       }
     }
   }
   ```

3. **构建发布版本**：
   ```bash
   flutter build apk --release
   ```

4. **上传到Google Play**：
   - 登录Google Play Console
   - 创建新应用
   - 上传APK
   - 填写应用信息
   - 提交审核

### iOS发布

1. **配置Xcode**：
   ```bash
   flutter build ios
   open ios/Runner.xcworkspace
   ```

2. **配置签名**：
   - 在Xcode中配置证书和描述文件

3. **构建和上传**：
   - 使用Xcode Archive
   - 上传到App Store Connect
   - 提交审核

## ⚠️ 注意事项

### 开发环境
- 确保Web应用正在运行：`npm run dev`
- 确保后端服务正在运行：`python app_simple.py` 和 `python advanced_prediction_api.py`
- 手机需要与电脑在同一局域网

### 生产环境
- 使用HTTPS协议
- 配置服务器CORS
- 优化Web应用性能
- 配置适当的缓存策略

### 常见问题

**WebView白屏**：
- 检查网络连接
- 检查Web应用是否正在运行
- 检查Web应用地址是否正确

**网络权限错误**：
- 确保已添加网络权限
- 检查AndroidManifest.xml配置

**构建失败**：
- 运行 `flutter doctor` 检查环境
- 确保所有依赖已安装
- 清理项目：`flutter clean`

## 🎯 技术支持

### 调试命令
```bash
# 查看日志
flutter logs

# 清理项目
flutter clean

# 升级依赖
flutter pub upgrade

# 检查环境
flutter doctor
```

### 性能优化
- 使用 `flutter build apk --split-per-abi` 生成针对不同架构的APK
- 配置Web应用缓存策略
- 优化Web应用加载速度

## 📚 参考资源

- [Flutter官方文档](https://flutter.dev/docs)
- [WebView Flutter插件](https://pub.dev/packages/webview_flutter)
- [Flutter发布指南](https://flutter.dev/docs/deployment)

---

**祝您开发顺利！🎉**
