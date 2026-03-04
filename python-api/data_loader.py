# data_loader.py - 数据加载模块

import pandas as pd
import os
import logging
import numpy as np

# 配置日志
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class DataLoader:
    def __init__(self, file_path):
        """
        初始化数据加载器

        Args:
            file_path (str): CSV文件路径
        """
        self.file_path = file_path
        self.data = None
        self._validate_file_path()

    def _validate_file_path(self):
        """
        验证文件路径是否有效
        """
        if not os.path.exists(self.file_path):
            logger.error(f"文件不存在: {self.file_path}")
            raise FileNotFoundError(f"文件不存在: {self.file_path}")
        
        if not self.file_path.endswith('.csv'):
            logger.warning(f"文件可能不是CSV格式: {self.file_path}")

    def load_data(self):
        """
        加载CSV数据

        Returns:
            DataFrame: 加载后的数据
        """
        try:
            logger.info(f"开始加载数据: {self.file_path}")
            # 先读取列名，避免重复读取文件
            with open(self.file_path, 'r', encoding='utf-8') as f:
                header = f.readline().strip().split(',')
            
            # 检查是否需要解析日期
            parse_dates = []
            if 'record_time' in header:
                parse_dates.append('record_time')
            if 'date' in header:
                parse_dates.append('date')
            
            # 指定数据类型，减少内存使用和解析时间
            dtype = {
                'id': 'float32',  # 字段主键
                'station_id': 'float32',  # 车站ID
                'record_time': 'str',  # 记录时间
                'weather': 'str',  # 天气类型
                'temperature': 'float32',  # 温度
                'is_holiday': 'str',  # 是否是节假日（可能包含字符串值）
                'time_period': 'str',  # 时段：上午、下午、晚上
                'passenger_flow': 'float32',  # 实时客流量
                'security_check_channels': 'float32',  # 安检通道数
                'has_larger_event': 'float32',  # 是否有大型活动
                'train_delay': 'float32',  # 是否晚点
                'in_flow': 'float32',
                'out_flow': 'float32',
                'is_holiday_num': 'float32',
                'is_weekend': 'float32',
                'hour': 'float32',
                'day_of_week': 'float32',
                'month': 'float32'
            }
            
            # 只保留文件中存在的列
            actual_dtype = {col: dtype[col] for col in dtype if col in header}
            
            self.data = pd.read_csv(
                self.file_path,
                low_memory=False,
                parse_dates=parse_dates if parse_dates else None,
                dtype=actual_dtype,
                engine='c'
            )
            logger.info(f"成功加载数据: {self.file_path}, 形状: {self.data.shape}")
            
            # 数据基本验证
            self._validate_data()
            
            return self.data
        except Exception as e:
            logger.error(f"加载数据失败: {str(e)}")
            raise

    def _validate_data(self):
        """
        验证数据是否符合要求
        """
        required_columns = ['passenger_flow']
        for col in required_columns:
            if col not in self.data.columns:
                logger.error(f"数据缺少必要列: {col}")
                raise ValueError(f"数据缺少必要列: {col}")
        
        # 检查时间列
        time_columns = ['record_time', 'date']
        has_time_column = any(col in self.data.columns for col in time_columns)
        if not has_time_column:
            logger.warning("数据中未找到时间列，后续预处理可能需要调整")
        
        # 检查车站列
        if 'station_name' not in self.data.columns:
            logger.warning("数据中未找到车站列，后续时空预测可能需要调整")
        
        # 检查数据类型
        if self.data['passenger_flow'].dtype != 'float64' and self.data['passenger_flow'].dtype != 'int64':
            logger.warning("客流量列不是数值类型，将尝试转换")
            self.data['passenger_flow'] = pd.to_numeric(self.data['passenger_flow'], errors='coerce')

    def generate_virtual_data(self, n_samples=1000):
        """
        生成虚拟火车站人流量数据（用于测试）

        Args:
            n_samples (int): 生成的样本数

        Returns:
            DataFrame: 生成的虚拟数据
        """
        try:
            logger.info(f"开始生成虚拟数据，样本数: {n_samples}")
            
            # 生成时间序列
            start_time = pd.Timestamp("2026-01-01 00:00:00")
            times = [start_time + pd.Timedelta(hours=i) for i in range(n_samples)]

            # 生成车站列表
            stations = ['上海虹桥站', '北京西站', '广州南站', '成都东站', '武汉站', '苏州站', '西安北站', '郑州东站', '长沙南站']
            station_list = pd.Series(stations).sample(n_samples, replace=True).values

            # 生成带真实规律的虚拟特征
            hour = pd.Series([t.hour for t in times])
            day_of_week = pd.Series([t.dayofweek for t in times])
            month = pd.Series([t.month for t in times])
            
            # 早高峰（7-9点）和晚高峰（17-19点）客流量更高
            base_flow = 1000
            peak_hour_effect = pd.Series(
                [(300 if (7 <= h <= 9) or (17 <= h <= 19) else 0) for h in hour]
            )
            
            # 工作日 vs 周末影响
            weekday_effect = pd.Series([100 if d < 5 else 150 for d in day_of_week])
            
            # 月份影响（季节性）
            month_effect = pd.Series(
                [(-50 if (m >= 12 or m <= 2) else 0) + (50 if (m >= 7 and m <= 8) else 0) for m in month]
            )
            
            # 温度影响：-10到35度，极端温度客流量降低
            temperature = pd.Series([(35 - 45 * abs((h - 12)/12)) + np.random.normal(0, 5) for h in hour])
            temp_effect = pd.Series([(-150 if (t < 0 or t > 30) else 50) for t in temperature])
            
            # 列车延误：0-60分钟，延误越久客流量越低
            train_delay = pd.Series(np.random.randint(0, 60, n_samples))
            delay_effect = pd.Series([-d * 2 for d in train_delay])
            
            # 大型事件影响
            has_larger_event = pd.Series(np.random.randint(0, 2, n_samples))
            event_effect = pd.Series([200 if e == 1 else 0 for e in has_larger_event])
            
            # 最终客流量（带真实规律+随机噪声）
            passenger_flow = pd.Series(
                base_flow + peak_hour_effect + weekday_effect + month_effect + temp_effect + delay_effect + event_effect + np.random.normal(0, 50, n_samples)
            ).round().astype(int)
            
            # 进站/出站客流
            in_flow = pd.Series([pf * np.random.uniform(0.45, 0.55) for pf in passenger_flow]).astype(int)
            out_flow = passenger_flow - in_flow

            # 构建DataFrame
            data = pd.DataFrame({
                'record_time': times,
                'station_name': station_list,
                'in_flow': in_flow,
                'out_flow': out_flow,
                'passenger_flow': passenger_flow,
                'temperature': temperature.round(1),
                'train_delay': train_delay,
                'has_larger_event': has_larger_event,
                'is_holiday': pd.Series(np.random.randint(0, 2, n_samples)),
                'hour': hour,
                'day_of_week': day_of_week,
                'month': month
            })
            
            logger.info(f"成功生成虚拟数据，形状: {data.shape}")
            return data
        except Exception as e:
            logger.error(f"生成虚拟数据失败: {str(e)}")
            raise