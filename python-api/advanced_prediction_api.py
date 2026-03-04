# advanced_prediction_api.py - 集成更新的预测模型系统

from flask import Flask, request, jsonify
from flask_cors import CORS
import sys
import os
import logging
import pandas as pd
import numpy as np

# 添加prediction_model目录到Python路径
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'prediction_model'))

# 导入新的预测模型组件
try:
    from data_loader import DataLoader
    from data_preprocessor import DataPreprocessor
    from feature_selector import FeatureSelector
    from time_series_splitter import TimeSeriesSplitter
    from high_frequency_predictor import HighFrequencyPredictor
    from low_frequency_predictor import LowFrequencyPredictor
    from time_space_predictor import TimeSpacePredictor
    MODEL_AVAILABLE = True
except ImportError as e:
    print(f"警告：无法导入预测模型模块: {e}")
    MODEL_AVAILABLE = False

app = Flask(__name__)
CORS(app)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class AdvancedPredictionSystem:
    def __init__(self):
        self.data_loader = None
        self.preprocessor = None
        self.selector = None
        self.splitter = None
        self.high_predictor = None
        self.low_predictor = None
        self.space_predictor = None
        self.processed_data = None
        self.selected_features = None
        self.is_initialized = False
        
        # 尝试初始化系统
        self.initialize()
    
    def initialize(self):
        """初始化预测系统"""
        try:
            if not MODEL_AVAILABLE:
                logger.warning("预测模型模块不可用")
                return False
            
            logger.info("初始化高级预测系统...")
            
            # 1. 数据加载
            csv_path = os.path.join(os.path.dirname(__file__), 'prediction_model', '火车站数据4.csv')
            if not os.path.exists(csv_path):
                logger.warning(f"数据文件不存在: {csv_path}")
                return False
            
            self.data_loader = DataLoader(csv_path)
            raw_data = self.data_loader.load_data()
            logger.info(f"数据加载成功: {raw_data.shape}")
            
            # 2. 数据预处理
            self.preprocessor = DataPreprocessor(contamination=0.1, alpha=0.7)
            self.processed_data = self.preprocessor.fit_transform(raw_data)
            logger.info(f"数据预处理完成: {self.processed_data.shape}")
            
            # 3. 特征选择
            self.selector = FeatureSelector(n_features=15)
            self.selected_features = self.selector.fit(self.processed_data)
            logger.info(f"特征选择完成: {len(self.selected_features)}个特征")
            
            # 4. 时间序列拆分
            self.splitter = TimeSeriesSplitter()
            self.components = self.splitter.split_time_series(self.processed_data)
            logger.info(f"时间序列拆分完成: {len(self.components)}个分量")
            
            # 5. 初始化预测器
            self.high_predictor = HighFrequencyPredictor()
            self.low_predictor = LowFrequencyPredictor()
            self.space_predictor = TimeSpacePredictor()
            
            # 6. 训练预测器
            logger.info("训练高频预测器...")
            self.high_predictor.fit(self.processed_data, self.selected_features)
            
            logger.info("训练低频预测器...")
            self.low_predictor.fit(self.processed_data, self.selected_features)
            
            logger.info("训练时空预测器...")
            self.space_predictor.fit(self.processed_data, self.selected_features)
            
            self.is_initialized = True
            logger.info("高级预测系统初始化完成")
            return True
            
        except Exception as e:
            logger.error(f"初始化预测系统失败: {str(e)}")
            return False
    
    def get_prediction_results(self):
        """获取预测结果"""
        if not self.is_initialized:
            return None
        
        try:
            # 获取各预测器的结果
            r2_high, pred_high = self.high_predictor.evaluate()
            r2_low, pred_low = self.low_predictor.evaluate()
            r2_space, pred_space = self.space_predictor.evaluate()
            
            return {
                'high_frequency': {
                    'r2_score': float(r2_high),
                    'predictions': pred_high.tolist() if hasattr(pred_high, 'tolist') else list(pred_high),
                    'model_name': 'GBInformer'
                },
                'low_frequency': {
                    'r2_score': float(r2_low),
                    'predictions': pred_low.tolist() if hasattr(pred_low, 'tolist') else list(pred_low),
                    'model_name': 'MLP'
                },
                'space_time': {
                    'r2_score': float(r2_space),
                    'predictions': pred_space.tolist() if hasattr(pred_space, 'tolist') else list(pred_space),
                    'model_name': 'MPGNN'
                },
                'features': self.selected_features,
                'data_shape': self.processed_data.shape if self.processed_data is not None else None
            }
        except Exception as e:
            logger.error(f"获取预测结果失败: {str(e)}")
            return None

