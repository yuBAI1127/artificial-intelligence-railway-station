import { Sequelize } from 'sequelize';

// 数据库连接配置
const sequelize = new Sequelize('railway_station', 'root', '123456', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false
});

// 检查表结构
async function checkTableStructure() {
  try {
    console.log('开始连接数据库...');
    await sequelize.authenticate();
    console.log('数据库连接成功');

    console.log('\n检查 prediction_result_time 表结构:');
    const [results] = await sequelize.query('DESCRIBE prediction_result_time');
    results.forEach(row => {
      console.log(`  ${row.Field}: ${row.Type} ${row.Null} ${row.Key}`);
    });

    console.log('\n检查 run_time 表结构:');
    const [results2] = await sequelize.query('DESCRIBE run_time');
    results2.forEach(row => {
      console.log(`  ${row.Field}: ${row.Type} ${row.Null} ${row.Key}`);
    });

    // 尝试修改表结构
    console.log('\n尝试修改 prediction_result_time 表结构...');
    try {
      await sequelize.query(`
        ALTER TABLE prediction_result_time 
        MODIFY COLUMN arrival_id_card_time DATETIME NOT NULL
      `);
      console.log('表结构修改成功');
    } catch (error) {
      console.log('表结构修改失败或不需要修改:', error.message);
    }

  } catch (error) {
    console.error('检查失败:', error);
  } finally {
    await sequelize.close();
  }
}

checkTableStructure();
