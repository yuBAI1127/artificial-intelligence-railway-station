import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    console.log('=== 模拟API请求 ===');
    
    const stationId = 1;
    console.log('查询 stationId =', stationId, '的数据');
    
    const [features] = await conn.execute(
      'SELECT * FROM prediction_features WHERE station_id = ? LIMIT 5',
      [stationId]
    );
    
    console.log('\n预测特征数据（前5条）:');
    features.forEach(row => {
      console.log(`  ID: ${row.id}, Train: ${row.train_id}, Station: ${row.station_id}, Passengers: ${row.realtime_passenger}, Weather: ${row.weather_type}`);
    });
    
    const [total] = await conn.execute(
      'SELECT COUNT(*) as count FROM prediction_features WHERE station_id = ?',
      [stationId]
    );
    console.log(`\n站点 ${stationId} 的预测特征记录数:`, total[0].count);
    
    const [sumPassengers] = await conn.execute(
      'SELECT SUM(realtime_passenger) as total FROM prediction_features WHERE station_id = ?',
      [stationId]
    );
    console.log(`站点 ${stationId} 的总客流量:`, sumPassengers[0].total);
    
    const [avgPassengers] = await conn.execute(
      'SELECT AVG(realtime_passenger) as avg FROM prediction_features WHERE station_id = ?',
      [stationId]
    );
    console.log(`站点 ${stationId} 的平均客流量:`, avgPassengers[0].avg);

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