prediction_system = AdvancedPredictionSystem()

@app.route('/api/advanced-prediction/status', methods=['GET'])
def get_prediction_status():
    """获取预测系统状态"""
    return jsonify({
        'success': True,
        'initialized': prediction_system.is_initialized,
        'model_available': MODEL_AVAILABLE,
        'features': prediction_system.selected_features if prediction_system.is_initialized else None,
        'data_shape': prediction_system.processed_data.shape if prediction_system.processed_data is not None else None
    })

@app.route('/api/advanced-prediction/results', methods=['GET'])
def get_prediction_results():
    """获取预测结果"""
    if not prediction_system.is_initialized:
        return jsonify({
            'success': False,
            'message': '预测系统未初始化'
        }), 400
    
    results = prediction_system.get_prediction_results()
    if results is None:
        return jsonify({
            'success': False,
            'message': '获取预测结果失败'
        }), 500
    
    return jsonify({
        'success': True,
        'results': results
    })

@app.route('/api/advanced-prediction/reinitialize', methods=['POST'])
def reinitialize_system():
    """重新初始化预测系统"""
    try:
        success = prediction_system.initialize()
        if success:
            return jsonify({
                'success': True,
                'message': '预测系统重新初始化成功'
            })
        else:
            return jsonify({
                'success': False,
                'message': '预测系统初始化失败'
            }), 500
    except Exception as e:
        logger.error(f"重新初始化失败: {str(e)}")
        return jsonify({
            'success': False,
            'message': f'重新初始化失败: {str(e)}'
        }), 500

@app.route('/api/advanced-prediction/features', methods=['GET'])
def get_features():
    """获取使用的特征"""
    if not prediction_system.is_initialized:
        return jsonify({
            'success': False,
            'message': '预测系统未初始化'
        }), 400
    
    return jsonify({
        'success': True,
        'features': prediction_system.selected_features,
        'feature_count': len(prediction_system.selected_features) if prediction_system.selected_features else 0
    })

@app.route('/api/advanced-prediction/models', methods=['GET'])
def get_models():
    """获取可用的预测模型"""
    return jsonify({
        'success': True,
        'models': {
            'high_frequency': {
                'name': 'GBInformer',
                'description': '高频段预测模型',
                'type': '时间序列预测'
            },
            'low_frequency': {
                'name': 'MLP',
                'description': '低频趋势预测模型',
                'type': '神经网络'
            },
            'space_time': {
                'name': 'MPGNN',
                'description': '时空联合预测模型',
                'type': '图神经网络'
            }
        }
    })

