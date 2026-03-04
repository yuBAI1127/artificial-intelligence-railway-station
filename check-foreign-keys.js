import mysql from 'mysql2/promise';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    console.log('=== 检查外键约束 ===');
    
    const [runTimeFK] = await conn.execute(`
      SELECT CONSTRAINT_NAME, TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
      WHERE TABLE_SCHEMA = 'railway_station' 
      AND TABLE_NAME = 'run_time'
      AND REFERENCED_TABLE_NAME IS NOT NULL
    `);
    console.log('\nrun_time 表的外键约束:');
    runTimeFK.forEach(fk => {
      console.log(`  ${fk.CONSTRAINT_NAME}: ${fk.COLUMN_NAME} -> ${fk.REFERENCED_TABLE_NAME}.${fk.REFERENCED_COLUMN_NAME}`);
    });

    const [featuresFK] = await conn.execute(`
      SELECT CONSTRAINT_NAME, TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
      WHERE TABLE_SCHEMA = 'railway_station' 
      AND TABLE_NAME = 'prediction_features'
      AND REFERENCED_TABLE_NAME IS NOT NULL
    `);
    console.log('\nprediction_features 表的外键约束:');
    featuresFK.forEach(fk => {
      console.log(`  ${fk.CONSTRAINT_NAME}: ${fk.COLUMN_NAME} -> ${fk.REFERENCED_TABLE_NAME}.${fk.REFERENCED_COLUMN_NAME}`);
    });

    const [resultFK] = await conn.execute(`
      SELECT CONSTRAINT_NAME, TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
      WHERE TABLE_SCHEMA = 'railway_station' 
      AND TABLE_NAME = 'prediction_result_time'
      AND REFERENCED_TABLE_NAME IS NOT NULL
    `);
    console.log('\nprediction_result_time 表的外键约束:');
    resultFK.forEach(fk => {
      console.log(`  ${fk.CONSTRAINT_NAME}: ${fk.COLUMN_NAME} -> ${fk.REFERENCED_TABLE_NAME}.${fk.REFERENCED_COLUMN_NAME}`);
    });

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
