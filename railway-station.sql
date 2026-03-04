CREATE DATABASE railway_station;
use railway_station;


-- 1. 用户信息表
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
  arrival_id_card_time int not null comment '到站-刷身份证时间',
  -- 外键约束
  foreign key (train_id) references train(train_id) on delete cascade on update cascade,
  foreign key (station_id) references station(station_id) on delete cascade on update cascade
) engine=InnoDB default charset=utf8mb4 comment='存放预测结果表';
--插入数据
-- 1 用户
insert into user (username,password,user_type,phone)
values ('user1',md5('123456'),1,'13800001111'),('admin',md5('admin'),2,'13800009999');

-- 2 站点
insert into station (station_name,city)
values ('北京南站','北京'),('上海虹桥站','上海'),('广州南站','广州');

-- 3 车次
insert into train ( train_type, start_station, end_station)
VALUES 
( '火车', '北京南站', '上海虹桥站'),
( '火车', '上海虹桥站', '广州南站'),
( '火车', '广州南站', '北京南站');

-- 4 运行时间（
insert into run_time (train_id, station_id, scheduled_arrival, actual_arrival, delay_minutes)
values
(1, 1, '2026-02-10 08:00:00', '2026-02-10 08:00:00', 0),
(1, 2, '2026-02-10 12:30:15', '2026-02-10 12:32:45', 150),
(2, 2, '2026-02-10 14:00:00', '2026-02-10 14:01:30', 90);
-- 5 预测特征
insert into prediction_features
(train_id,station_id,weather_type,temperature,is_holiday,time_slot,realtime_passenger,security_channels,has_large_event,is_delayed)
values 
(1,1,'晴',10.2,0,'早高峰',1200,6,0,0),
(1,2,'多云',12.5,0,'午间',900,4,0,1);

-- 6 预测结果（秒）
INSERT INTO prediction_result_time (train_id, station_id, arrival_id_card_time)
VALUES 
( 1,1, 600),
(1,2, 720),
( 2,2, 840);
