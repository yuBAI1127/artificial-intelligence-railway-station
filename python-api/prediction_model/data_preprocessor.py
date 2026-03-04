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
            contamination (float): 异常值比例，范围[0, 0.5]
            alpha (float): HANTS平滑参数
            n_neighbors (int): LOF邻居数
        """
        # 参数验证
        if not 0 <= contamination <= 0.5:
            raise ValueError("contamination must be between 0 and 0.5")
        if n_neighbors <= 0:
            raise ValueError("n_neighbors must be positive")
        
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
            # 验证输入数据
            if not isinstance(data, pd.DataFrame):
                raise TypeError("Input data must be a pandas DataFrame")
            if 'passenger_flow' not in data.columns:
                raise ValueError("Input data must contain 'passenger_flow' column")
                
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
        # 尝试使用不同的时间列
        time_columns = ['record_time', 'date', 'actual_arrival', 'scheduled_arrival', 'arrival_id_card_time']
        
        for col in time_columns:
            if col in df.columns:
                logger.info(f"将 {col} 转换为 date 列")
                df['date'] = pd.to_datetime(df[col], errors='coerce')
                # 检查转换是否成功
                if not df['date'].isna().all():
                    return
                else:
                    logger.warning(f"{col} 列转换为日期失败，尝试下一个时间列")
        
        # 如果所有时间列都失败，创建一个基于索引的时间列
        logger.warning("所有时间列转换失败，创建基于索引的时间列")
        df['date'] = pd.date_range(start='2026-01-01', periods=len(df), freq='H')

    def _detect_outliers(self, df):
        """
        使用LOF检测异常值

        Args:
            df (DataFrame): 数据

        Returns:
            ndarray: 异常值掩码
        """
        # 准备特征
        try:
            X = df[['passenger_flow']].values.astype(np.float64)
        except Exception as e:
            logger.error(f"转换客流量数据失败: {str(e)}")
            raise
        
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
        try:
            # 按时间排序
            df = df.sort_values('date').reset_index(drop=True)
            
            # 使用改进的移动平均作为HANTS的简化实现
            # 实际HANTS算法更复杂，这里使用带权重的移动平均模拟
            window_size = 7
            min_periods = 1
            
            # 计算移动平均 - 优化：使用更高效的rolling实现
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
        except Exception as e:
            logger.error(f"HANTS平滑失败: {str(e)}")
            # 失败时返回原始数据，确保系统继续运行
            return df
    
    def _handle_categorical_features(self, df):
        """
        处理分类特征

        Args:
            df (DataFrame): 数据

        Returns:
            DataFrame: 处理后的数据流
        """
        try:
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
                # 优化：使用向量化操作替代map，提高效率
                df['weather_encoded'] = df['weather'].map(weather_map).fillna(0).astype('float32')
            
            # 替换时段编码为是否有大型活动的二元特征
            if 'has_larger_event' in df.columns:
                logger.info("处理是否有大型活动特征")
                # 优化：使用向量化操作替代apply，提高效率
                df['has_larger_event_binary'] = (df['has_larger_event'].astype(str).str.strip() == '是').astype('float32')
            
            # 替换节假日编码为是否有节假日的二元特征
            if 'is_holiday' in df.columns:
                logger.info("处理是否有节假日特征")
                # 优化：使用向量化操作替代apply，提高效率
                df['is_holiday_binary'] = df['is_holiday'].astype(str).str.strip().isin(['节假日', '周末']).astype('float32')
            
            # 添加时间相关特征
            if 'date' in df.columns:
                logger.info("添加时间相关特征")
                try:
                    time_series = pd.to_datetime(df['date'])
                    df['hour'] = time_series.dt.hour.astype('float32')
                    df['day_of_week'] = time_series.dt.dayofweek.astype('float32')
                    df['month'] = time_series.dt.month.astype('float32')
                    df['day_of_month'] = time_series.dt.day.astype('float32')
                    df['quarter'] = time_series.dt.quarter.astype('float32')
                    df['is_weekend'] = (time_series.dt.dayofweek >= 5).astype('float32')
                    
                    # 添加时间的正弦/余弦编码
                    df['hour_sin'] = np.sin(2 * np.pi * df['hour'] / 24).astype('float32')
                    df['hour_cos'] = np.cos(2 * np.pi * df['hour'] / 24).astype('float32')
                    df['day_sin'] = np.sin(2 * np.pi * df['day_of_week'] / 7).astype('float32')
                    df['day_cos'] = np.cos(2 * np.pi * df['day_of_week'] / 7).astype('float32')
                    df['month_sin'] = np.sin(2 * np.pi * df['month'] / 12).astype('float32')
                    df['month_cos'] = np.cos(2 * np.pi * df['month'] / 12).astype('float32')
                except Exception as e:
                    logger.warning(f"处理时间特征时出错: {str(e)}")
            
            # 添加温度相关特征
            if 'temperature' in df.columns:
                logger.info("添加温度相关特征")
                # 确保温度是数值类型
                try:
                    df['temperature'] = pd.to_numeric(df['temperature'], errors='coerce')
                    # 添加温度的平方项
                    df['temperature_squared'] = df['temperature'] ** 2
                    # 添加温度是否在舒适范围的特征
                    df['is_comfortable_temp'] = ((df['temperature'] >= 15) & (df['temperature'] <= 25)).astype('float32')
                except Exception as e:
                    logger.warning(f"处理温度特征时出错: {str(e)}")
            
            # 添加交互特征
            if 'has_larger_event_binary' in df.columns and 'is_holiday_binary' in df.columns:
                logger.info("添加交互特征")
                df['event_holiday_interaction'] = df['has_larger_event_binary'] * df['is_holiday_binary']
            
            if 'has_larger_event_binary' in df.columns and 'hour' in df.columns:
                df['event_hour_interaction'] = df['has_larger_event_binary'] * df['hour']
            
            if 'is_holiday_binary' in df.columns and 'hour' in df.columns:
                df['holiday_hour_interaction'] = df['is_holiday_binary'] * df['hour']
            
            return df
        except Exception as e:
            logger.error(f"处理分类特征失败: {str(e)}")
            # 失败时返回原始数据，确保系统继续运行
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