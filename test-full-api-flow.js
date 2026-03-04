import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    console.log('=== 模拟完整API请求流程 ===');
    
    const stationId = 1;
    
    console.log('\n1. 查询预测特征数据...');
    const [features] = await conn.execute(
      'SELECT * FROM prediction_features WHERE station_id = ?',
      [stationId]
    );
    console.log(`   查询到 ${features.length} 条记录`);
    
    console.log('\n2. 转换为驼峰命名...');
    const camelCaseFeatures = features.map(f => ({
      id: f.id,
      trainId: f.train_id,
      stationId: f.station_id,
      weatherType: f.weather_type,
      temperature: parseFloat(f.temperature),
      isHoliday: f.is_holiday,
      timeSlot: f.time_slot,
      realtimePassenger: f.realtime_passenger,
      securityChannels: f.security_channels,
      hasLargeEvent: f.has_large_event,
      isDelayed: f.is_delayed
    }));
    console.log('   转换完成');
    
    console.log('\n3. 计算统计数据...');
    const latestFeature = camelCaseFeatures[camelCaseFeatures.length - 1];
    const totalPassengers = camelCaseFeatures.reduce((sum, f) => sum + (f.realtimePassenger || 0), 0);
    const avgPassengers = camelCaseFeatures.length > 0 ? Math.round(totalPassengers / camelCaseFeatures.length) : 0;
    const predictedPassengers = Math.round(avgPassengers * 1.1);
    const delayedCount = camelCaseFeatures.filter(f => f.isDelayed === 1).length;
    const accuracy = camelCaseFeatures.length > 0 ? Math.round(((camelCaseFeatures.length - delayedCount) / camelCaseFeatures.length) * 100) : 0;
    
    console.log('   当前客流量:', latestFeature?.realtimePassenger || 0);
    console.log('   总客流量:', totalPassengers);
    console.log('   平均客流量:', avgPassengers);
    console.log('   预测客流量:', predictedPassengers);
    console.log('   预测准确率:', accuracy);
    
    console.log('\n4. 模拟API响应...');
    const apiResponse = {
      success: true,
      features: camelCaseFeatures
    };
    console.log('   API响应:', JSON.stringify(apiResponse, null, 2).substring(0, 500) + '...');
    
    console.log('\n5. 前端处理...');
    const dashboardData = {
      currentPassengers: latestFeature?.realtimePassenger || 0,
      totalPassengers: totalPassengers,
      predictedPassengers: predictedPassengers,
      predictionAccuracy: accuracy
    };
    console.log('   仪表盘数据:', dashboardData);

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
