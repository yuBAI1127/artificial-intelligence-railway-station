import pandas as pd
import numpy as np
import os

csv_path = r'C:\Users\白煜恒\xwechat_files\wxid_d8qqowbdml4a22_e0ae\msg\file\2026-02\火车站数据4.csv'

print('开始测试CSV文件处理...')
print(f'文件路径: {csv_path}')
print(f'文件是否存在: {os.path.exists(csv_path)}')

try:
    data = pd.read_csv(csv_path)
    print(f'✅ CSV文件加载成功')
    print(f'数据形状: {data.shape}')
    print(f'列名: {data.columns.tolist()}')
    
    # 中文列名映射
    column_mapping = {
        '站点名称': 'station_name',
        '所在城市': 'city',
        '列车类型': 'train_type',
        '起点': 'start_station',
        '终点': 'end_station',
        '计划到达时间': 'scheduled_arrival',
        '实际到达时间': 'actual_arrival',
        '延误时长': 'delay_minutes',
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
    
    # 重命名列
    data = data.rename(columns=column_mapping)
    print(f'✅ 列名重命名完成')
    print(f'新列名: {data.columns.tolist()}')
    
    # 检查必要列
    required_columns = ['passenger_flow', 'scheduled_arrival']
    missing_columns = [col for col in required_columns if col not in data.columns]
    
    if missing_columns:
        print(f'❌ 缺少必要列: {missing_columns}')
    else:
        print(f'✅ 所有必要列都存在')
    
    # 数据预处理
    data = data.fillna(method='ffill').fillna(method='bfill')
    data['passenger_flow'] = pd.to_numeric(data['passenger_flow'], errors='coerce')
    
    # 创建时间特征
    data['record_time'] = pd.to_datetime(data['scheduled_arrival'])
    data['hour'] = data['record_time'].dt.hour
    data['day_of_week'] = data['record_time'].dt.dayofweek
    data['month'] = data['record_time'].dt.month
    data['is_weekend'] = (data['day_of_week'] >= 5).astype(int)
    
    print(f'✅ 时间特征创建完成')
    print(f'小时范围: {data["hour"].min()} - {data["hour"].max()}')
    print(f'客流量范围: {data["passenger_flow"].min()} - {data["passenger_flow"].max()}')
    
    # 处理分类变量
    categorical_cols = ['weather', 'time_period', 'station_name', 'train_type', 'start_station', 'end_station']
    for col in categorical_cols:
        if col in data.columns:
            data[col] = data[col].astype('category')
            data[col + '_encoded'] = data[col].cat.codes
    
    print(f'✅ 分类变量编码完成')
    
    # 创建特征列表
    features = ['hour', 'day_of_week', 'month', 'is_weekend', 'temperature', 
                'security_check_channels', 'has_larger_event', 'delay_minutes', 'is_holiday']
    
    encoded_features = []
    for col in ['weather', 'time_period', 'station_name', 'train_type', 'start_station', 'end_station']:
        encoded_col = col + '_encoded'
        if encoded_col in data.columns:
            encoded_features.append(encoded_col)
    
    features.extend(encoded_features)
    
    # 只保留存在的特征
    available_features = [f for f in features if f in data.columns]
    print(f'✅ 特征列表: {available_features}')
    
    # 检查数据有效性
    valid_data = data.dropna(subset=available_features + ['passenger_flow'])
    print(f'✅ 有效数据行数: {len(valid_data)}')
    
    print('\n🎉 CSV文件处理测试完成！')
    print('现在可以在前端页面上传此文件进行模型训练。')
    
except Exception as e:
    print(f'❌ 处理CSV文件失败: {str(e)}')
    import traceback
    traceback.print_exc()
