import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

const PredictionFeatures = sequelize.define('PredictionFeatures', {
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
  weatherType: {
    type: DataTypes.STRING(20),
    field: 'weather_type'
  },
  temperature: {
    type: DataTypes.DECIMAL(5, 2)
  },
  isHoliday: {
    type: DataTypes.TINYINT,
    defaultValue: 0,
    field: 'is_holiday'
  },
  timeSlot: {
    type: DataTypes.STRING(20),
    field: 'time_slot'
  },
  realtimePassenger: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'realtime_passenger'
  },
  securityChannels: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    field: 'security_channels'
  },
  hasLargeEvent: {
    type: DataTypes.TINYINT,
    defaultValue: 0,
    field: 'has_large_event'
  },
  isDelayed: {
    type: DataTypes.TINYINT,
    defaultValue: 0,
    field: 'is_delayed'
  }
}, {
  tableName: 'prediction_features',
  timestamps: false
})

export default PredictionFeatures
