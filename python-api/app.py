from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import logging
import sys
import os

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from data_loader import DataLoader
from data_preprocessor import DataPreprocessor
from feature_selector import FeatureSelector
from time_series_splitter import TimeSeriesSplitter
from high_frequency_predictor import HighFrequencyPredictor
from low_frequency_predictor import LowFrequencyPredictor
from time_space_predictor import TimeSpacePredictor

app = Flask(__name__)
CORS(app)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class PredictionModel:
    def __init__(self):
        self.processed_data = None
        self.selected_features = None
        self.high_predictor = None
        self.low_predictor = None
        self.space_predictor = None
        self.is_trained = False

    def train(self, csv_path):
        try:
            logger.info("开始训练预测模型...")
            
            data_loader = DataLoader(csv_path)
            raw_data = data_loader.load_data()
            
            preprocessor = DataPreprocessor(contamination=0.1, alpha=0.5)
            self.processed_data = preprocessor.fit_transform(raw_data)
            
            del raw_data
            import gc
            gc.collect()
            
            if 'station_name' in self.processed_data.columns:
                station_counts = self.processed_data['station_name'].value_counts()
                TARGET_STATION = station_counts.index[0]
                logger.info(f"自动选择目标车站: {TARGET_STATION}")
                self.processed_data = self.processed_data[self.processed_data['station_name'] == TARGET_STATION].reset_index(drop=True)
            
            selector = FeatureSelector(n_features=10)
            self.selected_features = selector.fit(self.processed_data)
            logger.info(f"选中的特征: {self.selected_features}")
            
            splitter = TimeSeriesSplitter()
            components = splitter.split_time_series(self.processed_data)
            logger.info(f"时间序列拆分完成，分量数: {len(components)}")
            
            self.high_predictor = HighFrequencyPredictor()
            self.high_predictor.fit(self.processed_data, self.selected_features)
            
            self.low_predictor = LowFrequencyPredictor()
            self.low_predictor.fit(self.processed_data, self.selected_features)
            
            self.space_predictor = TimeSpacePredictor()
            self.space_predictor.fit(self.processed_data, self.selected_features)
            
            self.is_trained = True
            logger.info("模型训练完成")
            return True
        except Exception as e:
            logger.error(f"模型训练失败: {str(e)}")
            return False

    def predict(self, hours=24):
        if not self.is_trained:
            raise ValueError("模型未训练")
        
        try:
            high_pred = self.high_predictor.predict()
            low_pred = self.low_predictor.predict()
            space_pred = self.space_predictor.predict()
            
            return {
                'high_frequency': high_pred.tolist(),
                'low_frequency': low_pred.tolist(),
                'space_time': space_pred.tolist(),
                'features': self.selected_features
            }
        except Exception as e:
            logger.error(f"预测失败: {str(e)}")
            raise

model = PredictionModel()

@app.route('/api/train', methods=['POST'])
def train_model():
    try:
        data = request.json
        csv_path = data.get('csv_path', '火车站客流量数据.csv')
        
        success = model.train(csv_path)
        
        if success:
            return jsonify({
                'success': True,
                'message': '模型训练成功',
                'features': model.selected_features
            })
        else:
            return jsonify({
                'success': False,
                'message': '模型训练失败'
            }), 500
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
        hours = data.get('hours', 24)
        
        predictions = model.predict(hours)
        
        return jsonify({
            'success': True,
            'predictions': predictions
        })
    except Exception as e:
        logger.error(f"预测API错误: {str(e)}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500

@app.route('/api/status', methods=['GET'])
def status():
    return jsonify({
        'success': True,
        'is_trained': model.is_trained,
        'features': model.selected_features
    })

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy',
        'service': 'Passenger Flow Prediction API'
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
