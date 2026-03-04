import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    console.log('=== 更新站点数据 ===');
    
    const updates = [
      { stationId: 3, stationName: '北京西站', city: '北京' },
      { stationId: 5, stationName: '西安北站', city: '西安' },
      { stationId: 6, stationName: '深圳北站', city: '深圳' },
      { stationId: 8, stationName: '上海虹桥站', city: '上海' },
      { stationId: 9, stationName: '广州南站', city: '广州' }
    ];

    for (const update of updates) {
      await conn.execute(
        'UPDATE station SET city = ? WHERE station_id = ?',
        [update.city, update.stationId]
      );
      console.log(`更新站点 ${update.stationName} (${update.stationId}) 的城市为 ${update.city}`);
    }

    console.log('\n=== 验证更新结果 ===');
    const [stations] = await conn.execute('SELECT * FROM station ORDER BY station_id');
    console.log('\n更新后的站点列表:');
    stations.forEach(s => {
      console.log(`  ID: ${s.station_id}, 名称: ${s.station_name}, 城市: ${s.city}`);
    });

    await conn.end();
    console.log('\n✅ 站点数据更新完成！');
  } catch (error) {
    console.error('Error:', error);
  }
})();
