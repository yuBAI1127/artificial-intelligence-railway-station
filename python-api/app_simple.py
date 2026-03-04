from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import logging
import os
import pickle
from werkzeug.utils import secure_filename
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score, mean_squared_error
import warnings
warnings.filterwarnings('ignore')

app = Flask(__name__)
CORS(app)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

UPLOAD_FOLDER = 'uploads'
MODEL_FOLDER = 'models'
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)
if not os.path.exists(MODEL_FOLDER):
    os.makedirs(MODEL_FOLDER)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MODEL_FOLDER'] = MODEL_FOLDER

MODEL_FILE = os.path.join(MODEL_FOLDER, 'trained_model.pkl')
DEFAULT_CSV_FILE = os.path.join(UPLOAD_FOLDER, '4.csv')

class SimplePredictionModel:
    def __init__(self):
        self.model = None
        self.features = None
        self.is_trained = False
        self.processed_data = None
        self.encoding_maps = {}
        
        # 尝试加载已保存的模型
        self.load_model()
    
    def save_model(self):
        try:
            model_data = {
                'model': self.model,
                'features': self.features,
                'is_trained': self.is_trained,
                'encoding_maps': self.encoding_maps,
                'processed_data': self.processed_data
            }
            with open(MODEL_FILE, 'wb') as f:
                pickle.dump(model_data, f)
            logger.info(f"模型已保存到: {MODEL_FILE}")
        except Exception as e:
            logger.error(f"保存模型失败: {str(e)}")
    
    def load_model(self):
        try:
            if os.path.exists(MODEL_FILE):
                with open(MODEL_FILE, 'rb') as f:
                    model_data = pickle.load(f)
                    self.model = model_data['model']
                    self.features = model_data['features']
                    self.is_trained = model_data['is_trained']
                    self.encoding_maps = model_data.get('encoding_maps', {})
                    self.processed_data = model_data.get('processed_data')
                logger.info(f"模型已从 {MODEL_FILE} 加载")
                logger.info(f"模型状态: {'已训练' if self.is_trained else '未训练'}")
                if self.is_trained:
                    logger.info(f"特征列表: {self.features}")
                    if self.processed_data is not None:
                        logger.info(f"处理数据形状: {self.processed_data.shape}")
            else:
                logger.info("未找到已保存的模型文件")
        except Exception as e:
            logger.error(f"加载模型失败: {str(e)}")

    def train(self, csv_path):
        try:
            logger.info("开始训练简化预测模型...")
            
            data = pd.read_csv(csv_path)
            logger.info(f"加载数据: {data.shape}")
            
            # 数据预处理
            self.processed_data = self.preprocess_data(data)
            logger.info(f"处理后数据: {self.processed_data.shape}")
            
            # 特征工程
            self.features = self.create_features(self.processed_data)
            logger.info(f"特征列表: {self.features}")
            
            # 准备训练数据
            X = self.processed_data[self.features]
            y = self.processed_data['passenger_flow']
            
            # 划分训练集和测试集
            X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
            
            # 训练随机森林模型
            self.model = RandomForestRegressor(n_estimators=100, random_state=42)
            self.model.fit(X_train, y_train)
            
            # 评估模型
            y_pred = self.model.predict(X_test)
            r2 = r2_score(y_test, y_pred)
            mse = mean_squared_error(y_test, y_pred)
            
            self.is_trained = True
            logger.info(f"模型训练完成 - R²: {r2:.4f}, MSE: {mse:.2f}")
            
            # 保存模型
            self.save_model()
            
            return True
        except Exception as e:
            logger.error(f"模型训练失败: {str(e)}")
            return False

    def preprocess_data(self, data):
        # 中文列名映射到英文列名
        column_mapping = {
            '站点名称': 'station_name',
            '所在城市': 'city',
            '列车类型': 'train_type',
            '起点': 'start_station',
            '终点': 'end_station',
            '计划到达时间': 'scheduled_arrival',
            '实际到达时间': 'actual_arrival',
            '延误时长': 'delay_minutes',
            '天气类型': 'weather',
            '温度': 'temperature',
            '是否节假日': 'is_holiday',
            '时段': 'time_period',
            '实时客流量': 'passenger_flow',
            '安检通道个数': 'security_check_channels',
            '是否有大型活动': 'has_larger_event',
            '是否晚点': 'is_delayed',
            '到站——刷身份证的时间': 'arrival_id_card_time'
        }
        
        # 重命名列
        data = data.rename(columns=column_mapping)
        
        # 处理缺失值
        data = data.fillna(method='ffill').fillna(method='bfill')
        
        # 转换布尔值（中文是/否）
        boolean_columns = ['is_holiday', 'has_larger_event', 'is_delayed']
        for col in boolean_columns:
            if col in data.columns:
                data[col] = data[col].map({'是': 1, '否': 0, 'Yes': 1, 'No': 0, True: 1, False: 0})
                data[col] = pd.to_numeric(data[col], errors='coerce').fillna(0)
        
        # 转换数值列
        numeric_columns = ['passenger_flow', 'temperature', 'security_check_channels', 'delay_minutes']
        for col in numeric_columns:
            if col in data.columns:
                data[col] = pd.to_numeric(data[col], errors='coerce')
        
        # 创建时间特征
        if 'scheduled_arrival' in data.columns:
            data['record_time'] = pd.to_datetime(data['scheduled_arrival'])
            data['hour'] = data['record_time'].dt.hour
            data['day_of_week'] = data['record_time'].dt.dayofweek
            data['month'] = data['record_time'].dt.month
            data['is_weekend'] = (data['day_of_week'] >= 5).astype(int)
        
        # 处理分类变量 - 编码为数值
        categorical_cols = ['weather', 'time_period', 'station_name', 'train_type', 'start_station', 'end_station']
        for col in categorical_cols:
            if col in data.columns:
                data[col] = data[col].astype('category')
                data[col + '_encoded'] = data[col].cat.codes
        
        # 创建编码值映射字典
        self.encoding_maps = {}
        for col in categorical_cols:
            encoded_col = col + '_encoded'
            if col in data.columns and encoded_col in data.columns:
                self.encoding_maps[col] = {}
                for idx, val in enumerate(data[col].unique()):
                    encoded_val = data[data[col] == val][encoded_col].iloc[0]
                    if isinstance(encoded_val, (int, float)):
                        self.encoding_maps[col][val] = int(encoded_val)
                    else:
                        self.encoding_maps[col][val] = int(data[encoded_col].iloc[idx])
        
        return data

    def create_features(self, data):
        features = []
        
        # 基础特征
        if 'hour' in data.columns:
            features.extend(['hour', 'day_of_week', 'month', 'is_weekend'])
        
        # 天气相关特征
        if 'temperature' in data.columns:
            features.append('temperature')
        
        # 安检通道数
        if 'security_check_channels' in data.columns:
            features.append('security_check_channels')
        
        # 大型活动
        if 'has_larger_event' in data.columns:
            features.append('has_larger_event')
        
        # 列车延误
        if 'delay_minutes' in data.columns:
            features.append('delay_minutes')
        
        # 节假日
        if 'is_holiday' in data.columns:
            features.append('is_holiday')
        
        # 编码后的分类特征
        encoded_features = []
        for col in ['weather', 'time_period', 'station_name', 'train_type', 'start_station', 'end_station']:
            encoded_col = col + '_encoded'
            if encoded_col in data.columns:
                encoded_features.append(encoded_col)
        
        features.extend(encoded_features)
        
        # 只保留存在的特征
        available_features = [f for f in features if f in data.columns]
        
        return available_features

    def predict(self, hours=24, weather=None, temperature=25, is_holiday=0, time_period=None, 
                security_check_channels=5, has_larger_event=0, is_delayed=0, 
                train_type=None, start_station=None, end_station=None):
        if not self.is_trained:
            raise ValueError("模型未训练")
        
        try:
            # 生成未来时间点
            last_time = pd.to_datetime(self.processed_data['record_time'].iloc[-1])
            future_times = [last_time + pd.Timedelta(hours=i+1) for i in range(hours)]
            
            # 创建预测特征 - 使用训练数据的最后一个值作为默认值
            future_data = pd.DataFrame({
                'record_time': future_times,
                'hour': [t.hour for t in future_times],
                'day_of_week': [t.dayofweek for t in future_times],
                'month': [t.month for t in future_times],
                'is_weekend': [int(t.dayofweek >= 5) for t in future_times],
                'temperature': [temperature] * hours,
                'security_check_channels': [security_check_channels] * hours,
                'has_larger_event': [has_larger_event] * hours,
                'delay_minutes': [is_delayed] * hours,
                'is_holiday': [is_holiday] * hours
            })
            
            # 添加编码后的分类特征 - 使用训练数据中的最后一个值
            for col in ['weather', 'time_period', 'station_name', 'train_type', 'start_station', 'end_station']:
                encoded_col = col + '_encoded'
                if encoded_col in self.processed_data.columns:
                    last_value = int(self.processed_data[encoded_col].iloc[-1])
                    future_data[encoded_col] = [last_value] * hours
            
            # 只使用训练时使用的特征
            X_future = future_data[self.features]
            
            # 进行预测
            predictions = self.model.predict(X_future)
            
            return {
                'predictions': predictions.tolist(),
                'times': [t.strftime('%Y-%m-%d %H:%M:%S') for t in future_times],
                'features': self.features
            }
        except Exception as e:
            logger.error(f"预测失败: {str(e)}")
            raise

