import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    console.log('=== 检查数据 ===');
    
    const [runTimeCount] = await conn.execute('SELECT COUNT(*) as count FROM run_time');
    console.log('Run time count:', runTimeCount[0].count);

    const [featuresCount] = await conn.execute('SELECT COUNT(*) as count FROM prediction_features');
    console.log('Prediction features count:', featuresCount[0].count);

    const [uniqueTrainStation] = await conn.execute('SELECT COUNT(DISTINCT CONCAT(train_id, "-", station_id)) as count FROM run_time');
    console.log('Unique train-station combinations:', uniqueTrainStation[0].count);

    const [sampleData] = await conn.execute('SELECT * FROM prediction_features LIMIT 5');
    console.log('\nSample prediction features:');
    sampleData.forEach(row => {
      console.log(`  ID: ${row.id}, Train: ${row.train_id}, Station: ${row.station_id}, Passengers: ${row.realtime_passenger}, Weather: ${row.weather_type}`);
    });

    const [totalPassengers] = await conn.execute('SELECT SUM(realtime_passenger) as total FROM prediction_features');
    console.log('\nTotal passengers:', totalPassengers[0].total);

    const [avgPassengers] = await conn.execute('SELECT AVG(realtime_passenger) as avg FROM prediction_features');
    console.log('Average passengers:', avgPassengers[0].avg);

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
