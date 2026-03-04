import mysql from 'mysql2/promise';

const connection = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'railway_station'
});

try {
  console.log('检查起点和终点数据...\n');
  
  // 检查train表中的起点和终点
  const [trains] = await connection.query('SELECT DISTINCT start_station, end_station FROM train ORDER BY start_station, end_station');
  console.log('=== 所有起点和终点组合 ===');
  console.table(trains);
  
  // 统计每个起点和终点的车次数量
  const [routeStats] = await connection.query(`
    SELECT 
      start_station AS '起点',
      end_station AS '终点',
      COUNT(*) AS '车次数量'
    FROM train
    GROUP BY start_station, end_station
    ORDER BY 车次数量 DESC
  `);
  console.log('\n=== 各路线车次统计 ===');
  console.table(routeStats);
  
  // 查看某个站点的所有相关路线
  const [stationRoutes] = await connection.query(`
    SELECT 
      s.station_name AS '站点名称',
      t.start_station AS '起点',
      t.end_station AS '终点',
      COUNT(*) AS '车次数量'
    FROM station s
    JOIN train t ON (t.start_station = s.station_name OR t.end_station = s.station_name)
    GROUP BY s.station_name, t.start_station, t.end_station
    HAVING s.station_name = '杭州东站'
    ORDER BY 车次数量 DESC
  `);
  console.log('\n=== 杭州东站的路线 ===');
  console.table(stationRoutes);
  
} catch (error) {
  console.error('检查数据时出错:', error);
} finally {
  await connection.end();
  console.log('\n数据库连接已关闭');
}