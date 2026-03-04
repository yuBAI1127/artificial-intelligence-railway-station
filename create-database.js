import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function createDatabaseAndTables() {
  let connection;
  try {
    console.log('正在连接 MySQL 服务器...');
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '123456'
    });

    console.log('MySQL 服务器连接成功！');

    console.log('正在创建数据库 railway_station...');
    await connection.query('CREATE DATABASE IF NOT EXISTS railway_station CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    console.log('数据库创建成功！');

    console.log('正在关闭连接并重新连接到 railway_station 数据库...');
    await connection.end();

    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '123456',
      database: 'railway_station'
    });

    console.log('已连接到 railway_station 数据库！');

    console.log('正在创建 user 表...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS user (
        user_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '用户id',
        username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
        password CHAR(32) NOT NULL COMMENT '密码md5',
        user_type TINYINT NOT NULL DEFAULT 1 COMMENT '1普通用户 2管理员',
        phone VARCHAR(20) UNIQUE COMMENT '手机号'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户信息表'
    `);

    console.log('正在创建 station 表...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS station (
        station_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '站点id',
        station_name VARCHAR(100) NOT NULL COMMENT '站点名称',
        city VARCHAR(50) NOT NULL COMMENT '所在城市'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='站点信息表'
    `);

    console.log('正在创建 train 表...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS train (
        train_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '车次id',
        train_type VARCHAR(20) NOT NULL COMMENT '列车类型',
        start_station VARCHAR(100) NOT NULL COMMENT '起点',
        end_station VARCHAR(100) NOT NULL COMMENT '终点'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='车次信息表'
    `);

    console.log('正在创建 run_time 表...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS run_time (
        train_id INT NOT NULL COMMENT '车次id',
        station_id INT NOT NULL COMMENT '站点id',
        scheduled_arrival DATETIME NOT NULL COMMENT '计划到达时间',
        actual_arrival DATETIME COMMENT '实际到达时间',
        delay_minutes INT DEFAULT 0 COMMENT '延误时长',
        PRIMARY KEY (train_id, station_id),
        FOREIGN KEY (train_id) REFERENCES train(train_id) ON DELETE CASCADE ON UPDATE CASCADE,
        FOREIGN KEY (station_id) REFERENCES station(station_id) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='运行时间表'
    `);

    console.log('正在创建 prediction_features 表...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS prediction_features (
        train_id INT NOT NULL COMMENT '车次id',
        station_id INT NOT NULL COMMENT '站点id',
        weather_type VARCHAR(20) COMMENT '天气类型',
        temperature DECIMAL(5,2) COMMENT '温度',
        is_holiday TINYINT DEFAULT 0 COMMENT '是否节假日 0否 1是',
        time_slot VARCHAR(20) COMMENT '时段（如：早 中 晚）',
        realtime_passenger INT DEFAULT 0 COMMENT '实时客流量',
        security_channels INT DEFAULT 1 COMMENT '安检通道个数',
        has_large_event TINYINT DEFAULT 0 COMMENT '是否有大型活动 0否 1是',
        is_delayed TINYINT DEFAULT 0 COMMENT '是否晚点 0否 1是',
        PRIMARY KEY (train_id, station_id),
        FOREIGN KEY (train_id) REFERENCES train(train_id) ON DELETE CASCADE ON UPDATE CASCADE,
        FOREIGN KEY (station_id) REFERENCES station(station_id) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预测结果表（特征表）'
    `);

    console.log('正在创建 prediction_result_time 表...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS prediction_result_time (
        train_id INT NOT NULL COMMENT '车次id',
        station_id INT NOT NULL COMMENT '站点id',
        arrival_id_card_time INT NOT NULL COMMENT '到站-刷身份证时间',
        PRIMARY KEY (train_id, station_id),
        FOREIGN KEY (train_id) REFERENCES train(train_id) ON DELETE CASCADE ON UPDATE CASCADE,
        FOREIGN KEY (station_id) REFERENCES station(station_id) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='存放预测结果表'
    `);

    console.log('正在插入测试数据...');

    const crypto = await import('crypto');
    const adminPassword = crypto.createHash('md5').update('admin').digest('hex');
    const user1Password = crypto.createHash('md5').update('123456').digest('hex');

    await connection.query(`
      INSERT INTO user (username, password, user_type, phone) VALUES
      ('user1', ?, 1, '13800001111'),
      ('admin', ?, 2, '13800009999')
      ON DUPLICATE KEY UPDATE username=username
    `, [user1Password, adminPassword]);

    await connection.query(`
      INSERT INTO station (station_name, city) VALUES
      ('北京南站', '北京'),
      ('上海虹桥站', '上海'),
      ('广州南站', '广州')
      ON DUPLICATE KEY UPDATE station_name=station_name
    `);

    await connection.query(`
      INSERT INTO train (train_type, start_station, end_station) VALUES
      ('火车', '北京南站', '上海虹桥站'),
      ('火车', '上海虹桥站', '广州南站'),
      ('火车', '广州南站', '北京南站')
      ON DUPLICATE KEY UPDATE train_type=train_type
    `);

    await connection.query(`
      INSERT INTO run_time (train_id, station_id, scheduled_arrival, actual_arrival, delay_minutes) VALUES
      (1, 1, '2026-02-10 08:00:00', '2026-02-10 08:00:00', 0),
      (1, 2, '2026-02-10 12:30:15', '2026-02-10 12:32:45', 150),
      (2, 2, '2026-02-10 14:00:00', '2026-02-10 14:01:30', 90)
      ON DUPLICATE KEY UPDATE scheduled_arrival=scheduled_arrival
    `);

    await connection.query(`
      INSERT INTO prediction_features (train_id, station_id, weather_type, temperature, is_holiday, time_slot, realtime_passenger, security_channels, has_large_event, is_delayed) VALUES
      (1, 1, '晴', 10.2, 0, '早高峰', 1200, 6, 0, 0),
      (1, 2, '多云', 12.5, 0, '午间', 900, 4, 0, 1)
      ON DUPLICATE KEY UPDATE weather_type=weather_type
    `);

    await connection.query(`
      INSERT INTO prediction_result_time (train_id, station_id, arrival_id_card_time) VALUES
      (1, 1, 600),
      (1, 2, 720),
      (2, 2, 840)
      ON DUPLICATE KEY UPDATE arrival_id_card_time=arrival_id_card_time
    `);

    console.log('测试数据插入成功！');

    await connection.end();
    console.log('数据库连接已关闭');
    console.log('========================================');
    console.log('数据库和表结构创建完成！');
    console.log('数据库名称: railway_station');
    console.log('默认管理员账号:');
    console.log('  用户名: admin');
    console.log('  密码: admin');
    console.log('========================================');

  } catch (error) {
    console.error('数据库操作失败:', error);
    if (connection) {
      await connection.end();
    }
  }
}

createDatabaseAndTables();