model = SimplePredictionModel()

@app.route('/api/train', methods=['POST'])
def train_model():
    try:
        if 'file' not in request.files:
            return jsonify({
                'success': False,
                'message': '没有上传文件'
            }), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({
                'success': False,
                'message': '没有选择文件'
            }), 400
        
        if file and file.filename.endswith('.csv'):
            filename = secure_filename(file.filename)
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)
            logger.info(f"文件上传成功: {filepath}")
            
            success = model.train(filepath)
            
            if success:
                return jsonify({
                    'success': True,
                    'message': '模型训练成功',
                    'features': model.features
                })
            else:
                return jsonify({
                    'success': False,
                    'message': '模型训练失败'
                }), 500
        else:
            return jsonify({
                'success': False,
                'message': '只支持CSV格式文件'
            }), 400
    except Exception as e:
        logger.error(f"训练API错误: {str(e)}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        if not model.is_trained:
            return jsonify({
                'success': False,
                'message': '模型未训练，请先调用 /api/train'
            }), 400
        
        data = request.json
        logger.info(f"接收到的预测参数: {data}")
        
        hours = data.get('hours', 24)
        weather = data.get('weather')
        temperature = data.get('temperature', 25)
        is_holiday = data.get('isHoliday', 0)
        time_period = data.get('timePeriod')
        security_check_channels = data.get('securityCheckChannels', 5)
        has_larger_event = data.get('hasLargerEvent', 0)
        is_delayed = data.get('isDelayed', 0)
        train_type = data.get('trainType')
        start_station = data.get('startStation')
        end_station = data.get('endStation')
        
        logger.info(f"解析后的参数: hours={hours}, weather={weather}, temperature={temperature}, is_holiday={is_holiday}, time_period={time_period}, security_check_channels={security_check_channels}, has_larger_event={has_larger_event}, is_delayed={is_delayed}, train_type={train_type}, start_station={start_station}, end_station={end_station}")
        
        logger.info(f"参数类型: hours类型={type(hours)}, weather类型={type(weather)}, temperature类型={type(temperature)}")
        
        if not isinstance(hours, (int, float)):
            logger.error(f"hours参数类型错误: {type(hours)}, 值: {hours}")
            hours = 24
        
        if not isinstance(temperature, (int, float)):
            logger.error(f"temperature参数类型错误: {type(temperature)}, 值: {temperature}")
            temperature = 25
        
        predictions = model.predict(
            hours=hours,
            weather=weather,
            temperature=temperature,
            is_holiday=is_holiday,
            time_period=time_period,
            security_check_channels=security_check_channels,
            has_larger_event=has_larger_event,
            is_delayed=is_delayed,
            train_type=train_type,
            start_station=start_station,
            end_station=end_station
        )
        
        return jsonify({
            'success': True,
            'predictions': predictions
        })
    except Exception as e:
        logger.error(f"预测API错误: {str(e)}")
        import traceback
        logger.error(f"错误堆栈: {traceback.format_exc()}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500

@app.route('/api/status', methods=['GET'])
def status():
    return jsonify({
        'success': True,
        'is_trained': model.is_trained,
        'features': model.features
    })

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy',
        'service': 'Passenger Flow Prediction API (Simplified)'
    })

if __name__ == '__main__':
    # 检查是否有默认CSV文件，如果有且模型未训练，则自动训练
    if not model.is_trained and os.path.exists(DEFAULT_CSV_FILE):
        logger.info(f"发现默认数据文件: {DEFAULT_CSV_FILE}")
        logger.info("开始自动训练模型...")
        if model.train(DEFAULT_CSV_FILE):
            logger.info("自动训练成功！")
        else:
            logger.warning("自动训练失败，请手动上传数据文件训练")
    elif not model.is_trained:
        logger.info("未找到默认数据文件，请上传CSV文件训练模型")
    else:
        logger.info("模型已加载，可以直接使用")
    
    app.run(host='0.0.0.0', port=5000, debug=True)
