import mysql from 'mysql2/promise';
import fs from 'fs';

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '123456',
      database: 'railway_station'
    });

    console.log('=== 检查数据库中的站点 ===');
    const [dbStations] = await conn.execute('SELECT * FROM station');
    console.log('\n数据库站点:');
    dbStations.forEach(s => {
      console.log(`  ID: ${s.station_id}, 名称: ${s.station_name}, 城市: ${s.city}`);
    });

    console.log('\n=== 检查CSV文件中的站点 ===');
    const csvPath = 'c:\\Users\\白煜恒\\xwechat_files\\wxid_d8qqowbdml4a22_e0ae\\msg\\file\\2026-02\\火车站数据4.csv';
    const csvContent = fs.readFileSync(csvPath, 'utf-8');
    const lines = csvContent.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const dataLines = lines.slice(1);

    const csvStations = new Map();
    for (let i = 0; i < dataLines.length; i++) {
      const line = dataLines[i];
      const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
      const record = {};
      headers.forEach((header, index) => {
        record[header] = values[index] || '';
      });
      const stationName = record['站点名称'];
      const city = record['所在城市'];
      if (stationName && !csvStations.has(stationName)) {
        csvStations.set(stationName, city);
      }
    }

    console.log('\nCSV文件中的站点:');
    let csvStationId = 1;
    csvStations.forEach((city, stationName) => {
      console.log(`  ID: ${csvStationId++}, 名称: ${stationName}, 城市: ${city}`);
    });

    console.log('\n=== 对比站点数据 ===');
    console.log('数据库站点数量:', dbStations.length);
    console.log('CSV站点数量:', csvStations.size);

    const dbStationNames = new Set(dbStations.map(s => s.station_name));
    const csvStationNames = new Set(csvStations.keys());

    const onlyInDb = [...dbStationNames].filter(name => !csvStationNames.has(name));
    const onlyInCsv = [...csvStationNames].filter(name => !dbStationNames.has(name));
    const common = [...dbStationNames].filter(name => csvStationNames.has(name));

    console.log('\n只在数据库中的站点:', onlyInDb);
    console.log('\n只在CSV中的站点:', onlyInCsv);
    console.log('\n共有的站点:', common);

    await conn.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
