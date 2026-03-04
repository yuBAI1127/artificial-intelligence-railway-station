# main.py - 主程序入口

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import logging
from data_loader import DataLoader
from data_preprocessor import DataPreprocessor
from feature_selector import FeatureSelector
from time_series_splitter import TimeSeriesSplitter
from high_frequency_predictor import HighFrequencyPredictor
from low_frequency_predictor import LowFrequencyPredictor
from time_space_predictor import TimeSpacePredictor

# 配置日志
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# 中文显示
plt.rcParams['font.sans-serif'] = ['SimHei', 'Microsoft YaHei']
plt.rcParams['axes.unicode_minus'] = False


def main():
    """
    主程序入口
    """
    try:
        logger.info("开始执行客流量预测系统")

        # ========== 1. 数据加载 ==========
        logger.info("1️⃣ 加载原始数据...")
        data_loader = DataLoader("火车站数据4.csv")
        raw_data = data_loader.load_data()

        # 数据预览
        logger.info(f"原始数据形状: {raw_data.shape}")
        logger.info(f"原始数据列: {raw_data.columns.tolist()}")

        # ========== 2. 数据预处理 ==========
        logger.info("2️⃣ 执行数据预处理 (LOF + HANTS)...")
        # 调整参数以更好地保留原始数据特征
        preprocessor = DataPreprocessor(contamination=0.1, alpha=0.7)
        processed_data = preprocessor.fit_transform(raw_data)

        del raw_data
        import gc
        gc.collect()

        # ========== 3. 自动选择目标车站 ==========
        logger.info("3️⃣ 自动选择目标车站...")
        if 'station_name' in processed_data.columns:
            station_counts = processed_data['station_name'].value_counts()
            TARGET_STATION = station_counts.index[0]
            logger.info(f"🎯 自动选择目标车站: {TARGET_STATION} (样本数: {station_counts.iloc[0]})")
            processed_data = processed_data[processed_data['station_name'] == TARGET_STATION].reset_index(drop=True)
        else:
            logger.warning("数据中未找到车站列，使用全部数据")

        logger.info(f"处理后数据形状: {processed_data.shape}")

        # ========== 4. 特征选择 ==========
        logger.info("4️⃣ 执行特征选择 (POA-RF)...")
        # 调整特征选择数量，避免过拟合
        selector = FeatureSelector(n_features=15)  # 调整为15个特征
        selected_features = selector.fit(processed_data)
        logger.info(f"✅ 选中的特征: {selected_features}")

        # ========== 5. 时间序列拆分 (改进EEMD) ==========
        logger.info("5️⃣ 执行时间序列拆分 (改进EEMD)...")
        splitter = TimeSeriesSplitter()
        components = splitter.split_time_series(processed_data)
        logger.info(f"✅ 时间序列拆分完成，分量数: {len(components)}")

        # 计算过零率
        logger.info("6️⃣ 计算过零率...")
        # 计算原始过零率
        original_zcr = splitter.get_zero_crossing_rates()
        logger.info("原始过零率:")
        for name, zcr in original_zcr.items():
            logger.info(f"  - {name}: {zcr:.4f}")

        # 计算调整后的过零率
        window_sizes = {
            'high_freq_imf_1': 10,
            'low_freq_trend': 50
        }
        adjusted_zcr = splitter.get_zero_crossing_rates(window_sizes, threshold=0.1)
        logger.info("调整后过零率:")
        for name, zcr in adjusted_zcr.items():
            logger.info(f"  - {name}: {zcr:.4f}")

        # 标准化过零率
        normalized_zcr = splitter.normalize_zero_crossing_rates(adjusted_zcr)
        logger.info("标准化过零率:")
        for name, zcr in normalized_zcr.items():
            logger.info(f"  - {name}: {zcr:.4f}")

        # ========== 6. 高频段预测 (GBInformer) ==========
        logger.info("7️⃣ 执行高频段预测 (GBInformer)...")
        high_predictor = HighFrequencyPredictor()
        high_predictor.fit(processed_data, selected_features)
        r2_high, pred_high = high_predictor.evaluate()

        # ========== 7. 低频段预测 (MLP) ==========
        logger.info("8️⃣ 执行低频段预测 (MLP)...")
        low_predictor = LowFrequencyPredictor()
        low_predictor.fit(processed_data, selected_features)
        r2_low, pred_low = low_predictor.evaluate()

        # ========== 8. 时空联合预测 (MPGNN) ==========
        logger.info("9️⃣ 执行时空联合预测 (MPGNN)...")
        space_predictor = TimeSpacePredictor()
        space_predictor.fit(processed_data, selected_features)
        r2_space, pred_space = space_predictor.evaluate()

        # ========== 9. 可视化结果 ==========
        logger.info("🔟 绘制预测结果...")
        visualize_results(processed_data, high_predictor, low_predictor, space_predictor)

        # ========== 10. 结果汇总 ==========
        logger.info("\n📊 客流量预测系统最终结果")
        logger.info("=====================================")
        logger.info(f"🎯 高频段（GBInformer）R²：{r2_high:.4f}")
        logger.info(f"🎯 低频段（MLP）R²：{r2_low:.4f}")
        logger.info(f"🎯 时空（MPGNN）R²：{r2_space:.4f}")
        logger.info("=====================================")

        logger.info("客流量预测系统执行完成")
    except Exception as e:
        logger.error(f"系统执行失败: {str(e)}")
        raise


