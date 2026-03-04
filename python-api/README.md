# 客流量预测系统集成指南

## 概述

后端人员提供的客流量预测模型使用了先进的机器学习算法。由于当前Python版本（3.7）的限制，我们创建了一个简化版本的预测服务，使用随机森林算法进行客流量预测。

## 简化版预测模型特点

- **算法**：随机森林回归（Random Forest Regressor）
- **特征工程**：自动提取时间、天气、节假日等特征
- **数据预处理**：自动处理缺失值和数据类型转换
- **模型评估**：R²分数和均方误差（MSE）
- **API接口**：完整的训练和预测接口

## 系统架构

```
前端 (Vue.js) → Node.js后端 → Python预测服务 → 机器学习模型
```

## 集成步骤

### 1. 安装Python依赖

进入 `python-api` 目录，安装所需的Python包：

```bash
cd python-api
pip install -r requirements.txt
```

### 2. 启动Python预测服务

在 `python-api` 目录下运行：

```bash
python app_simple.py
```

或者双击运行 `start.bat` 文件。

Python服务将在 `http://localhost:5000` 启动。

### 3. 重启Node.js后端

Node.js后端已经更新，会自动调用Python预测服务。

### 4. 使用预测API

#### 4.1 训练模型

在前端调用以下API训练模型：

```javascript
const response = await api.railway.trainPredictionModel('火车站客流量数据.csv');
```

#### 4.2 获取预测结果

```javascript
const response = await api.railway.getPrediction(24); // 预测未来24小时
```

#### 4.3 检查模型状态

```javascript
const response = await api.railway.getPredictionStatus();
```

## API接口说明

### Python预测服务接口

#### POST /api/train
训练预测模型

请求体：
```json
{
  "csv_path": "火车站客流量数据.csv"
}
```

响应：
```json
{
  "success": true,
  "message": "模型训练成功",
  "features": ["feature1", "feature2", ...]
}
```

#### POST /api/predict
获取预测结果

请求体：
```json
{
  "hours": 24
}
```

响应：
```json
{
  "success": true,
  "predictions": {
    "high_frequency": [100, 150, 200, ...],
    "low_frequency": [80, 120, 160, ...],
    "space_time": [90, 130, 180, ...],
    "features": ["feature1", "feature2", ...]
  }
}
```

#### GET /api/status
获取模型状态

响应：
```json
{
  "success": true,
  "is_trained": true,
  "features": ["feature1", "feature2", ...]
}
```

### Node.js后端接口

#### POST /api/prediction/train
训练预测模型（代理到Python服务）

#### POST /api/prediction/predict
获取预测结果（代理到Python服务）

#### GET /api/prediction/status
获取预测状态（代理到Python服务）

## 数据格式要求

CSV文件需要包含以下列：
- `record_time`: 记录时间
- `station_name`: 站点名称
- `passenger_flow`: 客流量
- `temperature`: 温度
- `weather`: 天气类型
- `is_holiday`: 是否节假日
- `time_period`: 时段
- `security_check_channels`: 安检通道数
- `has_larger_event`: 是否有大型活动
- `train_delay`: 是否晚点

## 注意事项

1. **Python服务必须先启动**：Node.js后端依赖Python预测服务，必须先启动Python服务。
2. **数据文件路径**：确保CSV数据文件在正确的路径下。
3. **训练时间**：模型训练可能需要较长时间，请耐心等待。
4. **内存要求**：机器学习模型需要较大的内存，建议至少8GB内存。
5. **端口冲突**：确保5000端口没有被其他程序占用。

## 故障排除

### Python服务无法启动
- 检查Python版本（建议3.8+）
- 检查依赖包是否安装完整
- 检查端口5000是否被占用

### 模型训练失败
- 检查CSV文件格式是否正确
- 检查数据是否完整
- 查看Python服务的日志输出

### 预测结果不准确
- 检查训练数据的质量和数量
- 尝试调整模型参数
- 增加训练数据量

## 扩展功能

你可以根据需要扩展以下功能：
1. 添加更多的预测模型
2. 支持实时数据流预测
3. 添加模型性能监控
4. 支持多站点同时预测
5. 添加预测结果可视化

## 技术支持

如有问题，请查看：
1. Python服务的日志输出
2. Node.js后端的日志输出
3. 浏览器控制台的错误信息
