import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    console.log('=== 检查数据中的stationId分布 ===');
    
    const [stationIdDistribution] = await conn.execute(`
      SELECT station_id, COUNT(*) as count 
      FROM prediction_features 
      GROUP BY station_id 
      ORDER BY station_id
    `);
    
    console.log('\n预测特征表中的stationId分布:');
    stationIdDistribution.forEach(row => {
      console.log(`  station_id: ${row.station_id}, 记录数: ${row.count}`);
    });

    const [maxStationId] = await conn.execute('SELECT MAX(station_id) as max_id FROM prediction_features');
    console.log(`\n最大的station_id: ${maxStationId[0].max_id}`);

    const [uniqueStationIds] = await conn.execute('SELECT DISTINCT station_id FROM prediction_features ORDER BY station_id');
    console.log('\n所有不同的station_id:');
    uniqueStationIds.forEach(row => {
      console.log(`  ${row.station_id}`);
    });

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
