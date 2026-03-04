# time_series_splitter.py - 时间序列拆分模块 (改进EEMD)

import numpy as np
import pandas as pd
import time
import gc
from PyEMD import EEMD
import logging

# 配置日志
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


class TimeSeriesSplitter:
    """
    拆分时间序列数据（改进EEMD）
    功能：将人流量区分为不同的单独量（高频IMF + 低频趋势）
    """

    def __init__(self, ne=5, noise=0.05, processes=1):
        """
        初始化时间序列拆分器

        Args:
            ne (int): EEMD集成次数
            noise (float): 噪声水平
            processes (int): 进程数
        """
        self.ne = ne
        self.noise = noise
        self.processes = processes
        self.components = {}
        self._cache = {}

    def split_time_series(self, data):
        """
        使用改进EEMD拆分时间序列

        Args:
            data (DataFrame): 数据

        Returns:
            dict: 拆分后的分量
        """
        try:
            logger.info("开始时间序列拆分")

            # 检查必要列
            if 'passenger_flow' not in data.columns:
                logger.error("数据缺少passenger_flow列")
                raise ValueError("缺少passenger_flow列")

            # 准备数据
            passenger_flow = data['passenger_flow'].values.astype(np.float32)
            logger.info(f"客流数据长度：{len(passenger_flow)}")

            # 检查数据质量
            self._validate_time_series(passenger_flow)

            if len(passenger_flow) < 200:
                logger.info("数据集较小，使用简化方法拆分时间序列")
                components = self._simple_split(passenger_flow)
            else:
                import hashlib
                # 创建数据哈希作为缓存键
                data_hash = hashlib.md5(passenger_flow.tobytes()).hexdigest()

                # 检查缓存
                if data_hash in self._cache:
                    logger.info("使用缓存的EEMD分解结果")
                    components = self._cache[data_hash]
                else:
                    components = self._perform_eemd_decomposition(passenger_flow)
                    # 保存到缓存
                    self._cache[data_hash] = components

            # 保存结果
            self.components = components

            logger.info(f"时间序列拆分完成，分量数：{len(components)}")
            return components
        except Exception as e:
            logger.error(f"时间序列拆分失败: {str(e)}")
            # 出错时使用原始数据作为低频趋势
            components = {'low_freq_trend': data['passenger_flow'].values}
            logger.warning("使用原始数据作为低频趋势")
            return components

    def _validate_time_series(self, ts):
        """
        验证时间序列数据质量

        Args:
            ts (ndarray): 时间序列数据
        """
        # 检查数据长度
        if len(ts) < 10:
            logger.warning("时间序列长度过短，EEMD分解可能不准确")

        # 检查数据中的NaN值
        if np.isnan(ts).any():
            logger.warning("时间序列中存在NaN值，将使用均值填充")
            ts[np.isnan(ts)] = np.nanmean(ts)

        # 检查数据中的无穷值
        if np.isinf(ts).any():
            logger.warning("时间序列中存在无穷值，将使用均值替换")
            ts[np.isinf(ts)] = np.nanmean(ts)

        # 检查数据的波动性
        if np.std(ts) < 0.001:
            logger.warning("时间序列几乎无波动，EEMD分解可能无意义")

    def _perform_eemd_decomposition(self, ts):
        """
        执行EEMD分解

        Args:
            ts (ndarray): 时间序列数据

        Returns:
            dict: 分解后的分量
        """
        try:
            logger.info(f"使用改进EEMD分解时间序列，参数：ne={self.ne}, noise={self.noise}, processes={self.processes}")

            # 创建EEMD实例
            eemd = EEMD(ne=self.ne, noise=self.noise, processes=self.processes)

            # 执行分解
            start_time = time.time()
            imfs = eemd(ts)
            end_time = time.time()

            logger.info(f"EEMD分解完成，耗时：{end_time - start_time:.2f}秒，分量数：{len(imfs)}")

            # 处理分解结果
            components = self._process_decomposition_results(imfs, ts)

            return components
        except Exception as e:
            logger.error(f"EEMD分解出错：{str(e)}")
            # 出错时使用原始数据作为低频趋势
            return {'low_freq_trend': ts}

    def _process_decomposition_results(self, imfs, original_ts):
        """
        处理分解结果

        Args:
            imfs (list): 分解后的分量
            original_ts (ndarray): 原始时间序列

        Returns:
            dict: 处理后的分量
        """
        components = {}

        if len(imfs) > 0:
            # 最后一个分量为低频趋势，其余为高频IMF
            for i, imf in enumerate(imfs[:-1]):
                components[f'high_freq_imf_{i + 1}'] = imf
            components['low_freq_trend'] = imfs[-1]

            # 验证分量
            n_high_freq = len([k for k in components if 'high' in k])
            logger.info(f"分量拆分：{n_high_freq}个高频分量 + 1个低频趋势")

            # 检查分量质量
            self._validate_components(components, original_ts)
        else:
            # 如果EEMD分解失败，创建默认分量
            components['low_freq_trend'] = original_ts
            logger.warning("EEMD分解失败，使用原始数据作为低频趋势")

        return components

    def _validate_components(self, components, original_ts):
        """
        验证分解分量的质量

        Args:
            components (dict): 分解后的分量
            original_ts (ndarray): 原始时间序列
        """
        # 检查低频趋势
        if 'low_freq_trend' in components:
            low_freq = components['low_freq_trend']
            # 检查长度是否匹配
            if len(low_freq) != len(original_ts):
                logger.warning("低频趋势长度与原始数据不匹配")
            # 检查是否为常数
            if np.std(low_freq) < 0.001:
                logger.warning("低频趋势几乎为常数，可能分解不准确")

        # 检查高频分量
        high_freq_components = [k for k in components if 'high' in k]
        for comp_name in high_freq_components:
            high_freq = components[comp_name]
            # 检查长度是否匹配
            if len(high_freq) != len(original_ts):
                logger.warning(f"高频分量 {comp_name} 长度与原始数据不匹配")

    def _simple_split(self, ts):
        """
        对于小数据集，使用简化的时间序列拆分方法

        Args:
            ts (ndarray): 时间序列数据

        Returns:
            dict: 拆分后的分量
        """
        components = {}

        # 计算低频趋势（使用更稳健的移动平均）
        # 根据数据长度动态调整窗口大小
        window_size = min(12, len(ts) // 2)
        if window_size < 5:
            window_size = 5

        # 使用加权移动平均计算低频趋势，给予近期数据更高权重
        weights = np.linspace(0.1, 1.0, window_size)
        weights = weights / np.sum(weights)
        low_freq = np.convolve(ts, weights, mode='same')

        # 对边界值进行特殊处理，使用指数平滑
        alpha = 0.3
        for i in range(window_size // 2):
            low_freq[i] = alpha * ts[i] + (1 - alpha) * low_freq[i + 1]
            low_freq[-(i + 1)] = alpha * ts[-(i + 1)] + (1 - alpha) * low_freq[-(i + 2)]

        # 计算高频分量（原始数据减去低频趋势）
        high_freq = ts - low_freq

        # 构建分量字典
        components['high_freq_imf_1'] = high_freq
        components['low_freq_trend'] = low_freq

        logger.info(f"使用优化的简化方法拆分时间序列：1个高频分量 + 1个低频趋势，窗口大小: {window_size}")

        return components

    def get_components(self):
        """
        获取拆分后的分量

        Returns:
            dict: 拆分后的分量
        """
        return self.components

    def calculate_zero_crossing_rate(self, signal, window_size=None, threshold=0):
        """
        计算信号的过零率

        Args:
            signal (ndarray): 信号数据
            window_size (int): 分析窗口大小，None表示使用整个信号
            threshold (float): 过零阈值，只有当信号变化超过此阈值时才视为过零

        Returns:
            float: 过零率
        """
        if window_size is None:
            window_size = len(signal)

        zero_crossings = 0
        for i in range(len(signal) - window_size + 1):
            window = signal[i:i + window_size]
            # 计算窗口内的过零次数
            crossings = np.sum(np.abs(np.diff(np.sign(window))) > 0)
            # 应用阈值
            if threshold > 0:
                crossings = np.sum(np.abs(np.diff(window)) > threshold)
            zero_crossings += crossings

        # 归一化
        return zero_crossings / (len(signal) - window_size + 1)

    def get_zero_crossing_rates(self, window_sizes=None, threshold=0):
        """
        获取所有分量的过零率

        Args:
            window_sizes (dict): 各分量的窗口大小
            threshold (float): 过零阈值

        Returns:
            dict: 各分量的过零率
        """
        if window_sizes is None:
            window_sizes = {}

        zcr_dict = {}
        for name, component in self.components.items():
            # 根据分量类型设置窗口大小
            if 'high' in name:
                window_size = window_sizes.get(name, 10)
            else:
                window_size = window_sizes.get(name, 50)

            zcr = self.calculate_zero_crossing_rate(component, window_size, threshold)
            zcr_dict[name] = zcr

        return zcr_dict

    def normalize_zero_crossing_rates(self, zcr_dict):
        """
        标准化过零率

        Args:
            zcr_dict (dict): 各分量的过零率

        Returns:
            dict: 标准化后的过零率
        """
        zcr_values = list(zcr_dict.values())
        min_zcr = min(zcr_values)
        max_zcr = max(zcr_values)

        normalized_zcr = {}
        for name, zcr in zcr_dict.items():
            if max_zcr > min_zcr:
                normalized_zcr[name] = (zcr - min_zcr) / (max_zcr - min_zcr)
            else:
                normalized_zcr[name] = 0.5

        return normalized_zcr

    def plot_components(self, data):
        """
        绘制拆分后的分量

        Args:
            data (DataFrame): 数据
        """
        try:
            import matplotlib.pyplot as plt

            if not self.components:
                logger.warning("尚未执行时间序列拆分")
                return

            # 准备时间轴
            if 'date' in data.columns:
                time_axis = data['date'].values
            else:
                time_axis = np.arange(len(data))

            # 计算子图数量
            n_components = len(self.components)
            n_rows = (n_components + 1) // 2

            # 创建图形
            fig, axes = plt.subplots(n_rows, 2, figsize=(15, 5 * n_rows))
            axes = axes.flatten() if n_rows > 1 else [axes]

            # 绘制每个分量
            for i, (name, component) in enumerate(self.components.items()):
                if i < len(axes):
                    axes[i].plot(time_axis, component)
                    axes[i].set_title(name)
                    axes[i].set_xlabel('时间')
                    axes[i].set_ylabel('值')
                    axes[i].grid(True)

            # 隐藏多余的子图
            for i in range(len(self.components), len(axes)):
                axes[i].set_visible(False)

            plt.tight_layout()
            plt.show()

            logger.info("分量可视化完成")
        except Exception as e:
            logger.error(f"绘制分量失败: {str(e)}")