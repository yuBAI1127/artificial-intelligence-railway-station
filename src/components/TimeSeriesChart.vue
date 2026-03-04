<template>
  <div class="time-series-chart">
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script>
import * as echarts from 'echarts'

export default {
  name: 'TimeSeriesChart',
  props: {
    title: {
      type: String,
      default: '时间序列图表'
    },
    xAxisData: {
      type: Array,
      default: () => []
    },
    seriesData: {
      type: Array,
      default: () => []
    },
    height: {
      type: String,
      default: '400px'
    }
  },
  data() {
    return {
      chart: null
    }
  },
  mounted() {
    this.initChart()
  },
  beforeUnmount() {
    if (this.chart) {
      this.chart.dispose()
    }
  },
  watch: {
    xAxisData: {
      handler() {
        this.updateChart()
      },
      deep: true
    },
    seriesData: {
      handler() {
        this.updateChart()
      },
      deep: true
    }
  },
  methods: {
    initChart() {
      this.chart = echarts.init(this.$refs.chartRef)
      this.updateChart()
      
      // 响应式调整
      window.addEventListener('resize', () => {
        if (this.chart) {
          this.chart.resize()
        }
      })
    },
    updateChart() {
      if (!this.chart) return
      
      const option = {
        title: {
          text: this.title
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
            label: {
              backgroundColor: '#6a7985'
            }
          }
        },
        legend: {
          data: this.seriesData.map(item => item.name)
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: [
          {
            type: 'category',
            boundaryGap: false,
            data: this.xAxisData
          }
        ],
        yAxis: [
          {
            type: 'value'
          }
        ],
        series: this.seriesData.map(item => ({
          name: item.name,
          type: 'line',
          stack: 'Total',
          areaStyle: {},
          emphasis: {
            focus: 'series'
          },
          data: item.data,
          smooth: true,
          symbol: 'circle',
          symbolSize: 6
        }))
      }
      
      this.chart.setOption(option)
    },
    // 获取图表实例，用于外部操作
    getChartInstance() {
      return this.chart
    },
    // 导出图表为图片
    exportAsImage() {
      if (this.chart) {
        return this.chart.getDataURL({
          pixelRatio: 2,
          backgroundColor: '#fff'
        })
      }
      return null
    }
  }
}
</script>

<style scoped>
.time-series-chart {
  width: 100%;
}

.chart-container {
  width: 100%;
  height: v-bind(height);
  background-color: #f8f9fa;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>