import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station',
      multipleStatements: true
    });

    console.log('连接数据库成功');

    console.log('\n=== 修改 run_time 表结构 ===');
    await conn.execute(`ALTER TABLE run_time DROP FOREIGN KEY run_time_ibfk_1`);
    console.log('✓ 删除外键约束 run_time_ibfk_1 成功');
    
    await conn.execute(`ALTER TABLE run_time DROP FOREIGN KEY run_time_ibfk_2`);
    console.log('✓ 删除外键约束 run_time_ibfk_2 成功');

    await conn.execute(`ALTER TABLE run_time DROP PRIMARY KEY`);
    console.log('✓ 删除原主键成功');

    await conn.execute(`ALTER TABLE run_time ADD COLUMN id INT AUTO_INCREMENT PRIMARY KEY FIRST`);
    console.log('✓ 添加自增ID主键成功');

    await conn.execute(`ALTER TABLE run_time ADD UNIQUE INDEX idx_train_station (train_id, station_id)`);
    console.log('✓ 添加唯一索引成功');

    await conn.execute(`ALTER TABLE run_time ADD CONSTRAINT run_time_ibfk_1 FOREIGN KEY (train_id) REFERENCES train(train_id)`);
    console.log('✓ 添加外键约束 run_time_ibfk_1 成功');

    await conn.execute(`ALTER TABLE run_time ADD CONSTRAINT run_time_ibfk_2 FOREIGN KEY (station_id) REFERENCES station(station_id)`);
    console.log('✓ 添加外键约束 run_time_ibfk_2 成功');

    console.log('\n=== 修改 prediction_features 表结构 ===');
    await conn.execute(`ALTER TABLE prediction_features DROP FOREIGN KEY prediction_features_ibfk_1`);
    console.log('✓ 删除外键约束 prediction_features_ibfk_1 成功');
    
    await conn.execute(`ALTER TABLE prediction_features DROP FOREIGN KEY prediction_features_ibfk_2`);
    console.log('✓ 删除外键约束 prediction_features_ibfk_2 成功');

    await conn.execute(`ALTER TABLE prediction_features DROP PRIMARY KEY`);
    console.log('✓ 删除原主键成功');

    await conn.execute(`ALTER TABLE prediction_features ADD COLUMN id INT AUTO_INCREMENT PRIMARY KEY FIRST`);
    console.log('✓ 添加自增ID主键成功');

    await conn.execute(`ALTER TABLE prediction_features ADD UNIQUE INDEX idx_train_station (train_id, station_id)`);
    console.log('✓ 添加唯一索引成功');

    await conn.execute(`ALTER TABLE prediction_features ADD CONSTRAINT prediction_features_ibfk_1 FOREIGN KEY (train_id) REFERENCES train(train_id)`);
    console.log('✓ 添加外键约束 prediction_features_ibfk_1 成功');

    await conn.execute(`ALTER TABLE prediction_features ADD CONSTRAINT prediction_features_ibfk_2 FOREIGN KEY (station_id) REFERENCES station(station_id)`);
    console.log('✓ 添加外键约束 prediction_features_ibfk_2 成功');

    console.log('\n=== 修改 prediction_result_time 表结构 ===');
    await conn.execute(`ALTER TABLE prediction_result_time DROP FOREIGN KEY prediction_result_time_ibfk_1`);
    console.log('✓ 删除外键约束 prediction_result_time_ibfk_1 成功');
    
    await conn.execute(`ALTER TABLE prediction_result_time DROP FOREIGN KEY prediction_result_time_ibfk_2`);
    console.log('✓ 删除外键约束 prediction_result_time_ibfk_2 成功');

    await conn.execute(`ALTER TABLE prediction_result_time DROP PRIMARY KEY`);
    console.log('✓ 删除原主键成功');

    await conn.execute(`ALTER TABLE prediction_result_time ADD COLUMN id INT AUTO_INCREMENT PRIMARY KEY FIRST`);
    console.log('✓ 添加自增ID主键成功');

    await conn.execute(`ALTER TABLE prediction_result_time ADD UNIQUE INDEX idx_train_station (train_id, station_id)`);
    console.log('✓ 添加唯一索引成功');

    await conn.execute(`ALTER TABLE prediction_result_time ADD CONSTRAINT prediction_result_time_ibfk_1 FOREIGN KEY (train_id) REFERENCES train(train_id)`);
    console.log('✓ 添加外键约束 prediction_result_time_ibfk_1 成功');

    await conn.execute(`ALTER TABLE prediction_result_time ADD CONSTRAINT prediction_result_time_ibfk_2 FOREIGN KEY (station_id) REFERENCES station(station_id)`);
    console.log('✓ 添加外键约束 prediction_result_time_ibfk_2 成功');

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
    console.log('\n✅ 表结构修改完成！');
  } catch (error) {
    console.error('Error:', error);
  }
})();
