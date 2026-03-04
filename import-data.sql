-- 开启服务端本地文件导入
SET GLOBAL local_infile = 1;

-- 验证是否开启成功
SHOW VARIABLES LIKE 'local_infile';

-- 切换到目标库
USE railway_station;


-- 创建临时表，字段匹配CSV核心数据（可根据CSV实际列调整）
CREATE TABLE IF NOT EXISTS temp_csv_data (
 station_name VARCHAR(100),
  city VARCHAR(50),
  train_type VARCHAR(20),
  start_station VARCHAR(100),
  end_station VARCHAR(100),
  scheduled_arrival DATETIME,
  actual_arrival DATETIME,
  delay_minutes INT,
 weather_type VARCHAR(20),
  temperature DECIMAL(5,2),
  is_holiday TINYINT,
  time_slot VARCHAR(20),
  realtime_passenger INT,
  security_channels INT,
  has_large_event TINYINT,
  is_delayed TINYINT,
  arrival_id_card_time DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 导入CSV到临时表（请根据实际CSV文件路径修改）
LOAD DATA LOCAL INFILE 'C:/Users/白煜恒/xwechat_files/wxid_d8qqowbdml4a22_e0ae/msg/file/2026-02/火车站数据.csv'
INTO TABLE temp_csv_data
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS;

USE railway_station;
create table user (
  user_id int auto_increment primary key comment '用户id',
  username varchar(50) not null unique comment '用户名',
  password char(32) not null comment '密码md5',
  user_type tinyint not null default 1 comment '1普通用户 2管理员',
  phone varchar(20) unique comment '手机号'
) engine=InnoDB default charset=utf8mb4 comment='用户信息表';

-- 2. 站点信息表
create table station (
  station_id int auto_increment primary key comment '站点id',
  station_name varchar(100) not null comment '站点名称',
  city varchar(50) not null comment '所在城市'
) engine=InnoDB default charset=utf8mb4 comment='站点信息表';

-- 3. 车次信息表
create table train (
  train_id int auto_increment primary key comment '车次id',
  train_type varchar(20) not null comment '列车类型',
  start_station varchar(100) not null comment '起点',
  end_station varchar(100) not null comment '终点'
) engine=InnoDB default charset=utf8mb4 comment='车次信息表';

-- 4. 运行时间表
create table run_time (
  train_id int not null comment '车次id',
  station_id int not null comment '站点id',
  scheduled_arrival datetime not null comment '计划到达时间',
  actual_arrival datetime comment '实际到达时间',
  delay_minutes int default 0 comment '延误时长',
  -- 外键约束
  foreign key (train_id) references train(train_id) on delete cascade on update cascade,
  foreign key (station_id) references station(station_id) on delete cascade on update cascade
) engine=InnoDB default charset=utf8mb4 comment='运行时间表';

-- 5. 预测结果表
create table prediction_features (
  train_id int not null comment '车次id',
  station_id int not null comment '站点id',
  weather_type varchar(20) comment '天气类型',
  temperature decimal(5,2) comment '温度',
  is_holiday tinyint default 0 comment '是否节假日 0否 1是',
  time_slot varchar(20) comment '时段（如：早 中 晚）',
  realtime_passenger int default 0 comment '实时客流量',
  security_channels int default 1 comment '安检通道个数',
  has_large_event tinyint default 0 comment '是否有大型活动 0否 1是',
  is_delayed tinyint default 0 comment '是否晚点 0否 1是',
  -- 外键约束
  foreign key (train_id) references train(train_id) on delete cascade on update cascade,
  foreign key (station_id) references station(station_id) on delete cascade on update cascade
) engine=InnoDB default charset=utf8mb4 comment='预测结果表（特征表）';

-- 6. 存放预测结果表
create table prediction_result_time (
  train_id int not null comment '车次id',
  station_id int not null comment '站点id',
  arrival_id_card_time DATETIME not null comment '到站-刷身份证时间',
  -- 外键约束
  foreign key (train_id) references train(train_id) on delete cascade on update cascade,
  foreign key (station_id) references station(station_id) on delete cascade on update cascade
) engine=InnoDB default charset=utf8mb4 comment='存放预测结果表';


USE railway_station;
SET FOREIGN_KEY_CHECKS = 0; -- 临时禁用外键约束


--  插入 站点表
 INSERT IGNORE INTO station (station_name, city)
 SELECT DISTINCT station_name, city FROM temp_csv_data;

 -- 插入 车次表
 INSERT IGNORE INTO train (train_type, start_station, end_station)
 SELECT DISTINCT train_type, start_station, end_station FROM temp_csv_data;

DELETE FROM run_time WHERE train_id = 0 OR station_id = 0;

--插入 运行时间表
INSERT INTO run_time (train_id, station_id, scheduled_arrival, actual_arrival, delay_minutes)
SELECT
    t.train_id,
    s.station_id,
    tc.scheduled_arrival,
    tc.actual_arrival,
    tc.delay_minutes
FROM temp_csv_data tc
INNER JOIN station s ON TRIM(tc.station_name) = TRIM(s.station_name)
INNER JOIN train t ON TRIM(tc.train_type) = TRIM(t.train_type)
                  AND TRIM(tc.start_station) = TRIM(t.start_station)
                  AND TRIM(tc.end_station) = TRIM(t.end_station);

 -- 插入 预测特征表（关联ID）
 INSERT INTO prediction_features (
     train_id,
     station_id,
     weather_type,
     temperature,
     is_holiday,
     time_slot,
     realtime_passenger,
     security_channels,
     has_large_event,
     is_delayed
 )
 SELECT
     t.train_id,
     s.station_id,
     ti.weather_type,
     ti.temperature,
     ti.is_holiday,
     ti.time_slot,
     ti.realtime_passenger,
     ti.security_channels,
     ti.has_large_event,
     ti.is_delayed
 FROM temp_csv_data ti
 LEFT JOIN station s ON ti.station_name = s.station_name
 LEFT JOIN train t ON ti.train_type = t.train_type
                 AND ti.start_station = t.start_station
                 AND ti.end_station = t.end_station;

--插入 存放结果表
SET FOREIGN_KEY_CHECKS = 0;

-- 清空之前的错误数据
DELETE FROM prediction_result_time WHERE train_id = 0 OR station_id = 0;

-- 重新插入
INSERT INTO prediction_result_time (train_id, station_id, arrival_id_card_time)
SELECT
    t.train_id,
    s.station_id,
    tc.arrival_id_card_time
FROM temp_csv_data tc
INNER JOIN station s ON TRIM(tc.station_name) = TRIM(s.station_name)
INNER JOIN train t ON TRIM(tc.train_type) = TRIM(t.train_type)
                  AND TRIM(tc.start_station) = TRIM(t.start_station)
                  AND TRIM(tc.end_station) = TRIM(t.end_station);
--恢复外键约束
SET FOREIGN_KEY_CHECKS = 1;

 --  清理临时表
 DROP TABLE temp_csv_data;