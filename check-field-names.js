import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    console.log('=== 检查预测特征表字段名 ===');
    const [columns] = await conn.execute('SHOW COLUMNS FROM prediction_features');
    console.log('\n字段列表:');
    columns.forEach(col => {
      console.log(`  ${col.Field}: ${col.Type}`);
    });

    console.log('\n=== 检查数据样本 ===');
    const [sample] = await conn.execute('SELECT * FROM prediction_features WHERE station_id = 1 LIMIT 3');
    console.log('\n数据样本:');
    sample.forEach(row => {
      console.log(`  ID: ${row.id}`);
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
      console.log('---');
    });

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
