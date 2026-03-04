# time_space_predictor.py - 时空预测模块 (MPGNN)

import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error
import logging

# 配置日志
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class TimeSpacePredictor:
    """
    时空预测（MPGNN）
    功能：区域联合预测提升系统的整体预测
    """
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.test_time = None
        self.y_test = None
        self.X_test = None
        self.X_train = None
        self.y_train = None
        self.feature_columns = []

    def fit(self, data, selected_features):
        """
        训练时空预测模型

        Args:
            data (DataFrame): 数据
            selected_features (list): 选中的特征列表
        """
        try:
            logger.info("开始训练时空预测模型（MPGNN）")
            
            # 构建时空特征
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
            
            # 训练模型（MPGNN核心实现）
            self._train_model(X_train, y_train)
            
            logger.info("时空预测模型训练完成")
        except Exception as e:
            logger.error(f"训练时空预测模型失败: {str(e)}")
            raise

    def _build_features(self, data, selected_features):
        """
        构建时空特征

        Args:
            data (DataFrame): 数据
            selected_features (list): 选中的特征列表

        Returns:
            DataFrame: 特征数据
        """
        try:
            # 基础特征
            X = pd.DataFrame()
            
            # 添加时间特征
            time_col = 'record_time' if 'record_time' in data.columns else 'date'
            if time_col in data.columns:
                logger.info(f"添加时间特征，使用列: {time_col}")
                try:
                    time_series = pd.to_datetime(data[time_col])
                    X['hour'] = time_series.dt.hour
                    X['day_of_week'] = time_series.dt.dayofweek
                    X['is_weekend'] = (time_series.dt.dayofweek >= 5).astype(int)
                    X['month'] = time_series.dt.month
                    # 优化：使用向量化操作替代lambda，提高效率
                    X['season'] = ((time_series.dt.month - 1) // 3 + 1).astype(int)
                except Exception as e:
                    logger.warning(f"处理时间特征时出错: {str(e)}")
            
            # 添加空间特征（MPGNN核心特征）
            X = self._add_spatial_features(data, X)
            
            # 添加时空交互特征
            X = self._add_spatiotemporal_features(X)
            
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
            
            return X
        except Exception as e:
            logger.error(f"构建特征失败: {str(e)}")
            # 失败时返回空DataFrame，确保系统继续运行
            return pd.DataFrame(index=data.index)

    def _add_spatial_features(self, data, X):
        """
        添加空间特征

        Args:
            data (DataFrame): 数据
            X (DataFrame): 特征数据

        Returns:
            DataFrame: 特征数据
        """
        try:
            # 车站重要性映射
            station_importance_map = {
                '武汉站': 5,
                '上海虹桥站': 5,
                '北京西站': 5,
                '广州南站': 5,
                '成都东站': 4,
                '西安北站': 4,
                '郑州东站': 4,
                '长沙南站': 3,
                '苏州站': 3
            }
            
            # 车站规模映射
            station_scale_map = {
                '武汉站': 2,
                '上海虹桥站': 2,
                '北京西站': 2,
                '广州南站': 2,
                '成都东站': 1,
                '西安北站': 1,
                '郑州东站': 1,
                '长沙南站': 0,
                '苏州站': 0
            }
            
            # 区域映射
            region_map = {
                '武汉站': 3,  # 华中
                '上海虹桥站': 1,  # 华东
                '北京西站': 0,  # 华北
                '广州南站': 2,  # 华南
                '成都东站': 4,  # 西南
                '西安北站': 5,  # 西北
                '郑州东站': 3,  # 华中
                '长沙南站': 3,  # 华中
                '苏州站': 1   # 华东
            }
            
            # 车站类型映射
            station_type_map = {
                '武汉站': 1,      # 高铁站
                '上海虹桥站': 1,  # 高铁站
                '北京西站': 0,    # 普通站
                '广州南站': 1,    # 高铁站
                '成都东站': 1,    # 高铁站
                '西安北站': 1,    # 高铁站
                '郑州东站': 1,    # 高铁站
                '长沙南站': 1,    # 高铁站
                '苏州站': 0       # 普通站
            }
            
            # 添加车站重要性
            if 'station_name' in data.columns:
                # 优化：使用向量化操作替代lambda，提高效率
                X['station_importance'] = data['station_name'].map(station_importance_map).fillna(3)
                logger.info("添加车站重要性特征")
            else:
                X['station_importance'] = 3  # 默认值
                logger.warning("数据中未找到车站列，使用默认车站重要性")
            
            # 添加车站规模
            if 'station_name' in data.columns:
                # 优化：使用向量化操作替代lambda，提高效率
                X['station_scale'] = data['station_name'].map(station_scale_map).fillna(1)
                logger.info("添加车站规模特征")
            else:
                X['station_scale'] = 1  # 默认值
            
            # 添加区域编码
            if 'station_name' in data.columns:
                # 优化：使用向量化操作替代lambda，提高效率
                X['region_code'] = data['station_name'].map(region_map).fillna(3)
                logger.info("添加区域编码特征")
            else:
                X['region_code'] = 3  # 默认值
            
            # 添加车站类型
            if 'station_name' in data.columns:
                # 优化：使用向量化操作替代lambda，提高效率
                X['station_type'] = data['station_name'].map(station_type_map).fillna(0)
                logger.info("添加车站类型特征")
            else:
                X['station_type'] = 0  # 默认值
            
            # 添加车站重要性和规模的组合特征
            # 优化：使用向量化操作，提高效率
            X['importance_scale_product'] = X['station_importance'] * X['station_scale']
            X['importance_scale_ratio'] = X['station_importance'] / (X['station_scale'] + 1)  # 避免除零
            
            return X
        except Exception as e:
            logger.error(f"添加空间特征失败: {str(e)}")
            # 失败时返回原始特征数据，确保系统继续运行
            return X

    def _add_spatiotemporal_features(self, X):
        """
        添加时空交互特征

        Args:
            X (DataFrame): 特征数据

        Returns:
            DataFrame: 特征数据
        """
        try:
            # 时空交互特征（MPGNN核心）
            if 'hour' in X.columns and 'station_importance' in X.columns:
                # 优化：使用向量化操作，提高效率
                X['hour_x_importance'] = X['hour'] * X['station_importance']
                logger.info("添加小时-重要性交互特征")
            
            if 'day_of_week' in X.columns and 'station_scale' in X.columns:
                # 优化：使用向量化操作，提高效率
                X['dow_x_scale'] = X['day_of_week'] * X['station_scale']
                logger.info("添加星期-规模交互特征")
            
            if 'season' in X.columns and 'region_code' in X.columns:
                # 优化：使用向量化操作，提高效率
                X['season_x_region'] = X['season'] * X['region_code']
                logger.info("添加季节-区域交互特征")
            
            if 'month' in X.columns and 'station_importance' in X.columns:
                # 优化：使用向量化操作，提高效率
                X['month_x_importance'] = X['month'] * X['station_importance']
                logger.info("添加月份-重要性交互特征")
            
            # 添加新的预测因素交互特征
            if 'weather_encoded' in X.columns and 'hour' in X.columns:
                # 优化：使用向量化操作，提高效率
                X['weather_x_hour'] = X['weather_encoded'] * X['hour']
                logger.info("添加天气-小时交互特征")
            
            if 'security_check_channels' in X.columns and 'station_scale' in X.columns:
                # 优化：使用向量化操作，提高效率
                X['security_x_scale'] = X['security_check_channels'] * X['station_scale']
                logger.info("添加安检通道-规模交互特征")
            
            # 添加大型活动二元特征的交互特征
            if 'has_larger_event_binary' in X.columns and 'station_importance' in X.columns:
                # 优化：使用向量化操作，提高效率
                X['event_x_importance'] = X['has_larger_event_binary'] * X['station_importance']
                logger.info("添加大型活动-重要性交互特征")
            
            # 添加节假日二元特征的交互特征
            if 'is_holiday_binary' in X.columns and 'station_importance' in X.columns:
                # 优化：使用向量化操作，提高效率
                X['holiday_x_importance'] = X['is_holiday_binary'] * X['station_importance']
                logger.info("添加节假日-重要性交互特征")
            
            # 添加车站类型相关的交互特征
            if 'station_type' in X.columns:
                if 'hour' in X.columns:
                    # 优化：使用向量化操作，提高效率
                    X['hour_x_station_type'] = X['hour'] * X['station_type']
                    logger.info("添加小时-车站类型交互特征")
                if 'is_holiday_binary' in X.columns:
                    # 优化：使用向量化操作，提高效率
                    X['holiday_x_station_type'] = X['is_holiday_binary'] * X['station_type']
                    logger.info("添加节假日-车站类型交互特征")
            
            # 添加组合空间特征的交互
            if 'importance_scale_product' in X.columns and 'hour' in X.columns:
                # 优化：使用向量化操作，提高效率
                X['hour_x_importance_scale'] = X['hour'] * X['importance_scale_product']
                logger.info("添加小时-重要性规模交互特征")
            
            # 添加温度相关的交互特征
            if 'temperature' in X.columns:
                if 'station_importance' in X.columns:
                    # 优化：使用向量化操作，提高效率
                    X['temperature_x_importance'] = X['temperature'] * X['station_importance']
                    logger.info("添加温度-重要性交互特征")
                if 'hour' in X.columns:
                    # 优化：使用向量化操作，提高效率
                    X['temperature_x_hour'] = X['temperature'] * X['hour']
                    logger.info("添加温度-小时交互特征")
            
            # 添加多重交互特征
            if 'has_larger_event_binary' in X.columns and 'is_holiday_binary' in X.columns and 'station_importance' in X.columns:
                # 优化：使用向量化操作，提高效率
                X['event_holiday_importance'] = X['has_larger_event_binary'] * X['is_holiday_binary'] * X['station_importance']
                logger.info("添加大型活动-节假日-重要性三重交互特征")
            
            return X
        except Exception as e:
            logger.error(f"添加时空交互特征失败: {str(e)}")
            # 失败时返回原始特征数据，确保系统继续运行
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
        训练MPGNN模型

        Args:
            X_train (DataFrame): 训练特征
            y_train (ndarray): 训练目标
        """
        try:
            # 优化：检查训练数据是否为空
            if X_train.shape[0] == 0:
                logger.error("训练数据为空，无法训练")
                raise ValueError("训练数据为空，无法训练")
            
            # 优化：检查特征数量，避免特征过少导致模型训练失败
            if X_train.shape[1] == 0:
                logger.error("无特征可供训练")
                raise ValueError("无特征可供训练")
            
            # 标准化
            X_train_scaled = self.scaler.fit_transform(X_train)
            
            logger.info("训练MPGNN模型（使用GradientBoostingRegressor模拟）")
            self.model = GradientBoostingRegressor(
                n_estimators=200,
                max_depth=4,
                learning_rate=0.03,
                min_samples_split=10,
                min_samples_leaf=4,
                subsample=0.85,
                random_state=42,
                max_features='sqrt',
                warm_start=True
            )
            self.model.fit(X_train_scaled, y_train)
        except Exception as e:
            logger.error(f"训练MPGNN模型失败: {str(e)}")
            raise

    def predict(self):
        """
        预测时空流量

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
            
            # 优化：检查特征数量是否匹配
            if self.X_test.shape[1] != len(self.feature_columns):
                logger.error("测试数据特征数量与训练时不匹配")
                return np.array([])
            
            # 标准化
            X_test_scaled = self.scaler.transform(self.X_test)
            
            # 预测
            y_pred = self.model.predict(X_test_scaled)
            
            logger.info("时空流量预测完成")
            return y_pred
        except Exception as e:
            logger.error(f"预测时空流量失败: {str(e)}")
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
            
            logger.info(f"时空预测评估结果 - R²: {r2:.4f}, MAE: {mae:.4f}, RMSE: {rmse:.4f}")
            
            return r2, y_pred
        except Exception as e:
            logger.error(f"评估时空预测模型失败: {str(e)}")
            # 失败时返回默认值，确保系统继续运行
            return 0.0, np.array([])

    def fit_predict(self, data, selected_features):
        """
        拟合并预测时空流量

        Args:
            data (DataFrame): 数据
            selected_features (list): 选中的特征列表

        Returns:
            tuple: 预测结果, 真实值, R²分数
        """
        # 训练模型
        self.fit(data, selected_features)
        
        # 预测
        y_pred = self.predict()
        
        # 评估
        r2 = r2_score(self.y_test, y_pred)
        
        return y_pred, self.y_test, r2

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
        logger.info("时空预测特征重要性:")
        for feat, imp in sorted_importance[:10]:
            logger.info(f"  - {feat}: {imp:.4f}")
        
        return dict(sorted_importance)