# low_frequency_predictor.py - 低频段预测模块 (MLP)

import numpy as np
import pandas as pd
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error
import logging

# 配置日志
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class LowFrequencyPredictor:
    """
    低频段预测（MLP）
    功能：预测长期的一个趋势
    """
    def __init__(self, hidden_layer_sizes=(128, 64, 32), max_iter=500, random_state=42):
        """
        初始化低频段预测器

        Args:
            hidden_layer_sizes (tuple): 隐藏层大小
            max_iter (int): 最大迭代次数
            random_state (int): 随机种子
        """
        self.model = MLPRegressor(
            hidden_layer_sizes=hidden_layer_sizes, 
            max_iter=max_iter, 
            random_state=random_state,
            learning_rate='adaptive',
            learning_rate_init=0.001,
            alpha=0.001,
            activation='relu',
            early_stopping=True,
            validation_fraction=0.1,
            n_iter_no_change=10
        )
        self.scaler_X = StandardScaler()
        self.scaler_y = StandardScaler()
        self.test_time = None
        self.y_test = None
        self.X_test = None
        self.X_train = None
        self.y_train = None
        self.feature_columns = []

    def fit(self, data, selected_features):
        """
        训练低频段预测模型

        Args:
            data (DataFrame): 数据
            selected_features (list): 选中的特征列表
        """
        try:
            logger.info("开始训练低频段预测模型（MLP）")
            
            # 构建低频趋势特征
            X = self._build_features(data, selected_features)
            
            # 处理NaN值
            X = self._handle_missing_values(X)
            
            # 保存特征列
            self.feature_columns = X.columns.tolist()
            
            # 准备目标变量
            y = data['passenger_flow'].values
            
            # 时序划分
            X_train, X_test, y_train, y_test, test_time = self._split_data(data, X, y)
            
            # 保存测试数据
            self.X_test = X_test
            self.y_test = y_test
            self.test_time = test_time
            self.X_train = X_train
            self.y_train = y_train
            
            # 训练模型（MLP核心实现）
            self._train_model(X_train, y_train)
            
            logger.info("低频段预测模型训练完成")
        except Exception as e:
            logger.error(f"训练低频段预测模型失败: {str(e)}")
            raise

    def _build_features(self, data, selected_features):
        """
        构建低频趋势特征

        Args:
            data (DataFrame): 数据
            selected_features (list): 选中的特征列表

        Returns:
            DataFrame: 特征数据
        """
        # 基础特征
        X = pd.DataFrame()
        
        # 添加时间步特征
        X['time_step'] = np.arange(len(data))
        
        # 添加选中的特征
        if selected_features:
            logger.info(f"添加选中的特征: {selected_features}")
            for feat in selected_features:
                if feat in data.columns:
                    X[feat] = data[feat]
                else:
                    logger.warning(f"特征 {feat} 不在数据中")
        
        # 添加时间特征
        time_col = 'record_time' if 'record_time' in data.columns else 'date'
        if time_col in data.columns:
            logger.info(f"添加时间特征，使用列: {time_col}")
            time_series = pd.to_datetime(data[time_col])
            X['day_of_week'] = time_series.dt.dayofweek
            X['month'] = time_series.dt.month
            X['quarter'] = time_series.dt.quarter
            
            # 添加时间窗口统计特征，捕捉长期趋势
            window_sizes = [24, 48, 72]
            for window in window_sizes:
                if len(data) > window:
                    X[f'rolling_mean_{window}'] = data['passenger_flow'].rolling(window=window).mean().values
                    X[f'rolling_std_{window}'] = data['passenger_flow'].rolling(window=window).std().values
                    logger.info(f"添加时间窗口特征: rolling_mean_{window}, rolling_std_{window}")
        
        # 添加新的预测因素特征
        # 添加天气相关特征
        if 'weather_encoded' in data.columns:
            X['weather_encoded'] = data['weather_encoded']
            logger.info("添加天气编码特征")
        
        # 添加时段特征
        if 'time_period_encoded' in data.columns:
            X['time_period_encoded'] = data['time_period_encoded']
            logger.info("添加时段编码特征")
        
        # 添加安检通道数特征
        if 'security_check_channels' in data.columns:
            X['security_check_channels'] = data['security_check_channels']
            logger.info("添加安检通道数特征")
        
        # 添加节假日特征
        if 'is_holiday_encoded' in data.columns:
            X['is_holiday_encoded'] = data['is_holiday_encoded']
            logger.info("添加节假日编码特征")
        
        # 添加大型活动特征
        if 'has_larger_event' in data.columns:
            X['has_larger_event'] = data['has_larger_event']
            logger.info("添加大型活动特征")
        
        # 添加列车晚点特征
        if 'train_delay' in data.columns:
            X['train_delay'] = data['train_delay']
            logger.info("添加列车晚点特征")
        
        return X

    def _handle_missing_values(self, X):
        """
        处理缺失值

        Args:
            X (DataFrame): 特征数据

        Returns:
            DataFrame: 处理后的特征数据
        """
        # 检查缺失值
        missing_info = X.isnull().sum()
        has_missing = missing_info.any()
        
        if has_missing:
            logger.warning(f"特征中存在缺失值: {missing_info[missing_info > 0].to_dict()}")
            # 使用均值填充
            X = X.fillna(X.mean())
            logger.info("已使用均值填充缺失值")
        
        return X

    def _split_data(self, data, X, y):
        """
        划分训练测试数据

        Args:
            data (DataFrame): 原始数据
            X (DataFrame): 特征数据
            y (ndarray): 目标变量

        Returns:
            tuple: 训练测试数据
        """
        # 时序划分
        train_size = int(len(data) * 0.75)
        X_train = X[:train_size]
        y_train = y[:train_size]
        X_test = X[train_size:]
        y_test = y[train_size:]
        
        # 获取测试时间
        time_col = 'record_time' if 'record_time' in data.columns else 'date'
        if time_col in data.columns:
            test_time = data.iloc[train_size:][time_col].values
        else:
            test_time = np.arange(train_size, len(data))
        
        logger.info(f"数据划分完成，训练集: {len(X_train)}, 测试集: {len(X_test)}")
        return X_train, X_test, y_train, y_test, test_time

    def _train_model(self, X_train, y_train):
        """
        训练MLP模型

        Args:
            X_train (DataFrame): 训练特征
            y_train (ndarray): 训练目标
        """
        # 标准化
        X_train_scaled = self.scaler_X.fit_transform(X_train)
        y_train_scaled = self.scaler_y.fit_transform(y_train.reshape(-1, 1)).ravel()
        
        logger.info("训练MLP模型")
        self.model.fit(X_train_scaled, y_train_scaled)
        
        # 检查训练状态
        if self.model.n_iter_ >= self.model.max_iter:
            logger.warning("MLP模型可能未收敛，考虑增加最大迭代次数")
        else:
            logger.info(f"MLP模型在 {self.model.n_iter_} 次迭代后收敛")

    def predict(self):
        """
        预测低频趋势

        Returns:
            ndarray: 预测结果
        """
        if self.model is None:
            logger.error("模型未训练")
            raise ValueError("模型未训练")
        
        try:
            # 标准化
            X_test_scaled = self.scaler_X.transform(self.X_test)
            
            # 预测
            y_pred_scaled = self.model.predict(X_test_scaled)
            y_pred = self.scaler_y.inverse_transform(y_pred_scaled.reshape(-1, 1)).ravel()
            
            logger.info("低频趋势预测完成")
            return y_pred
        except Exception as e:
            logger.error(f"预测低频趋势失败: {str(e)}")
            raise

    def evaluate(self):
        """
        评估模型性能

        Returns:
            tuple: R²分数和预测结果
        """
        try:
            y_pred = self.predict()
            
            # 计算评估指标
            r2 = r2_score(self.y_test, y_pred)
            mae = mean_absolute_error(self.y_test, y_pred)
            rmse = np.sqrt(mean_squared_error(self.y_test, y_pred))
            
            logger.info(f"低频段预测评估结果 - R²: {r2:.4f}, MAE: {mae:.4f}, RMSE: {rmse:.4f}")
            
            return r2, y_pred
        except Exception as e:
            logger.error(f"评估低频段预测模型失败: {str(e)}")
            raise

    def fit_predict(self, data, selected_features=None):
        """
        拟合并预测低频趋势

        Args:
            data (DataFrame): 数据
            selected_features (list): 选中的特征列表

        Returns:
            tuple: 预测结果, 真实值, R²分数
        """
        # 训练模型
        self.fit(data, selected_features or [])
        
        # 预测
        y_pred = self.predict()
        
        # 评估
        r2 = r2_score(self.y_test, y_pred)
        
        return y_pred, self.y_test, r2

    def get_feature_importance(self):
        """
        获取特征重要性（近似）

        Returns:
            dict: 特征重要性
        """
        if self.model is None:
            logger.warning("模型未训练")
            return {}
        
        # MLP没有直接的特征重要性，使用权重范数近似
        importances = []
        if hasattr(self.model, 'coefs_') and self.model.coefs_:
            # 取第一层权重的绝对值和作为重要性
            first_layer_weights = self.model.coefs_[0]
            importances = np.sum(np.abs(first_layer_weights), axis=1)
        
        # 归一化
        if importances.size > 0:
            importances = importances / np.sum(importances)
            feature_importance = dict(zip(self.feature_columns, importances))
            
            # 按重要性排序
            sorted_importance = sorted(feature_importance.items(), key=lambda x: x[1], reverse=True)
            logger.info("低频段预测特征重要性:")
            for feat, imp in sorted_importance[:10]:
                logger.info(f"  - {feat}: {imp:.4f}")
            
            return dict(sorted_importance)
        else:
            logger.warning("无法计算MLP特征重要性")
            return {}