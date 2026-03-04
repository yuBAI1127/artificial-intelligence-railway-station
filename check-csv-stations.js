import fs from 'fs';

(async () => {
  try {
    const csvPath = 'c:\\Users\\白煜恒\\xwechat_files\\wxid_d8qqowbdml4a22_e0ae\\msg\\file\\2026-02\\火车站数据4.csv';
    const csvContent = fs.readFileSync(csvPath, 'utf-8');
    const lines = csvContent.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const dataLines = lines.slice(1);

    console.log('=== 检查CSV文件中的所有站点 ===');
    
    const stations = new Map();
    const stationCounts = new Map();
    
    for (let i = 0; i < dataLines.length; i++) {
      const line = dataLines[i];
      const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
      const record = {};
      headers.forEach((header, index) => {
        record[header] = values[index] || '';
      });
      
      const stationName = record['站点名称'];
      const city = record['所在城市'];
      
      if (stationName) {
        if (!stations.has(stationName)) {
          stations.set(stationName, city);
        }
        stationCounts.set(stationName, (stationCounts.get(stationName) || 0) + 1);
      }
    }

    console.log('\nCSV文件中的站点（按出现顺序）:');
    let stationId = 1;
    stations.forEach((city, stationName) => {
      const count = stationCounts.get(stationName);
      console.log(`  ID: ${stationId++}, 名称: ${stationName}, 城市: ${city}, 出现次数: ${count}`);
    });

    console.log(`\nCSV文件中总共有 ${stations.size} 个不同的站点`);
  } catch (error) {
    console.error('Error:', error);
  }
})();
