import fs from 'fs';
import { Sequelize } from 'sequelize';

// 数据库连接配置
const sequelize = new Sequelize('railway_station', 'root', '123456', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false
});

// 解析CSV文件
function parseCSV(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n').filter(line => line.trim());
  
  const headers = lines[0].split(',').map(h => h.trim());
  const data = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    if (values.length === headers.length) {
      const row = {};
      headers.forEach((header, index) => {
        row[header] = values[index] ? values[index].trim() : '';
      });
      data.push(row);
    }
  }
  
  return { headers, data };
}

// 检查时间格式
async function checkTimeFormats() {
  try {
    console.log('开始连接数据库...');
    await sequelize.authenticate();
    console.log('数据库连接成功');

    console.log('开始解析CSV文件...');
    const csvPath = 'C:\\Users\\白煜恒\\xwechat_files\\wxid_d8qqowbdml4a22_e0ae\\msg\\file\\2026-02\\火车站数据4.csv';
    const { headers, data } = parseCSV(csvPath);
    console.log(`CSV文件解析完成，共 ${data.length} 条数据`);

    console.log('检查时间格式...');
    const timeField = '到站——刷身份证的时间';
    let validCount = 0;
    let invalidCount = 0;
    const samples = [];

    data.forEach((row, index) => {
      const timeStr = row[timeField];
      if (timeStr) {
        // 检查时间格式
        const timeRegex = /^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}$/;
        if (timeRegex.test(timeStr)) {
          validCount++;
          if (samples.length < 5) {
            samples.push({ index, time: timeStr });
          }
        } else {
          invalidCount++;
          console.log(`无效时间格式 (行 ${index + 1}): ${timeStr}`);
        }
      }
    });

    console.log(`\n时间格式检查结果:`);
    console.log(`- 有效时间: ${validCount} 条`);
    console.log(`- 无效时间: ${invalidCount} 条`);
    console.log(`\n时间格式样本:`);
    samples.forEach(sample => {
      console.log(`  行 ${sample.index + 1}: ${sample.time}`);
    });

    // 测试数据库插入
    console.log('\n测试数据库插入...');
    const testTime = '2026-02-22 18:08:00';
    const [results] = await sequelize.query(
      'INSERT INTO prediction_result_time (train_id, station_id, arrival_id_card_time) VALUES (?, ?, ?)',
      { replacements: [1, 1, testTime] }
    );
    console.log('测试插入成功');

    // 删除测试数据
    await sequelize.query(
      'DELETE FROM prediction_result_time WHERE train_id = 1 AND station_id = 1 AND arrival_id_card_time = ?',
      { replacements: [testTime] }
    );
    console.log('测试数据已删除');

  } catch (error) {
    console.error('检查失败:', error);
  } finally {
    await sequelize.close();
  }
}

checkTimeFormats();
