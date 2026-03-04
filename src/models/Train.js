import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

const Train = sequelize.define('Train', {
  trainId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'train_id'
  },
  trainType: {
    type: DataTypes.STRING(20),
    allowNull: false,
    field: 'train_type'
  },
  startStation: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'start_station'
  },
  endStation: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'end_station'
  }
}, {
  tableName: 'train',
  timestamps: false
})

export default Train
