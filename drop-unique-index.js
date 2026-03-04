import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    console.log('连接数据库成功');

    console.log('\n=== 删除外键约束和唯一索引 ===');
    await conn.execute(`ALTER TABLE run_time DROP FOREIGN KEY run_time_ibfk_1`);
    await conn.execute(`ALTER TABLE run_time DROP FOREIGN KEY run_time_ibfk_2`);
    await conn.execute(`ALTER TABLE run_time DROP INDEX idx_train_station`);
    console.log('✓ 删除 run_time 外键约束和唯一索引成功');

    await conn.execute(`ALTER TABLE prediction_features DROP FOREIGN KEY prediction_features_ibfk_1`);
    await conn.execute(`ALTER TABLE prediction_features DROP FOREIGN KEY prediction_features_ibfk_2`);
    await conn.execute(`ALTER TABLE prediction_features DROP INDEX idx_train_station`);
    console.log('✓ 删除 prediction_features 外键约束和唯一索引成功');

    await conn.execute(`ALTER TABLE prediction_result_time DROP FOREIGN KEY prediction_result_time_ibfk_1`);
    await conn.execute(`ALTER TABLE prediction_result_time DROP FOREIGN KEY prediction_result_time_ibfk_2`);
    await conn.execute(`ALTER TABLE prediction_result_time DROP INDEX idx_train_station`);
    console.log('✓ 删除 prediction_result_time 外键约束和唯一索引成功');

    console.log('\n=== 验证表结构 ===');
    const [runTimeColumns] = await conn.execute('SHOW COLUMNS FROM run_time');
    console.log('\nrun_time 表结构:');
    runTimeColumns.forEach(col => {
      console.log(`  ${col.Field}: ${col.Type} ${col.Key ? `(${col.Key})` : ''}`);
    });

    const [featuresColumns] = await conn.execute('SHOW COLUMNS FROM prediction_features');
    console.log('\nprediction_features 表结构:');
    featuresColumns.forEach(col => {
      console.log(`  ${col.Field}: ${col.Type} ${col.Key ? `(${col.Key})` : ''}`);
    });

    const [resultColumns] = await conn.execute('SHOW COLUMNS FROM prediction_result_time');
    console.log('\nprediction_result_time 表结构:');
    resultColumns.forEach(col => {
      console.log(`  ${col.Field}: ${col.Type} ${col.Key ? `(${col.Key})` : ''}`);
    });

    await conn.end();
    console.log('\n✅ 外键约束和唯一索引删除完成！');
  } catch (error) {
    console.error('Error:', error);
  }
})();
