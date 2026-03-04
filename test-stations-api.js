import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    console.log('=== 模拟站点API请求 ===');
    
    const [stations] = await conn.execute('SELECT * FROM station');
    
    console.log('\n原始数据（MySQL返回）:');
    console.log('记录1:', JSON.stringify(stations[0], null, 2));
    
    console.log('\n=== 转换为驼峰命名 ===');
    const camelCaseStations = stations.map(s => ({
      stationId: s.station_id,
      stationName: s.station_name,
      city: s.city
    }));
    
    console.log('转换后的数据:');
    console.log('记录1:', JSON.stringify(camelCaseStations[0], null, 2));
    
    console.log('\n=== 模拟API响应 ===');
    const apiResponse = {
      success: true,
      stations: camelCaseStations
    };
    console.log('API响应:', JSON.stringify(apiResponse, null, 2));

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
