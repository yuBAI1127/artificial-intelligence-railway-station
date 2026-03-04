import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    console.log('=== 检查所有站点的数据分布 ===');
    
    const [stationCounts] = await conn.execute(`
      SELECT station_id, COUNT(*) as count, SUM(realtime_passenger) as total_passengers
      FROM prediction_features
      GROUP BY station_id
      ORDER BY station_id
    `);
    
    console.log('\n各站点数据统计:');
    stationCounts.forEach(row => {
      console.log(`  站点 ${row.station_id}: ${row.count} 条记录, 总客流量 ${row.total_passengers}`);
    });

    const [totalStations] = await conn.execute('SELECT COUNT(*) as count FROM station');
    console.log(`\n总站点数: ${totalStations[0].count}`);

    const [stations] = await conn.execute('SELECT * FROM station');
    console.log('\n站点列表:');
    stations.forEach(station => {
      console.log(`  ID: ${station.station_id}, 名称: ${station.station_name}, 城市: ${station.city}`);
    });

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
