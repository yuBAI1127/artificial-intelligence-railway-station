import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    const [trainCount] = await conn.execute('SELECT COUNT(*) as count FROM train');
    console.log('Train count:', trainCount[0].count);

    const [stationCount] = await conn.execute('SELECT COUNT(*) as count FROM station');
    console.log('Station count:', stationCount[0].count);

    const [runTimeCount] = await conn.execute('SELECT COUNT(*) as count FROM run_time');
    console.log('Run time count:', runTimeCount[0].count);

    const [featuresCount] = await conn.execute('SELECT COUNT(*) as count FROM prediction_features');
    console.log('Prediction features count:', featuresCount[0].count);

    const [resultCount] = await conn.execute('SELECT COUNT(*) as count FROM prediction_result_time');
    console.log('Prediction result time count:', resultCount[0].count);

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
