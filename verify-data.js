import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    console.log('=== 数据统计 ===');
    const [runTimeCount] = await conn.execute('SELECT COUNT(*) as count FROM run_time');
    console.log('Run time count:', runTimeCount[0].count);

    const [featuresCount] = await conn.execute('SELECT COUNT(*) as count FROM prediction_features');
    console.log('Prediction features count:', featuresCount[0].count);

    const [resultCount] = await conn.execute('SELECT COUNT(*) as count FROM prediction_result_time');
    console.log('Prediction result time count:', resultCount[0].count);

    console.log('\n=== 数据样本（前5条）===');
    const [runTimeSample] = await conn.execute('SELECT * FROM run_time LIMIT 5');
    console.log('Run time sample:');
    runTimeSample.forEach(row => {
      console.log(`  ID: ${row.id}, Train: ${row.train_id}, Station: ${row.station_id}, Delay: ${row.delay_minutes}`);
    });

    const [featuresSample] = await conn.execute('SELECT * FROM prediction_features LIMIT 5');
    console.log('\nPrediction features sample:');
    featuresSample.forEach(row => {
      console.log(`  ID: ${row.id}, Train: ${row.train_id}, Station: ${row.station_id}, Weather: ${row.weather_type}, Passengers: ${row.realtime_passenger}`);
    });

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
