import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

const RunTime = sequelize.define('RunTime', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'id'
  },
  trainId: {
    type: DataTypes.INTEGER,
    field: 'train_id'
  },
  stationId: {
    type: DataTypes.INTEGER,
    field: 'station_id'
  },
  scheduledArrival: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'scheduled_arrival'
  },
  actualArrival: {
    type: DataTypes.DATE,
    field: 'actual_arrival'
  },
  delayMinutes: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'delay_minutes'
  }
}, {
  tableName: 'run_time',
  timestamps: false
})

export default RunTime
