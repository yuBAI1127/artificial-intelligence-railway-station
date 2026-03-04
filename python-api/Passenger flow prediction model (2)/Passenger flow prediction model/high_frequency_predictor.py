# high_frequency_predictor.py - 高频段预测模块 (GBInformer)

import numpy as np
import pandas as pd
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
import logging

# 配置日志
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class HighFrequencyPredictor:
    """
    高频段预测（GBInformer）
    功能：预测一个短期的波动情况
    """
    def __init__(self):
        self.model = None
        self.rf_model = None
        self.test_time = None
        self.y_test = None
        self.X_test = None  # 初始化X_test属性
        self.X_train = None
        self.y_train = None
        self.feature_columns = []

    def fit(self, data, selected_features):
        """
        训练高频段预测模型

        Args:
            data (DataFrame): 数据
            selected_features (list): 选中的特征列表
        """
        try:
            logger.info("开始训练高频段预测模型（GBInformer）")
            
            # 构建更适合高频波动的特征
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
            
            # 训练模型（GBInformer核心实现）
            self._train_models(X_train, y_train)
            
            logger.info("高频段预测模型训练完成")
        except Exception as e:
            logger.error(f"训练高频段预测模型失败: {str(e)}")
            raise

    def _build_features(self, data, selected_features):
        """
        构建高频波动特征

        Args:
            data (DataFrame): 数据
            selected_features (list): 选中的特征列表

        Returns:
            DataFrame: 特征数据
        """
        try:
            # 基础特征
            # 优化：只选择存在的特征，避免KeyError
            valid_features = [feat for feat in selected_features if feat in data.columns]
            if not valid_features:
                X = pd.DataFrame(index=data.index)
            else:
                X = data[valid_features].copy()
            
            # 添加时间特征
            time_col = 'record_time' if 'record_time' in data.columns else 'date'
            if time_col in data.columns:
                logger.info(f"添加时间特征，使用列: {time_col}")
                try:
                    time_series = pd.to_datetime(data[time_col])
                    X['hour'] = time_series.dt.hour
                    X['is_peak_hour'] = time_series.dt.hour.isin([7, 8, 9, 17, 18, 19])
                    X['day_of_week'] = time_series.dt.dayofweek
                    X['month'] = time_series.dt.month
                    X['day_of_month'] = time_series.dt.day
                    
                    # 减少滞后特征数量，避免过拟合
                    lag_values = [1, 2, 3, 6]
                    for lag in lag_values:
                        if len(data) > lag:
                            # 优化：使用向量化操作，提高效率
                            X[f'lag_{lag}'] = data['passenger_flow'].shift(lag).values
                            logger.info(f"添加滞后特征: lag_{lag}")
                except Exception as e:
                    logger.warning(f"处理时间特征时出错: {str(e)}")
            else:
                logger.warning("数据中未找到时间列，无法添加时间相关特征")
            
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
            
            # 添加衍生特征
            if 'hour' in X.columns:
                # 优化：使用向量化操作，提高效率
                X['hour_sin'] = np.sin(2 * np.pi * X['hour'] / 24)
                X['hour_cos'] = np.cos(2 * np.pi * X['hour'] / 24)
            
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

    def _train_models(self, X_train, y_train):
        """
        训练GBInformer模型

        Args:
            X_train (DataFrame): 训练特征
            y_train (ndarray): 训练目标
        """
        try:
            # 优化：检查特征数量，避免特征过少导致模型训练失败
            if X_train.shape[1] == 0:
                logger.error("无特征可供训练")
                raise ValueError("无特征可供训练")
            
            # 训练GradientBoostingRegressor模型，优化参数提高预测精度
            logger.info("训练GradientBoostingRegressor模型")
            self.model = GradientBoostingRegressor(
                n_estimators=200,
                max_depth=5,
                learning_rate=0.02,
                min_samples_split=8,
                min_samples_leaf=3,
                subsample=0.85,
                random_state=42,
                max_features='sqrt',
                warm_start=True
            )
            self.model.fit(X_train, y_train)
            
            # 训练RandomForestRegressor模型，优化参数提高预测精度
            logger.info("训练RandomForestRegressor模型")
            self.rf_model = RandomForestRegressor(
                n_estimators=200,
                max_depth=6,
                min_samples_split=6,
                min_samples_leaf=3,
                max_features='sqrt',
                random_state=42,
                n_jobs=-1,  # 优化：使用所有可用核心，提高训练速度
                bootstrap=True,
                oob_score=True
            )
            self.rf_model.fit(X_train, y_train)
        except Exception as e:
            logger.error(f"训练模型失败: {str(e)}")
            raise

    def predict(self):
        """
        预测高频波动

        Returns:
            ndarray: 预测结果
        """
        if self.model is None or self.rf_model is None:
            logger.error("模型未训练")
            raise ValueError("模型未训练")
        
        try:
            # 优化：检查测试数据是否存在
            if self.X_test is None or self.X_test.shape[0] == 0:
                logger.error("无测试数据可供预测")
                raise ValueError("无测试数据可供预测")
            
            # 优化：检查特征数量是否匹配
            if self.X_test.shape[1] != len(self.feature_columns):
                logger.error("测试数据特征数量与训练时不匹配")
                raise ValueError("测试数据特征数量与训练时不匹配")
            
            # 使用GradientBoostingRegressor预测
            gbr_pred = self.model.predict(self.X_test)
            
            # 使用RandomForestRegressor预测
            rf_pred = self.rf_model.predict(self.X_test)
            
            # 组合两个模型的预测结果（GBInformer集成策略）
            # 优化：使用向量化操作，提高效率
            final_pred = 0.5 * gbr_pred + 0.5 * rf_pred  # 调整权重为均等
            
            logger.info("高频波动预测完成")
            return final_pred
        except Exception as e:
            logger.error(f"预测高频波动失败: {str(e)}")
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
            
            logger.info(f"高频段预测评估结果 - R²: {r2:.4f}, MAE: {mae:.4f}, RMSE: {rmse:.4f}")
            
            return r2, y_pred
        except Exception as e:
            logger.error(f"评估高频段预测模型失败: {str(e)}")
            # 失败时返回默认值，确保系统继续运行
            return 0.0, np.array([])

    def get_feature_importance(self):
        """
        获取特征重要性

        Returns:
            dict: 特征重要性
        """
        if self.model is None:
            logger.warning("模型未训练")
            return {}
        
        importances = self.model.feature_importances_
        feature_importance = dict(zip(self.feature_columns, importances))
        
        # 按重要性排序
        sorted_importance = sorted(feature_importance.items(), key=lambda x: x[1], reverse=True)
        logger.info("高频段预测特征重要性:")
        for feat, imp in sorted_importance[:10]:
            logger.info(f"  - {feat}: {imp:.4f}")
        
        return dict(sorted_importance)
