import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    console.log('=== 检查Sequelize返回的数据格式 ===');
    
    const stationId = 1;
    
    const [features] = await conn.execute(
      'SELECT * FROM prediction_features WHERE station_id = ? LIMIT 2',
      [stationId]
    );
    
    console.log('\n原始数据（MySQL返回）:');
    console.log('记录1:', JSON.stringify(features[0], null, 2));
    
    console.log('\n=== 检查字段名映射 ===');
    console.log('数据库字段名 -> Sequelize模型字段名:');
    console.log('  station_id -> stationId');
    console.log('  train_id -> trainId');
    console.log('  realtime_passenger -> realtimePassenger');
    console.log('  weather_type -> weatherType');
    console.log('  is_holiday -> isHoliday');
    console.log('  time_slot -> timeSlot');
    console.log('  security_channels -> securityChannels');
    console.log('  has_large_event -> hasLargeEvent');
    console.log('  is_delayed -> isDelayed');

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
