import mysql from 'mysql2/promise';

async function completeMergeYuce() {
  let yuceConnection, railwayConnection;
  try {
    // 创建两个独立的连接
    yuceConnection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'yuce'
    });
    
    railwayConnection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });
    
    console.log('数据库连接成功');
    
    // 获取yuce数据库的所有表
    console.log('\n=== 检查 yuce 数据库 ===');
    const [yuceTables] = await yuceConnection.execute('SHOW TABLES');
    const yuceTableNames = yuceTables.map(t => t[Object.keys(t)[0]]);
    console.log('yuce 数据库表:', yuceTableNames);
    
    // 获取railway_station数据库的所有表
    console.log('\n=== 检查 railway_station 数据库 ===');
    const [railwayTables] = await railwayConnection.execute('SHOW TABLES');
    const railwayTableNames = railwayTables.map(t => t[Object.keys(t)[0]]);
    console.log('railway_station 数据库表:', railwayTableNames);
    
    // 合并表结构和数据
    console.log('\n=== 开始完整合并 yuce 数据库 ===');
    await mergeTables(yuceConnection, railwayConnection, yuceTableNames, railwayTableNames);
    
    // 验证合并结果
    console.log('\n=== 验证合并结果 ===');
    await verifyMerge(railwayConnection);
    
  } catch (error) {
    console.error('数据库错误:', error.message);
  } finally {
    if (yuceConnection) {
      await yuceConnection.end();
    }
    if (railwayConnection) {
      await railwayConnection.end();
    }
    console.log('数据库连接已关闭');
  }
}

async function mergeTables(yuceConnection, railwayConnection, yuceTableNames, railwayTableNames) {
  for (const tableName of yuceTableNames) {
    console.log(`\n处理表: ${tableName}`);
    
    if (!railwayTableNames.includes(tableName)) {
      // 表不存在，需要创建表结构
      console.log(`  表 ${tableName} 不存在于 railway_station，需要创建`);
      await createTable(yuceConnection, railwayConnection, tableName);
    }
    
    // 合并数据
    await mergeTableData(yuceConnection, railwayConnection, tableName);
  }
}

async function createTable(yuceConnection, railwayConnection, tableName) {
  try {
    // 获取表结构
    const [columns] = await yuceConnection.execute(`DESCRIBE ${tableName}`);
    
    // 构建CREATE TABLE语句
    let createSQL = `CREATE TABLE ${tableName} (`;
    const columnDefs = [];
    const primaryKeys = [];
    const uniqueKeys = [];
    
    for (const column of columns) {
      let columnDef = `${column.Field} ${column.Type}`;
      if (column.Null === 'NO') {
        columnDef += ' NOT NULL';
      }
      if (column.Default !== null) {
        // 特殊处理timestamp类型的默认值
        if (column.Type.includes('timestamp') && column.Default === 'CURRENT_TIMESTAMP') {
          columnDef += ' DEFAULT CURRENT_TIMESTAMP';
        } else if (column.Type.includes('timestamp') && column.Default.includes('on update')) {
          columnDef += ' DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP';
        } else {
          columnDef += ` DEFAULT '${column.Default}'`;
        }
      } else if (column.Extra && column.Extra.includes('on update')) {
        columnDef += ' DEFAULT CURRENT_TIMESTAMP';
      }
      if (column.Extra && !column.Extra.includes('on update')) {
        columnDef += ` ${column.Extra}`;
      } else if (column.Extra && column.Extra.includes('on update')) {
        columnDef += ` ON UPDATE CURRENT_TIMESTAMP`;
      }
      columnDefs.push(columnDef);
      
      if (column.Key === 'PRI') {
        primaryKeys.push(column.Field);
      } else if (column.Key === 'UNI') {
        uniqueKeys.push(column.Field);
      }
    }
    
    createSQL += columnDefs.join(', ');
    
    if (primaryKeys.length > 0) {
      createSQL += `, PRIMARY KEY (${primaryKeys.join(', ')})`;
    }
    
    for (const uniqueKey of uniqueKeys) {
      createSQL += `, UNIQUE KEY (${uniqueKey})`;
    }
    
    createSQL += ')';
    
    await railwayConnection.execute(createSQL);
    console.log(`  表 ${tableName} 创建成功`);
    
  } catch (error) {
    console.error(`  创建表 ${tableName} 失败:`, error.message);
  }
}

async function mergeTableData(yuceConnection, railwayConnection, tableName) {
  try {
    // 获取yuce表的数据
    const [yuceData] = await yuceConnection.execute(`SELECT * FROM ${tableName}`);
    console.log(`  yuce.${tableName} 数据量: ${yuceData.length}`);
    
    if (yuceData.length === 0) {
      console.log(`  无数据需要合并`);
      return;
    }
    
    // 获取railway表的数据
    const [railwayData] = await railwayConnection.execute(`SELECT * FROM ${tableName}`);
    console.log(`  railway_station.${tableName} 现有数据量: ${railwayData.length}`);
    
    // 获取表结构
    const [columns] = await yuceConnection.execute(`DESCRIBE ${tableName}`);
    const columnNames = columns.map(c => c.Field);
    const primaryKey = columns.find(c => c.Key === 'PRI')?.Field;
    
    // 合并数据
    let mergedCount = 0;
    let skippedCount = 0;
    
    for (const row of yuceData) {
      // 检查是否已存在
      if (primaryKey) {
        const [existing] = await railwayConnection.execute(
          `SELECT * FROM ${tableName} WHERE ${primaryKey} = ?`,
          [row[primaryKey]]
        );
        
        if (existing.length > 0) {
          skippedCount++;
          continue;
        }
      }
      
      // 插入数据
      const values = columnNames.map(col => row[col]);
      const placeholders = columnNames.map(() => '?').join(', ');
      const columnsStr = columnNames.join(', ');
      
      await railwayConnection.execute(
        `INSERT INTO ${tableName} (${columnsStr}) VALUES (${placeholders})`,
        values
      );
      mergedCount++;
    }
    
    console.log(`  合并完成: 新增 ${mergedCount} 条，跳过 ${skippedCount} 条`);
    
  } catch (error) {
    console.error(`  合并表 ${tableName} 数据失败:`, error.message);
  }
}

async function verifyMerge(railwayConnection) {
  try {
    const [tables] = await railwayConnection.execute('SHOW TABLES');
    const tableNames = tables.map(t => t[Object.keys(t)[0]]);
    console.log('\nrailway_station 数据库表:', tableNames);
    
    console.log('\n=== 各表数据量 ===');
    for (const tableName of tableNames) {
      const [count] = await railwayConnection.execute(`SELECT COUNT(*) as count FROM ${tableName}`);
      console.log(`${tableName}: ${count[0].count} 条`);
    }
    
    console.log('\n=== user 表数据 ===');
    const [users] = await railwayConnection.execute('SELECT user_id, username, email, user_type, status FROM user');
    console.log(users);
    
    console.log('\n=== logs 表数据 ===');
    const [logs] = await railwayConnection.execute('SELECT * FROM logs');
    console.log(logs);
    
  } catch (error) {
    console.error('验证失败:', error.message);
  }
}

// 运行脚本
completeMergeYuce();
