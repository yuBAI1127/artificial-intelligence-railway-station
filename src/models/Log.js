import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

// 定义日志模型
const Log = sequelize.define('Log', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  action: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '操作类型'
  },
  user: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '操作用户'
  },
  message: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: '操作消息'
  },
  ip: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: '用户IP地址'
  },
  userAgent: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '用户代理'
  }
}, {
  tableName: 'logs',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: false,
  indexes: [
    {
      name: 'idx_action',
      fields: ['action']
    },
    {
      name: 'idx_user',
      fields: ['user']
    },
    {
      name: 'idx_created_at',
      fields: ['createdAt']
    }
  ]
})

// 导出日志模型
export default Log