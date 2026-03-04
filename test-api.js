import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    const [trains] = await conn.execute('SELECT COUNT(*) as count FROM train');
    console.log('Train count:', trains[0].count);

    const [stations] = await conn.execute('SHOW COLUMNS FROM station');
    console.log('Station columns:', stations);

    const [stationData] = await conn.execute('SELECT * FROM station LIMIT 3');
    console.log('Sample station data:', stationData);

    const [trainRoutes] = await conn.execute('SELECT start_station, end_station, train_type FROM train LIMIT 5');
    console.log('Sample routes:', trainRoutes);

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();

