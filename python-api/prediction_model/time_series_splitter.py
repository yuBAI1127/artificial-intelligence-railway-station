# time_series_splitter.py - 时间序列拆分模块 (移动平均方法)

import numpy as np
import pandas as pd
import logging

# 配置日志
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


class TimeSeriesSplitter:
    """
    拆分时间序列数据（移动平均方法）
    功能：将人流量区分为不同的单独量（高频波动 + 低频趋势）
    """

    def __init__(self, window_size=24):
        """
        初始化时间序列拆分器

        Args:
            window_size (int): 移动平均窗口大小
        """
        self.window_size = window_size
        self.components = {}

    def split_time_series(self, data):
        """
        使用移动平均方法拆分时间序列

        Args:
            data (DataFrame): 数据

        Returns:
            dict: 拆分后的分量
        """
        try:
            logger.info("开始时间序列拆分")

            # 检查必要列
            if 'passenger_flow' not in data.columns:
                logger.error("数据缺少 'passenger_flow' 列")
                raise ValueError("数据缺少 'passenger_flow' 列")

            # 提取客流量数据
            flow_data = data['passenger_flow'].values

            # 计算移动平均（低频趋势）
            low_frequency = self._moving_average(flow_data, self.window_size)

            # 计算高频波动（原始数据 - 移动平均）
            high_frequency = flow_data - low_frequency

            # 保存结果
            self.components = {
                'original': flow_data,
                'low_frequency': low_frequency,
                'high_frequency': high_frequency,
                'imfs': [high_frequency],  # 模拟IMF分量
                'residue': low_frequency  # 模拟残差
            }

            logger.info(f"时间序列拆分完成: 高频分量形状={high_frequency.shape}, 低频分量形状={low_frequency.shape}")
            return self.components

        except Exception as e:
            logger.error(f"时间序列拆分失败: {str(e)}")
            # 返回默认值
            return {
                'original': data.get('passenger_flow', []).values,
                'low_frequency': np.zeros(len(data)),
                'high_frequency': data.get('passenger_flow', []).values,
                'imfs': [],
                'residue': np.zeros(len(data))
            }

    def _moving_average(self, data, window):
        """
        计算移动平均

        Args:
            data (ndarray): 输入数据
            window (int): 窗口大小

        Returns:
            ndarray: 移动平均结果
        """
        if len(data) < window:
            return np.zeros_like(data)
        
        result = np.zeros_like(data)
        result[:window-1] = data[:window-1]
        
        for i in range(window-1, len(data)):
            result[i] = np.mean(data[i-window+1:i+1])
        
        return result

    def get_components(self):
        """
        获取拆分后的分量

        Returns:
            dict: 拆分后的分量
        """
        return self.components

    def clear_cache(self):
        """
        清除缓存
        """
        self.components = {}
        logger.info("缓存已清除")
