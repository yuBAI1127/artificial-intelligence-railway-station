# ngrok 内网穿透使用指南

## 🚀 快速开始

### 步骤 1：启动 ngrok

双击运行 `start-ngrok.bat`

会弹出两个窗口：
- 窗口 1：基础预测 API (端口 5000)
- 窗口 2：高级预测 API (端口 5001)

### 步骤 2：获取公网域名

在弹出的窗口中找到类似这样的内容：

```
Session Status                online
Account                       your-email@gmail.com (Plan: Free)
Version                       3.36.1
Region                        United States (us)
Web Interface                 http://127.0.0.1:4040
Forwarding                    https://abc123-def456.ngrok-free.app -> http://localhost:5000
```

**记录下两个 Forwarding 地址：**
- 基础预测 API：`https://xxx.ngrok-free.app` (端口 5000 的窗口)
- 高级预测 API：`https://yyy.ngrok-free.app` (端口 5001 的窗口)

### 步骤 3：更新小程序配置

**方法 A：使用脚本（推荐）**

双击运行 `update-api-config.bat`，按提示输入两个 ngrok 域名。

**方法 B：手动修改**

编辑 `miniprogram/app.js`：

```javascript
globalData: {
  userInfo: null,
  apiBaseUrl: 'https://abc123.ngrok-free.app', // 替换为实际的 ngrok 域名
  advancedApiBaseUrl: 'https://xyz789.ngrok-free.app', // 替换为实际的 ngrok 域名
}
```

### 步骤 4：配置小程序服务器域名

1. 登录微信公众平台：https://mp.weixin.qq.com/
2. 进入"开发" → "开发设置"
3. 找到"服务器域名"
4. 在"request 合法域名"中添加：
   - `https://abc123.ngrok-free.app`
   - `https://xyz789.ngrok-free.app`

**注意：** 每月只能修改 5 次，请谨慎操作！

### 步骤 5：重新编译小程序

在微信开发者工具中点击"编译"按钮。

### 步骤 6：真机测试

1. 点击"预览"按钮
2. 用微信扫描二维码
3. 在别人手机上测试智能预测功能

---

## 📋 完整流程图

```
┌─────────────────────────────────────────┐
│  1. 双击运行 start-ngrok.bat            │
│     ↓                                   │
│  2. 查看弹出的窗口，获取公网域名         │
│     ↓                                   │
│  3. 双击运行 update-api-config.bat      │
│     输入两个 ngrok 域名                  │
│     ↓                                   │
│  4. 登录微信公众平台                     │
│     配置服务器域名                       │
│     ↓                                   │
│  5. 微信开发者工具中重新编译             │
│     ↓                                   │
│  6. 点击"预览"生成二维码                 │
│     ↓                                   │
│  7. 用微信扫描二维码                     │
│     在别人手机上测试                     │
└─────────────────────────────────────────┘
```

---

## ⚠️ 注意事项

### ngrok 免费版限制

1. **域名会变化**
   - 每次重启 ngrok，域名都会变化
   - 需要重新更新配置

2. **连接数限制**
   - 免费版有并发连接数限制
   - 可能会出现连接超时

3. **流量限制**
   - 免费版有每月流量限制

### 小程序限制

1. **域名配置**
   - 每月只能修改 5 次
   - 必须使用 HTTPS

2. **域名校验**
   - 开发环境可以关闭校验
   - 生产环境必须配置合法域名

---

## 🔧 常见问题

### Q1: ngrok 窗口显示 "Session Status: online" 但无法访问？

**A**: 
1. 检查后端服务是否正常运行
2. 检查端口是否正确 (5000 和 5001)
3. 尝试在浏览器中访问 ngrok 域名

### Q2: 小程序提示 "request:fail"？

**A**:
1. 检查是否已配置服务器域名
2. 检查域名是否正确
3. 重新编译小程序
4. 清除小程序缓存

### Q3: ngrok 域名每次都变化，很麻烦？

**A**:
1. 购买 ngrok 付费版（固定域名）
2. 使用花生壳（国内更稳定）
3. 部署到云服务器（推荐生产环境）

### Q4: 如何查看 ngrok 状态？

**A**:
访问 http://127.0.0.1:4040 查看 ngrok Web 界面

---

## 💡 提示

### 保持 ngrok 运行

- 不要关闭 ngrok 窗口
- 如果关闭，域名会变化
- 需要重新配置

### 测试连接

在浏览器中访问：
- `https://your-ngrok-domain.ngrok-free.app/api/status`
- `https://your-ngrok-domain.ngrok-free.app/api/advanced-prediction/status`

---

## 📚 相关文档

- [ngrok 官方文档](https://ngrok.com/docs)
- [微信小程序网络使用说明](https://developers.weixin.qq.com/miniprogram/dev/framework/ability/network.html)
- [真机调试解决方案](./真机调试解决方案.md)

---

**现在双击 `start-ngrok.bat` 开始使用！** ✅
