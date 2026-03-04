# data_preprocessor.py - 数据预处理模块 (LOF+HANTS)

import pandas as pd
from sklearn.neighbors import LocalOutlierFactor
import numpy as np
import logging

# 配置日志
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class DataPreprocessor:
    def __init__(self, contamination=0.1, alpha=0.5, n_neighbors=15):
        """
        初始化数据预处理器

        Args:
            contamination (float): 异常值比例
            alpha (float): HANTS平滑参数
            n_neighbors (int): LOF邻居数
        """
        self.contamination = contamination
        self.alpha = alpha
        self.n_neighbors = n_neighbors
        self.lof = LocalOutlierFactor(
            contamination=contamination, 
            n_neighbors=n_neighbors,
            algorithm='auto',
            leaf_size=30
        )

    def fit_transform(self, data):
        """
        执行数据预处理

        Args:
            data (DataFrame): 原始数据

        Returns:
            DataFrame: 预处理后的数据
        """
        try:
            logger.info("开始数据预处理")
            df = data.copy(deep=False)

            # 确保 'date' 列存在
            self._ensure_date_column(df)

            # 1. 使用LOF检测并移除异常值
            logger.info("步骤1: 使用LOF检测异常值")
            outlier_mask = self._detect_outliers(df)
            df = self._handle_outliers(df, outlier_mask)

            # 2. 使用HANTS进行平滑
            logger.info("步骤2: 使用HANTS进行平滑")
            df = self._hants_smoothing(df)

            # 3. 处理分类特征
            logger.info("步骤3: 处理分类特征")
            df = self._handle_categorical_features(df)

            logger.info(f"数据预处理完成，形状: {df.shape}")
            return df
        except Exception as e:
            logger.error(f"数据预处理失败: {str(e)}")
            raise

    def _ensure_date_column(self, df):
        """
        确保数据中存在日期列

        Args:
            df (DataFrame): 数据
        """
        # 假设原始时间列是 'record_time'
        if 'record_time' in df.columns:
            logger.info("将 record_time 转换为 date 列")
            df['date'] = pd.to_datetime(df['record_time'])
        elif 'date' not in df.columns:
            logger.error("数据中既没有 'record_time' 也没有 'date' 列！")
            raise ValueError("数据中既没有 'record_time' 也没有 'date' 列！")
        else:
            logger.info("使用现有 date 列")
            df['date'] = pd.to_datetime(df['date'])

    def _detect_outliers(self, df):
        """
        使用LOF检测异常值

        Args:
            df (DataFrame): 数据

        Returns:
            ndarray: 异常值掩码
        """
        # 准备特征
        X = df[['passenger_flow']].values
        
        # 处理可能的NaN值
        if np.isnan(X).any():
            logger.warning("客流量数据中存在NaN值，将使用均值填充后进行异常值检测")
            X_filled = np.nan_to_num(X, nan=np.nanmean(X))
            outlier_mask = self.lof.fit_predict(X_filled) == -1
        else:
            outlier_mask = self.lof.fit_predict(X) == -1
        
        n_outliers = np.sum(outlier_mask)
        logger.info(f"LOF检测到 {n_outliers} 个异常值，占比: {n_outliers/len(df)*100:.2f}%")
        
        return outlier_mask

    def _handle_outliers(self, df, outlier_mask):
        """
        处理异常值

        Args:
            df (DataFrame): 数据
            outlier_mask (ndarray): 异常值掩码

        Returns:
            DataFrame: 处理后的数据
        """
        # 将异常值设置为NaN
        df.loc[outlier_mask, 'passenger_flow'] = np.nan
        logger.info(f"已标记 {np.sum(outlier_mask)} 个异常值为NaN")
        
        return df

    def _hants_smoothing(self, df):
        """
        使用HANTS进行时间序列平滑

        Args:
            df (DataFrame): 数据

        Returns:
            DataFrame: 平滑后的数据
        """
        # 按时间排序
        df = df.sort_values('date').reset_index(drop=True)
        
        # 使用改进的移动平均作为HANTS的简化实现
        # 实际HANTS算法更复杂，这里使用带权重的移动平均模拟
        window_size = 7
        min_periods = 1
        
        # 计算移动平均
        smoothed = df['passenger_flow'].rolling(
            window=window_size, 
            min_periods=min_periods,
            center=True
        ).mean()
        
        # 处理边界值
        smoothed = smoothed.ffill().bfill()
        
        # 处理原始数据中的NaN值
        nan_mask = df['passenger_flow'].isna()
        if nan_mask.any():
            logger.info(f"处理 {np.sum(nan_mask)} 个原始NaN值")
        
        # 将平滑后的结果作为最终输出
        df['passenger_flow'] = smoothed
        
        logger.info("HANTS平滑完成")
        return df
    
    def _handle_categorical_features(self, df):
        """
        处理分类特征

        Args:
            df (DataFrame): 数据

        Returns:
            DataFrame: 处理后的数据流
        """
        # 处理天气类型
        if 'weather' in df.columns:
            logger.info("处理天气类型特征")
            # 转换为数值编码
            weather_map = {
                '晴': 0,
                '多云': 1,
                '阴': 2,
                '小雨': 3,
                '中雨': 4,
                '大雨': 5,
                '雪': 6
            }
            df['weather_encoded'] = df['weather'].map(weather_map).fillna(0).astype('float32')
        
        # 处理时段
        if 'time_period' in df.columns:
            logger.info("处理时段特征")
            # 转换为数值编码
            time_period_map = {
                '上午': 0,
                '下午': 1,
                '晚上': 2
            }
            df['time_period_encoded'] = df['time_period'].map(time_period_map).fillna(0).astype('float32')
        
        # 处理节假日
        if 'is_holiday' in df.columns:
            logger.info("处理节假日特征")
            # 转换为数值编码
            holiday_map = {
                '工作日': 0,
                '节假日': 1,
                '周末': 2
            }
            df['is_holiday_encoded'] = df['is_holiday'].map(holiday_map).fillna(0).astype('float32')
        
        return df

    def transform(self, data):
        """
        对新数据执行相同的预处理

        Args:
            data (DataFrame): 新数据

        Returns:
            DataFrame: 预处理后的数据
        """
        return self.fit_transform(data)