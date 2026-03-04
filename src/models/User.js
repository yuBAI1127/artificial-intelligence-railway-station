import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

const User = sequelize.define('User', {
  userId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'user_id'
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  userType: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1,
    field: 'user_type',
    comment: '1普通用户 2管理员'
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive'),
    allowNull: true,
    defaultValue: 'active'
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'createdAt'
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'updatedAt'
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true,
    unique: true
  }
}, {
  tableName: 'user',
  timestamps: false
})

export default User
