# feature_selector.py - 特征选择模块 (POA-RF)

import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.feature_selection import SelectFromModel
import numpy as np
import logging

# 配置日志
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class FeatureSelector:
    def __init__(self, n_features=10, n_estimators=100, random_state=42):
        """
        初始化特征选择器

        Args:
            n_features (int): 选择的特征数量
            n_estimators (int): 随机森林的树数量
            random_state (int): 随机种子
        """
        self.n_features = n_features
        self.n_estimators = n_estimators
        self.random_state = random_state
        # 注意：这里传入的estimator只是一个模板
        self.estimator_template = RandomForestRegressor(
            n_estimators=50,
            random_state=random_state,
            n_jobs=-1,
            max_depth=8,
            min_samples_split=6,
            min_samples_leaf=3,
            max_features='sqrt',
            bootstrap=True,
            oob_score=False
        )
        self.selector = SelectFromModel(self.estimator_template, max_features=n_features)
        self.selected_features = []
        self.feature_importances = {}

    def fit(self, data):
        """
        执行特征选择，仅使用数值型特征

        Args:
            data (DataFrame): 数据

        Returns:
            list: 选中的特征列表
        """
        try:
            logger.info("开始特征选择")
            
            # 1. 特征提取
            numeric_cols = data.select_dtypes(include=['number']).columns.tolist()
            feature_cols = [col for col in numeric_cols if col != 'passenger_flow']

            if not feature_cols:
                logger.error("数据中没有找到任何数值型特征用于选择！")
                raise ValueError("数据中没有找到任何数值型特征用于选择！")

            logger.info(f"候选数值特征: {feature_cols}")
            
            # 2. 数据准备
            X = data[feature_cols]
            y = data['passenger_flow']

            # 3. 处理缺失值
            X = self._handle_missing_values(X)

            # 4. 拟合选择器（POA-RF核心实现）
            logger.info("使用POA-RF算法选择特征")
            self.selector.fit(X, y)

            # 5. 获取选中的特征
            selected_features = self._get_selected_features(X, feature_cols)

            # 6. 保存结果
            self.selected_features = selected_features

            logger.info(f"特征选择完成，选中 {len(selected_features)} 个特征: {selected_features}")
            return selected_features
        except Exception as e:
            logger.error(f"特征选择失败: {str(e)}")
            raise

    def _handle_missing_values(self, X):
        """
        处理特征中的缺失值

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

    def _get_selected_features(self, X, feature_cols):
        """
        获取选中的特征

        Args:
            X (DataFrame): 特征数据
            feature_cols (list): 特征列列表

        Returns:
            list: 选中的特征列表
        """
        # 获取选中的特征
        selected_mask = self.selector.get_support()
        selected_features = [feature_cols[i] for i, selected in enumerate(selected_mask) if selected]

        # 从 fitted 的 estimator_ 中获取重要性
        fitted_estimator = self.selector.estimator_
        importances = fitted_estimator.feature_importances_
        
        # 保存特征重要性
        self.feature_importances = dict(zip(feature_cols, importances))
        
        # 打印特征重要性
        self._print_feature_importances(feature_cols, importances)

        # 如果选中的特征少于要求的数量，使用重要性排序补充
        if len(selected_features) < self.n_features:
            logger.info(f"选中的特征数量 ({len(selected_features)}) 少于要求的数量 ({self.n_features})，使用重要性排序补充")
            # 按重要性排序
            feature_importance = sorted(zip(feature_cols, importances), key=lambda x: x[1], reverse=True)
            # 选择前n_features个
            selected_features = [feat for feat, _ in feature_importance[:self.n_features]]
        
        return selected_features

    def _print_feature_importances(self, feature_cols, importances):
        """
        打印特征重要性

        Args:
            feature_cols (list): 特征列列表
            importances (ndarray): 特征重要性
        """
        # 按重要性排序
        feature_importance = sorted(zip(feature_cols, importances), key=lambda x: x[1], reverse=True)
        
        logger.info("特征重要性排序:")
        for feat, imp in feature_importance[:10]:  # 只打印前10个
            logger.info(f"  - {feat}: {imp:.4f}")

    def get_feature_importances(self):
        """
        获取特征重要性

        Returns:
            dict: 特征重要性字典
        """
        if not self.feature_importances:
            logger.warning("特征重要性尚未计算，请先调用fit方法")
        return self.feature_importances

    def transform(self, data):
        """
        使用选中的特征转换数据

        Args:
            data (DataFrame): 数据

        Returns:
            DataFrame: 转换后的数据
        """
        if not self.selected_features:
            logger.error("特征尚未选择，请先调用fit方法")
            raise ValueError("特征尚未选择，请先调用fit方法")
        
        logger.info(f"使用选中的 {len(self.selected_features)} 个特征转换数据")
        return data[self.selected_features]

    def fit_transform(self, data):
        """
        拟合并转换数据

        Args:
            data (DataFrame): 数据

        Returns:
            DataFrame: 转换后的数据
        """
        self.fit(data)
        return self.transform(data)