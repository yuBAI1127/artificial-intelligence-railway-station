import mysql from 'mysql2/promise';

const connection = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'railway_station'
});

try {
  console.log('开始检查数据库数据...\n');
  
  // 检查各个表的数据量
  const tables = [
    { name: 'user', query: 'SELECT COUNT(*) as count FROM user' },
    { name: 'station', query: 'SELECT COUNT(*) as count FROM station' },
    { name: 'train', query: 'SELECT COUNT(*) as count FROM train' },
    { name: 'run_time', query: 'SELECT COUNT(*) as count FROM run_time' },
    { name: 'prediction_features', query: 'SELECT COUNT(*) as count FROM prediction_features' },
    { name: 'prediction_result_time', query: 'SELECT COUNT(*) as count FROM prediction_result_time' }
  ];
  
  console.log('=== 数据库数据统计 ===');
  for (const table of tables) {
    try {
      const [rows] = await connection.query(table.query);
      console.log(`${table.name.padEnd(25)}: ${rows[0].count} 条记录`);
    } catch (error) {
      console.log(`${table.name.padEnd(25)}: 查询失败 - ${error.message}`);
    }
  }
  
  // 查看一些示例数据
  console.log('\n=== 站点数据示例 ===');
  const [stations] = await connection.query('SELECT * FROM station LIMIT 5');
  console.table(stations);
  
  console.log('\n=== 车次数据示例 ===');
  const [trains] = await connection.query('SELECT * FROM train LIMIT 5');
  console.table(trains);
  
  console.log('\n=== 预测特征数据示例 ===');
  const [features] = await connection.query('SELECT * FROM prediction_features LIMIT 5');
  console.table(features);
  
} catch (error) {
  console.error('检查数据时出错:', error);
} finally {
  await connection.end();
  console.log('\n数据库连接已关闭');
}