@app.route('/api/advanced-prediction/predict', methods=['POST'])
def predict_with_params():
    """使用自定义参数进行预测"""
    if not prediction_system.is_initialized:
        return jsonify({
            'success': False,
            'message': '预测系统未初始化'
        }), 400
    
    try:
        params = request.json
        hours = params.get('hours', 24)
        weather = params.get('weather', '晴天')
        temperature = params.get('temperature', 25)
        is_holiday = params.get('isHoliday', 0)
        time_period = params.get('timePeriod', '平峰')
        security_check_channels = params.get('securityCheckChannels', 5)
        has_larger_event = params.get('hasLargerEvent', 0)
        is_delayed = params.get('isDelayed', 0)
        train_type = params.get('trainType', '高铁')
        start_station = params.get('startStation', '')
        end_station = params.get('endStation', '')
        
        logger.info(f"收到预测请求: hours={hours}, weather={weather}, temperature={temperature}")
        
        # 使用各预测器进行预测
        pred_high = prediction_system.high_predictor.predict()
        pred_low = prediction_system.low_predictor.predict()
        pred_space = prediction_system.space_predictor.predict()
        
        # 获取R²评分
        r2_high, _ = prediction_system.high_predictor.evaluate()
        r2_low, _ = prediction_system.low_predictor.evaluate()
        r2_space, _ = prediction_system.space_predictor.evaluate()
        
        # 确保预测结果不为空
        if len(pred_high) == 0 or len(pred_low) == 0 or len(pred_space) == 0:
            # 如果预测结果为空，使用默认的24小时预测
            default_hours = min(hours, 24)
            pred_high = np.zeros(default_hours)
            pred_low = np.zeros(default_hours)
            pred_space = np.zeros(default_hours)
        
        # 生成时间序列
        times = [f"第{i+1}小时" for i in range(len(pred_high))]
        
        # 限制预测小时数
        if hours < len(pred_high):
            pred_high = pred_high[:hours]
            pred_low = pred_low[:hours]
            pred_space = pred_space[:hours]
            times = times[:hours]
        
        # 根据输入参数调整预测结果
        pred_high = _adjust_predictions(pred_high, weather, temperature, is_holiday, time_period, 
                                        security_check_channels, has_larger_event, is_delayed)
        pred_low = _adjust_predictions(pred_low, weather, temperature, is_holiday, time_period, 
                                      security_check_channels, has_larger_event, is_delayed)
        pred_space = _adjust_predictions(pred_space, weather, temperature, is_holiday, time_period, 
                                         security_check_channels, has_larger_event, is_delayed)
        
        return jsonify({
            'success': True,
            'results': {
                'high_frequency': {
                    'r2_score': float(r2_high),
                    'predictions': pred_high.tolist() if hasattr(pred_high, 'tolist') else list(pred_high),
                    'model_name': 'GBInformer'
                },
                'low_frequency': {
                    'r2_score': float(r2_low),
                    'predictions': pred_low.tolist() if hasattr(pred_low, 'tolist') else list(pred_low),
                    'model_name': 'MLP'
                },
                'space_time': {
                    'r2_score': float(r2_space),
                    'predictions': pred_space.tolist() if hasattr(pred_space, 'tolist') else list(pred_space),
                    'model_name': 'MPGNN'
                },
                'times': times
            },
            'params': {
                'hours': hours,
                'weather': weather,
                'temperature': temperature,
                'isHoliday': is_holiday,
                'timePeriod': time_period,
                'securityCheckChannels': security_check_channels,
                'hasLargerEvent': has_larger_event,
                'isDelayed': is_delayed,
                'trainType': train_type,
                'startStation': start_station,
                'endStation': end_station
            }
        })
    except Exception as e:
        logger.error(f"预测失败: {str(e)}")
        return jsonify({
            'success': False,
            'message': f'预测失败: {str(e)}'
        }), 500

def _adjust_predictions(predictions, weather, temperature, is_holiday, time_period, 
                      security_check_channels, has_larger_event, is_delayed):
    """
    根据输入参数调整预测结果
    
    Args:
        predictions (ndarray): 原始预测结果
        weather (str): 天气类型
        temperature (float): 温度
        is_holiday (int): 是否节假日
        time_period (str): 时段
        security_check_channels (int): 安检通道数
        has_larger_event (int): 是否有大型活动
        is_delayed (int): 是否晚点
    
    Returns:
        ndarray: 调整后的预测结果
    """
    adjusted = predictions.copy()
    
    # 天气影响因子
    weather_factor = {
        '晴天': 1.0,
        '多云': 0.95,
        '阴天': 0.9,
        '小雨': 0.85,
        '中雨': 0.75,
        '大雨': 0.65,
        '雪天': 0.6,
        '雾天': 0.7
    }
    
    # 时段影响因子
    period_factor = {
        '早高峰': 1.3,
        '晚高峰': 1.4,
        '平峰': 1.0,
        '夜间': 0.6
    }
    
    # 计算调整系数
    factor = 1.0
    
    # 天气影响
    factor *= weather_factor.get(weather, 1.0)
    
    # 温度影响（舒适温度20-25度）
    if temperature < 10 or temperature > 35:
        factor *= 0.9
    elif 10 <= temperature <= 20 or 25 <= temperature <= 35:
        factor *= 0.95
    
    # 时段影响
    factor *= period_factor.get(time_period, 1.0)
    
    # 节假日影响
    if is_holiday:
        factor *= 1.2
    
    # 大型活动影响
    if has_larger_event:
        factor *= 1.3
    
    # 晚点影响
    if is_delayed:
        factor *= 1.1
    
    # 安检通道影响（通道越多，效率越高）
    if security_check_channels > 5:
        factor *= 0.9
    elif security_check_channels < 3:
        factor *= 1.1
    
    # 应用调整系数
    adjusted = adjusted * factor
    
    # 确保预测值为正数
    adjusted = np.maximum(adjusted, 0)
    
    return adjusted

if __name__ == '__main__':
    logger.info("启动高级预测API服务...")
    app.run(host='0.0.0.0', port=5001, debug=True)
