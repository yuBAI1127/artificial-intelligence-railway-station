import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    console.log('=== 检查站点数据 ===');
    
    const [stations] = await conn.execute('SELECT * FROM station');
    console.log('\n站点列表:');
    stations.forEach(station => {
      console.log(`  ID: ${station.station_id}, 名称: ${station.station_name}, 城市: ${station.city}`);
    });
    
    console.log('\n站点总数:', stations.length);

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
