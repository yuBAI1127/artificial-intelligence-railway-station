import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

const Station = sequelize.define('Station', {
  stationId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'station_id'
  },
  stationName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'station_name'
  },
  city: {
    type: DataTypes.STRING(50),
    allowNull: false
  }
}, {
  tableName: 'station',
  timestamps: false
})

export default Station
