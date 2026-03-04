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
            
            # 中文列名到英文列名的映射
            column_mapping = {
                '站点名称': 'station_name',
                '所在城市': 'city',
                '列车类型': 'train_type',
                '起点': 'start_station',
                '终点': 'end_station',
                '计划到达时间': 'scheduled_arrival',
                '实际到达时间': 'actual_arrival',
                '延误时长': 'train_delay',
                '天气类型': 'weather',
                '温度': 'temperature',
                '是否节假日': 'is_holiday',
                '时段': 'time_period',
                '实时客流量': 'passenger_flow',
                '安检通道个数': 'security_check_channels',
                '是否有大型活动': 'has_larger_event',
                '是否晚点': 'is_delayed',
                '到站——刷身份证的时间': 'arrival_id_card_time'
            }
            
            # 检查是否需要解析日期
            parse_dates = []
            if '计划到达时间' in header:
                parse_dates.append('计划到达时间')
            if '实际到达时间' in header:
                parse_dates.append('实际到达时间')
            if '到站——刷身份证的时间' in header:
                parse_dates.append('到站——刷身份证的时间')
            
            # 指定数据类型，减少内存使用和解析时间
            dtype = {
                '延误时长': 'float32',
                '温度': 'float32',
                '实时客流量': 'float32',
                '安检通道个数': 'float32'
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
            
            # 重命名列名
            self.data = self.data.rename(columns=column_mapping)
            logger.info(f"成功加载数据: {self.file_path}, 形状: {self.data.shape}")
            logger.info(f"列名映射后: {self.data.columns.tolist()}")
            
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