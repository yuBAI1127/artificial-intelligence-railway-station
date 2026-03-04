import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    console.log('=== 模拟API请求（stationId = 1）===');
    
    const stationId = 1;
    
    const [features] = await conn.execute(
      'SELECT * FROM prediction_features WHERE station_id = ?',
      [stationId]
    );
    
    console.log('\n预测特征数据:');
    console.log('总数:', features.length);
    console.log('前3条数据:');
    features.slice(0, 3).forEach((row, index) => {
      console.log(`\n记录 ${index + 1}:`);
      console.log(`  id: ${row.id}`);
      console.log(`  train_id: ${row.train_id}`);
      console.log(`  station_id: ${row.station_id}`);
      console.log(`  weather_type: ${row.weather_type}`);
      console.log(`  temperature: ${row.temperature}`);
      console.log(`  is_holiday: ${row.is_holiday}`);
      console.log(`  time_slot: ${row.time_slot}`);
      console.log(`  realtime_passenger: ${row.realtime_passenger}`);
      console.log(`  security_channels: ${row.security_channels}`);
      console.log(`  has_large_event: ${row.has_large_event}`);
      console.log(`  is_delayed: ${row.is_delayed}`);
    });
    
    console.log('\n=== 计算统计数据 ===');
    const totalPassengers = features.reduce((sum, f) => sum + (f.realtime_passenger || 0), 0);
    const avgPassengers = features.length > 0 ? Math.round(totalPassengers / features.length) : 0;
    const latestFeature = features[features.length - 1];
    
    console.log('总客流量:', totalPassengers);
    console.log('平均客流量:', avgPassengers);
    console.log('最新记录的实时客流量:', latestFeature?.realtime_passenger || 0);
    console.log('预测客流量:', Math.round(avgPassengers * 1.1));
    
    const delayedCount = features.filter(f => f.is_delayed === 1).length;
    const accuracy = features.length > 0 ? Math.round(((features.length - delayedCount) / features.length) * 100) : 0;
    console.log('晚点车次:', delayedCount);
    console.log('预测准确率:', accuracy);

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
