import { DataTypes } from 'sequelize'
import { sequelize } from '../config/db.js'

const PredictionResultTime = sequelize.define('PredictionResultTime', {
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
  arrivalIdCardTime: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'arrival_id_card_time'
  }
}, {
  tableName: 'prediction_result_time',
  timestamps: false
})

export default PredictionResultTime