def visualize_results(processed_data, high_predictor, low_predictor, space_predictor):
    """
    可视化预测结果

    Args:
        processed_data (DataFrame): 处理后的数据
        high_predictor (HighFrequencyPredictor): 高频预测器
        low_predictor (LowFrequencyPredictor): 低频预测器
        space_predictor (TimeSpacePredictor): 时空预测器
    """
    try:
        fig, axes = plt.subplots(2, 2, figsize=(12, 10))

        # 准备时间轴
        if 'date' in processed_data.columns:
            time_axis = processed_data['date'].values
        elif 'record_time' in processed_data.columns:
            time_axis = processed_data['record_time'].values
        else:
            time_axis = np.arange(len(processed_data))

        # 左上：原始客流
        axes[0, 0].plot(time_axis, processed_data['passenger_flow'], color='#1f77b4')
        axes[0, 0].set_title('原始客流量时序数据')
        axes[0, 0].set_ylabel('客流量')
        axes[0, 0].grid(alpha=0.3)
        axes[0, 0].tick_params(rotation=45)

        # 右上：高频预测
        if hasattr(high_predictor, 'test_time') and hasattr(high_predictor, 'y_test'):
            test_start = len(time_axis) - len(high_predictor.y_test)
            high_pred = high_predictor.predict()
            axes[0, 1].plot(time_axis[test_start:], high_predictor.y_test, label='真实值', color='#1f77b4')
            axes[0, 1].plot(time_axis[test_start:], high_pred, label='GBInformer预测', color='#ff7f0e')
            axes[0, 1].set_title('高频分量预测 (GBInformer)')
            axes[0, 1].legend()
            axes[0, 1].grid(alpha=0.3)
            axes[0, 1].tick_params(rotation=45)

        # 左下：低频预测
        if hasattr(low_predictor, 'test_time') and hasattr(low_predictor, 'y_test'):
            test_start = len(time_axis) - len(low_predictor.y_test)
            low_pred = low_predictor.predict()
            axes[1, 0].plot(time_axis[test_start:], low_predictor.y_test, label='真实值', color='#1f77b4')
            axes[1, 0].plot(time_axis[test_start:], low_pred, label='MLP预测', color='#ff7f0e')
            axes[1, 0].set_title('低频趋势预测 (MLP)')
            axes[1, 0].legend()
            axes[1, 0].grid(alpha=0.3)
            axes[1, 0].tick_params(rotation=45)

        # 右下：时空预测
        if hasattr(space_predictor, 'test_time') and hasattr(space_predictor, 'y_test'):
            test_start = len(time_axis) - len(space_predictor.y_test)
            space_pred = space_predictor.predict()
            axes[1, 1].plot(time_axis[test_start:], space_predictor.y_test, label='真实值', color='#1f77b4')
            axes[1, 1].plot(time_axis[test_start:], space_pred, label='MPGNN预测', color='#ff7f0e')
            axes[1, 1].set_title('时空联合预测 (MPGNN)')
            axes[1, 1].legend()
            axes[1, 1].grid(alpha=0.3)
            axes[1, 1].tick_params(rotation=45)

        plt.tight_layout()
        plt.savefig('客流量预测结果.png', dpi=150, bbox_inches='tight')
        logger.info("✅ 预测结果可视化完成，保存为：客流量预测结果.png")

        plt.close(fig)
        import gc
        gc.collect()
    except Exception as e:
        logger.error(f"可视化结果失败: {str(e)}")


if __name__ == "__main__":
    main()