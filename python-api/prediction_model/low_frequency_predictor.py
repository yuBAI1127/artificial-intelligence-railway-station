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
    def __init__(self, hidden_layer_sizes=(16, 8), max_iter=2000, random_state=42):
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
            learning_rate_init=0.0005,
            alpha=0.05,  # 进一步增加正则化强度
            activation='relu',
            early_stopping=True,
            validation_fraction=0.25,
            n_iter_no_change=30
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
        try:
            # 基础特征
            X = pd.DataFrame()
            
            # 添加时间步特征
            X['time_step'] = np.arange(len(data))
            
            # 添加选中的特征
            if selected_features:
                logger.info(f"添加选中的特征: {selected_features}")
                # 优化：只选择存在的特征，避免KeyError
                valid_features = [feat for feat in selected_features if feat in data.columns]
                for feat in valid_features:
                    X[feat] = data[feat]
                # 记录不存在的特征
                missing_features = [feat for feat in selected_features if feat not in data.columns]
                for feat in missing_features:
                    logger.warning(f"特征 {feat} 不在数据中")
            
            # 添加时间特征
            time_col = 'record_time' if 'record_time' in data.columns else 'date'
            if time_col in data.columns:
                logger.info(f"添加时间特征，使用列: {time_col}")
                try:
                    time_series = pd.to_datetime(data[time_col])
                    X['day_of_week'] = time_series.dt.dayofweek
                    X['month'] = time_series.dt.month
                    X['quarter'] = time_series.dt.quarter
                    X['is_weekend'] = (time_series.dt.dayofweek >= 5).astype(int)
                    
                    # 优化时间窗口特征
                    window_sizes = [12, 24, 36]
                    for window in window_sizes:
                        if len(data) > window:
                            # 优化：使用向量化操作，提高效率
                            X[f'rolling_mean_{window}'] = data['passenger_flow'].rolling(window=window).mean().values
                            X[f'rolling_std_{window}'] = data['passenger_flow'].rolling(window=window).std().values
                            X[f'rolling_max_{window}'] = data['passenger_flow'].rolling(window=window).max().values
                            X[f'rolling_min_{window}'] = data['passenger_flow'].rolling(window=window).min().values
                            logger.info(f"添加时间窗口特征: rolling_mean_{window}, rolling_std_{window}, rolling_max_{window}, rolling_min_{window}")
                except Exception as e:
                    logger.warning(f"处理时间特征时出错: {str(e)}")
            
            # 添加新的预测因素特征
            # 添加天气相关特征
            if 'weather_encoded' in data.columns:
                X['weather_encoded'] = data['weather_encoded']
                logger.info("添加天气编码特征")
            
            # 添加安检通道数特征
            if 'security_check_channels' in data.columns:
                X['security_check_channels'] = data['security_check_channels']
                logger.info("添加安检通道数特征")
            
            # 添加大型活动二元特征
            if 'has_larger_event_binary' in data.columns:
                X['has_larger_event_binary'] = data['has_larger_event_binary']
                logger.info("添加大型活动二元特征")
            
            # 添加节假日二元特征
            if 'is_holiday_binary' in data.columns:
                X['is_holiday_binary'] = data['is_holiday_binary']
                logger.info("添加节假日二元特征")
            
            # 添加列车晚点特征
            if 'train_delay' in data.columns:
                X['train_delay'] = data['train_delay']
                logger.info("添加列车晚点特征")
            
            # 添加温度相关特征
            if 'temperature' in data.columns:
                X['temperature'] = data['temperature']
                if 'temperature_squared' in data.columns:
                    X['temperature_squared'] = data['temperature_squared']
                if 'is_comfortable_temp' in data.columns:
                    X['is_comfortable_temp'] = data['is_comfortable_temp']
                logger.info("添加温度相关特征")
            
            # 添加交互特征
            if 'hour' in X.columns and 'is_holiday_binary' in X.columns:
                X['hour_holiday_interaction'] = X['hour'] * X['is_holiday_binary']
                logger.info("添加小时-节假日交互特征")
            
            if 'hour' in X.columns and 'has_larger_event_binary' in X.columns:
                X['hour_event_interaction'] = X['hour'] * X['has_larger_event_binary']
                logger.info("添加小时-大型活动交互特征")
            
            return X
        except Exception as e:
            logger.error(f"构建特征失败: {str(e)}")
            # 失败时返回空DataFrame，确保系统继续运行
            return pd.DataFrame(index=data.index)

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
            # 只对数值列计算均值
            numeric_cols = X.select_dtypes(include=[np.number]).columns
            if len(numeric_cols) > 0:
                # 使用数值列的均值填充缺失值
                X[numeric_cols] = X[numeric_cols].fillna(X[numeric_cols].mean())
                logger.info("已使用均值填充数值列的缺失值")
            # 对于非数值列，使用众数填充
            non_numeric_cols = X.select_dtypes(exclude=[np.number]).columns
            if len(non_numeric_cols) > 0:
                for col in non_numeric_cols:
                    if X[col].isnull().any():
                        mode_value = X[col].mode().iloc[0] if not X[col].mode().empty else ''
                        X[col] = X[col].fillna(mode_value)
                logger.info("已使用众数填充非数值列的缺失值")
        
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
        try:
            # 优化：检查训练数据是否为空
            if X_train.shape[0] == 0:
                logger.error("训练数据为空，无法训练")
                raise ValueError("训练数据为空，无法训练")
            
            # 只选择数值类型的列
            numeric_cols = X_train.select_dtypes(include=[np.number]).columns
            if len(numeric_cols) == 0:
                logger.error("没有数值类型的特征列可供训练")
                raise ValueError("没有数值类型的特征列可供训练")
            
            logger.info(f"使用数值特征列: {numeric_cols.tolist()}")
            X_train_numeric = X_train[numeric_cols]
            
            # 标准化
            X_train_scaled = self.scaler_X.fit_transform(X_train_numeric)
            y_train_scaled = self.scaler_y.fit_transform(y_train.reshape(-1, 1)).ravel()
            
            logger.info("训练MLP模型")
            self.model.fit(X_train_scaled, y_train_scaled)
            
            # 检查训练状态
            if self.model.n_iter_ >= self.model.max_iter:
                logger.warning("MLP模型可能未收敛，考虑增加最大迭代次数")
            else:
                logger.info(f"MLP模型在 {self.model.n_iter_} 次迭代后收敛")
        except Exception as e:
            logger.error(f"训练MLP模型失败: {str(e)}")
            raise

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
            # 优化：检查测试数据是否存在
            if self.X_test is None or self.X_test.shape[0] == 0:
                logger.error("无测试数据可供预测")
                return np.array([])
            
            # 只选择数值类型的列
            numeric_cols = self.X_test.select_dtypes(include=[np.number]).columns
            if len(numeric_cols) == 0:
                logger.error("没有数值类型的特征列可供预测")
                return np.array([])
            
            logger.info(f"使用数值特征列进行预测: {numeric_cols.tolist()}")
            X_test_numeric = self.X_test[numeric_cols]
            
            # 标准化
            X_test_scaled = self.scaler_X.transform(X_test_numeric)
            
            # 预测
            y_pred_scaled = self.model.predict(X_test_scaled)
            y_pred = self.scaler_y.inverse_transform(y_pred_scaled.reshape(-1, 1)).ravel()
            
            logger.info("低频趋势预测完成")
            return y_pred
        except Exception as e:
            logger.error(f"预测低频趋势失败: {str(e)}")
            # 失败时返回空数组，确保系统继续运行
            return np.array([])

    def evaluate(self):
        """
        评估模型性能

        Returns:
            tuple: R²分数和预测结果
        """
        try:
            y_pred = self.predict()
            
            # 优化：检查预测结果是否为空
            if len(y_pred) == 0:
                logger.error("预测结果为空，无法评估")
                return 0.0, np.array([])
            
            # 优化：检查真实值是否存在
            if self.y_test is None or len(self.y_test) == 0:
                logger.error("真实值为空，无法评估")
                return 0.0, y_pred
            
            # 优化：确保预测结果和真实值长度匹配
            if len(y_pred) != len(self.y_test):
                logger.error("预测结果与真实值长度不匹配")
                return 0.0, y_pred
            
            # 计算评估指标
            r2 = r2_score(self.y_test, y_pred)
            mae = mean_absolute_error(self.y_test, y_pred)
            rmse = np.sqrt(mean_squared_error(self.y_test, y_pred))
            
            logger.info(f"低频段预测评估结果 - R²: {r2:.4f}, MAE: {mae:.4f}, RMSE: {rmse:.4f}")
            
            return r2, y_pred
        except Exception as e:
            logger.error(f"评估低频段预测模型失败: {str(e)}")
            # 失败时返回默认值，确保系统继续运行
            return 0.0, np.array([])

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