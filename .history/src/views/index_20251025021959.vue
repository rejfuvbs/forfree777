<template>
  <div class="dashboard-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">投票数据看板</h1>
        <p class="page-desc">实时监控投票数据与统计分析</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" icon="el-icon-refresh" @click="refreshData">刷新数据</el-button>
        <el-tag type="success">数据同步中</el-tag>
      </div>
    </div>

    <!-- 核心统计指标 -->
    <el-row :gutter="20" class="status-row">
      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <div class="stat-card">
          <div class="stat-icon total-votes">
            <i class="el-icon-tickets"></i>
          </div>
          <div class="stat-content">
            <div class="stat-number">{{ formatNumber(stats.totalVotes) }}</div>
            <div class="stat-label">总投票数</div>
            <div class="stat-trend">
              <span class="trend-up">
                <i class="el-icon-top"></i>
                今日 +{{ stats.todayVotes || 0 }}
              </span>
            </div>
          </div>
        </div>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <div class="stat-card">
          <div class="stat-icon active-topics">
            <i class="el-icon-document"></i>
          </div>
          <div class="stat-content">
            <div class="stat-number">{{ stats.activeTopics || 0 }}</div>
            <div class="stat-label">活跃投票</div>
            <div class="stat-trend">
              <span class="trend-info">
                <i class="el-icon-time"></i>
                进行中
              </span>
            </div>
          </div>
        </div>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <div class="stat-card">
          <div class="stat-icon total-users">
            <i class="el-icon-user"></i>
          </div>
          <div class="stat-content">
            <div class="stat-number">{{ formatNumber(stats.totalUsers) }}</div>
            <div class="stat-label">参与用户</div>
            <div class="stat-trend">
              <span class="trend-up">
                <i class="el-icon-user-solid"></i>
                总参与数
              </span>
            </div>
          </div>
        </div>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6" :lg="6">
        <div class="stat-card">
          <div class="stat-icon avg-votes">
            <i class="el-icon-data-analysis"></i>
          </div>
          <div class="stat-content">
            <div class="stat-number">{{ stats.avgVotesPerTopic || 0 }}</div>
            <div class="stat-label">平均票数</div>
            <div class="stat-trend">
              <span class="trend-info">
                <i class="el-icon-star-off"></i>
                每主题
              </span>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <!-- 投票趋势分析 -->
      <el-col :xs="24" :lg="12">
        <el-card class="chart-card" shadow="hover">
          <template #header>
            <div class="chart-header">
              <span class="chart-title">投票趋势分析</span>
              <div class="chart-actions">
                <el-radio-group v-model="trendRange" size="small" @change="loadChartData">
                  <el-radio-button label="week">本周</el-radio-button>
                  <el-radio-button label="month">本月</el-radio-button>
                  <el-radio-button label="quarter">本季</el-radio-button>
                </el-radio-group>
              </div>
            </div>
          </template>
          <div class="chart-container">
            <div v-if="chartData.trend.labels.length > 0" ref="trendChart" style="width: 100%; height: 300px;"></div>
            <div v-else class="no-data">
              <el-empty description="暂无趋势数据" :image-size="80"></el-empty>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 投票主题分布 -->
      <el-col :xs="24" :lg="12">
        <el-card class="chart-card" shadow="hover">
          <template #header>
            <div class="chart-header">
              <span class="chart-title">投票主题分布</span>
            </div>
          </template>
          <div class="chart-container">
            <div v-if="chartData.distribution.length > 0" ref="distributionChart" style="width: 100%; height: 300px;"></div>
            <div v-else class="no-data">
              <el-empty description="暂无分布数据" :image-size="80"></el-empty>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 数据表格区域 -->
    <el-row :gutter="20" class="data-row">
      <!-- 热门投票主题 -->
      <el-col :xs="24" :lg="12">
        <el-card class="data-card" shadow="hover">
          <template #header>
            <div class="data-header">
              <span class="data-title">热门投票主题</span>
              <el-button type="text" @click="goToTopics">管理投票</el-button>
            </div>
          </template>
          <div class="table-container">
            <el-table :data="tableData.hotTopics" style="width: 100%" height="300">
              <el-table-column type="index" width="50" label="排名">
                <template #default="scope">
                  <span class="rank" :class="`rank-${scope.$index + 1}`">{{ scope.$index + 1 }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="title" label="主题名称" min-width="150">
                <template #default="scope">
                  <span class="topic-title">{{ scope.row.title }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="total_votes" label="票数" width="80" align="center">
                <template #default="scope">
                  <el-tag size="small">{{ scope.row.total_votes }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="80" align="center">
                <template #default="scope">
                  <el-tag :type="scope.row.status === 1 ? 'success' : 'info'" size="small">
                    {{ scope.row.status === 1 ? '进行中' : '已结束' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="80" align="center">
                <template #default="scope">
                  <el-button type="text" size="small" @click="viewTopic(scope.row)">查看</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>
      </el-col>

      <!-- 最新投票记录 -->
      <el-col :xs="24" :lg="12">
        <el-card class="data-card" shadow="hover">
          <template #header>
            <div class="data-header">
              <span class="data-title">最新投票记录</span>
              <el-button type="text" @click="goToRecords">查看全部</el-button>
            </div>
          </template>
          <div class="table-container">
            <el-table :data="tableData.recentRecords" style="width: 100%" height="300">
              <el-table-column prop="user_id" label="用户" width="100">
                <template #default="scope">
                  <span class="user-id">用户{{ scope.row.user_id }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="topic_title" label="投票主题" min-width="120">
                <template #default="scope">
                  <span class="topic-name">{{ scope.row.topic_title || `主题${scope.row.topic_id}` }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="option_text" label="选择项" min-width="100">
                <template #default="scope">
                  <el-tag size="small" type="info">{{ scope.row.option_text || `选项${scope.row.option_id}` }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="voted_at" label="投票时间" width="120">
                <template #default="scope">
                  <span class="vote-time">{{ formatTime(scope.row.voted_at) }}</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-overlay">
      <div class="loading-content">
        <i class="el-icon-loading"></i>
        <p>数据加载中...</p>
      </div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import { getStatus, getTrend, getDistribution, listTopics, listRecords } from '@/api/vote/status'

export default {
  name: 'VoteDashboard',
  data() {
    return {
      loading: false,
      trendRange: 'month',
      stats: {
        totalVotes: 0,
        activeTopics: 0,
        todayVotes: 0,
        totalUsers: 0,
        avgVotesPerTopic: 0
      },
      chartData: {
        trend: {
          labels: [],
          votes: [],
          users: []
        },
        distribution: []
      },
      tableData: {
        hotTopics: [],
        recentRecords: []
      },
      trendChart: null,
      distributionChart: null,
      refreshTimer: null,
      topicsMap: new Map() // 用于存储主题ID到主题对象的映射
    }
  },
  async mounted() {
    await this.initData()
    this.initCharts()
    
    // 每60秒自动刷新数据
    this.refreshTimer = setInterval(() => {
      this.refreshData()
    }, 60000)
  },
  beforeUnmount() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer)
    }
    if (this.trendChart) {
      this.trendChart.dispose()
    }
    if (this.distributionChart) {
      this.distributionChart.dispose()
    }
  },
  methods: {
    /** 查询投票主题列表 */
    getList() {
      this.loading = true;
      listTopics(this.queryParams).then(response => {
        this.topicsList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    async initData() {
      this.loading = true
      try {
        await Promise.all([
          this.loadStats(),
          this.loadChartData(),
          this.loadTableData()
        ])
      } catch (error) {
        console.error('初始化数据失败:', error)
        this.$message.error('数据加载失败')
      } finally {
        this.loading = false
      }
    },

    async loadStats() {
      try {
        // 获取主题列表计算统计数据
        const topicsRes = await listTopics({})
        const recordsRes = await listRecords({})
        
        const topics = topicsRes.rows || []
        const records = recordsRes.rows || []
        
        // 构建主题映射
        this.topicsMap.clear()
        topics.forEach(topic => {
          this.topicsMap.set(topic.id, topic)
        })
        
        // 计算统计数据
        this.stats = {
          totalVotes: records.length,
          activeTopics: topics.filter(t => t.status === 1).length,
          todayVotes: this.calculateTodayVotes(records),
          totalUsers: new Set(records.map(r => r.user_id)).size,
          avgVotesPerTopic: topics.length > 0 ? Math.round(records.length / topics.length) : 0
        }
      } catch (error) {
        console.error('加载统计数据失败:', error)
      }
    },

    async loadChartData() {
      try {
        const topicsRes = await listTopics({})
        const recordsRes = await listRecords({})
        
        const topics = topicsRes.rows || []
        const records = recordsRes.rows || []
        
        // 生成趋势数据（基于创建时间）
        this.generateTrendData(records)
        
        // 生成分布数据
        this.generateDistributionData(topics, records)
        
        this.$nextTick(() => {
          this.updateCharts()
        })
      } catch (error) {
        console.error('加载图表数据失败:', error)
      }
    },

    async loadTableData() {
      try {
        const topicsRes = await listTopics({})
        const recordsRes = await listRecords({ pageSize: 10 })
        
        // 热门投票主题（按票数排序）
        this.tableData.hotTopics = (topicsRes.rows || [])
          .sort((a, b) => (b.total_votes || 0) - (a.total_votes || 0))
          .slice(0, 8)
        
        // 最新投票记录 - 修复undefined问题
        this.tableData.recentRecords = (recordsRes.rows || [])
          .slice(0, 10)
          .map(record => {
            const topic = this.topicsMap.get(record.topic_id)
            return {
              ...record,
              topic_title: topic ? topic.title : `主题${record.topic_id}`,
              option_text: record.option_text || `选项${record.option_id}`
            }
          })
      } catch (error) {
        console.error('加载表格数据失败:', error)
      }
    },

    generateTrendData(records) {
      // 修复趋势数据生成逻辑
      const last7Days = this.getLast7Days()
      const dailyVotes = new Array(7).fill(0)
      const dailyUsers = new Array(7).fill(0)
      const userSetByDay = new Array(7).fill().map(() => new Set())
      
      records.forEach(record => {
        const recordDate = new Date(record.voted_at).toLocaleDateString()
        const dayIndex = last7Days.findIndex(day => day === recordDate)
        if (dayIndex !== -1) {
          dailyVotes[dayIndex]++
          userSetByDay[dayIndex].add(record.user_id)
        }
      })
      
      // 计算每日独立用户数
      dailyUsers.forEach((_, index) => {
        dailyUsers[index] = userSetByDay[index].size
      })
      
      this.chartData.trend = {
        labels: last7Days.map(day => {
          const date = new Date(day)
          return `${date.getMonth() + 1}/${date.getDate()}`
        }),
        votes: dailyVotes,
        users: dailyUsers
      }
    },

    generateDistributionData(topics, records) {
      this.chartData.distribution = topics.map(topic => {
        const topicRecords = records.filter(record => record.topic_id === topic.id)
        return {
          name: topic.title,
          value: topicRecords.length,
          itemStyle: {
            color: this.getRandomColor()
          }
        }
      }).filter(item => item.value > 0) // 只显示有投票数据的主题
    },

    initCharts() {
      this.$nextTick(() => {
        if (this.$refs.trendChart) {
          this.trendChart = echarts.init(this.$refs.trendChart)
        }
        if (this.$refs.distributionChart) {
          this.distributionChart = echarts.init(this.$refs.distributionChart)
        }
        this.updateCharts()
        
        window.addEventListener('resize', () => {
          this.trendChart?.resize()
          this.distributionChart?.resize()
        })
      })
    },

    updateCharts() {
      this.updateTrendChart()
      this.updateDistributionChart()
    },

    updateTrendChart() {
      if (!this.trendChart) return
      
      const option = {
        tooltip: {
          trigger: 'axis',
          formatter: function(params) {
            let result = `${params[0].axisValue}<br/>`
            params.forEach(param => {
              result += `${param.marker} ${param.seriesName}: ${param.value}<br/>`
            })
            return result
          }
        },
        legend: {
          data: ['投票数', '参与用户']
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: this.chartData.trend.labels,
          axisLabel: {
            rotate: 45
          }
        },
        yAxis: {
          type: 'value',
          min: 0,
          minInterval: 1 // 确保Y轴显示整数
        },
        series: [
          {
            name: '投票数',
            type: 'line',
            data: this.chartData.trend.votes,
            smooth: true,
            lineStyle: { color: '#FF6B9C' },
            itemStyle: { color: '#FF6B9C' },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(255, 107, 156, 0.3)' },
                { offset: 1, color: 'rgba(255, 107, 156, 0.1)' }
              ])
            }
          },
          {
            name: '参与用户',
            type: 'bar',
            data: this.chartData.trend.users,
            itemStyle: { 
              color: '#4A90E2'
            },
            barWidth: '40%'
          }
        ]
      }
      
      this.trendChart.setOption(option)
    },

    updateDistributionChart() {
      if (!this.distributionChart) return
      
      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          right: 10,
          top: 'center',
          type: 'scroll',
          textStyle: {
            fontSize: 10
          }
        },
        series: [{
          name: '投票分布',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderColor: '#fff',
            borderWidth: 2
          },
          label: {
            show: true,
            formatter: '{b}: {c}'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: '14',
              fontWeight: 'bold'
            }
          },
          labelLine: {
            show: true
          },
          data: this.chartData.distribution
        }]
      }
      
      this.distributionChart.setOption(option)
    },

    // 工具方法
    calculateTodayVotes(records) {
      const today = new Date().toLocaleDateString()
      return records.filter(record => 
        new Date(record.voted_at).toLocaleDateString() === today
      ).length
    },

    getLast7Days() {
      const days = []
      for (let i = 6; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        days.push(date.toLocaleDateString())
      }
      return days
    },

    getRandomColor() {
      // 粉蓝马卡龙色系
      const colors = [
        '#FF6B9C', // 粉色
        '#4A90E2', // 蓝色
        '#50C1B7', // 青色
        '#FFA726', // 橙色
        '#7E57C2', // 紫色
        '#43A047', // 绿色
        '#FF5722'  // 红色
      ]
      return colors[Math.floor(Math.random() * colors.length)]
    },

    getTopicTitle(topicId) {
      const topic = this.topicsMap.get(topicId)
      return topic ? topic.title : `主题${topicId}`
    },

    getOptionText(optionId) {
      return `选项${optionId}`
    },

    formatNumber(num) {
      return num ? num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") : '0'
    },

    formatTime(time) {
      if (!time) return ''
      const date = new Date(time)
      return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
    },

    async refreshData() {
      await this.initData()
      this.$message.success('数据已刷新')
    },

    goToTopics() {
      this.$router.push('/votetopics/topics')
    },

    goToRecords() {
      this.$router.push('/voterecords/records')
    },

    viewTopic(topic) {
      this.$router.push(`/votetopics/topics/${topic.id}`)
    }
  }
}
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
  background-color: #f9f7f9;
  min-height: calc(100vh - 84px);
  width: 100%;
  box-sizing: border-box;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  width: 100%;
}

.header-left .page-title {
  font-size: 24px;
  color: #303133;
  margin: 0 0 8px 0;
  font-weight: 600;
}

.header-left .page-desc {
  color: #909399;
  margin: 0;
  font-size: 14px;
}

.status-row {
  margin-bottom: 20px;
  width: 100%;
}

.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  transition: all 0.3s ease;
  height: 120px;
  width: 100%;
  box-sizing: border-box;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 20px 0 rgba(0, 0, 0, 0.15);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  font-size: 24px;
  color: #fff;
  flex-shrink: 0;
}

.stat-icon.total-votes { background: #FFCAD4; }
.stat-icon.active-topics { background: #B5E5CF; }
.stat-icon.total-users { background: #BFD7EA; }
.stat-icon.avg-votes { background: #C7CEEA; }

.stat-content {
  flex: 1;
  min-width: 0;
}

.stat-number {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 5px;
  line-height: 1;
}

.stat-label {
  color: #909399;
  font-size: 14px;
  margin-bottom: 8px;
}

.stat-trend {
  font-size: 12px;
}

.trend-up {
  color: #6A994E;
}

.trend-info {
  color: #909399;
}

.chart-row, .data-row {
  margin-bottom: 20px;
  width: 100%;
}

.chart-card, .data-card {
  border-radius: 8px;
  width: 100%;
  box-sizing: border-box;
}

.chart-header, .data-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.chart-title, .data-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.chart-container, .table-container {
  padding: 10px 0;
  width: 100%;
}

.no-data {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 300px;
  width: 100%;
}

.rank {
  display: inline-block;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #909399;
  color: #fff;
  text-align: center;
  line-height: 24px;
  font-size: 12px;
  font-weight: bold;
}

.rank-1 { background: #F4ACB7; }
.rank-2 { background: #B5E5CF; }
.rank-3 { background: #BFD7EA; }

.topic-title, .topic-name {
  font-weight: 500;
}

.user-id, .vote-time {
  color: #909399;
  font-size: 12px;
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.loading-content {
  text-align: center;
}

.loading-content .el-icon-loading {
  font-size: 40px;
  color: #BFD7EA;
  margin-bottom: 10px;
}

.loading-content p {
  color: #606266;
  margin: 0;
}

/* 确保在全屏模式下布局正常 */
:global(.fullscreen) .dashboard-container {
  padding: 30px;
  min-height: 100vh;
}

:global(.fullscreen) .stat-card {
  height: 140px;
  padding: 25px;
}

:global(.fullscreen) .stat-icon {
  width: 70px;
  height: 70px;
  font-size: 28px;
}

:global(.fullscreen) .stat-number {
  font-size: 32px;
}

:global(.fullscreen) .stat-label {
  font-size: 16px;
}

:global(.fullscreen) .chart-container {
  height: 400px;
}

:global(.fullscreen) .no-data {
  height: 400px;
}

@media (max-width: 768px) {
  .dashboard-container {
    padding: 15px;
  }
  
  .page-header {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }
  
  .stat-card {
    padding: 15px;
    height: 100px;
  }
  
  .stat-icon {
    width: 50px;
    height: 50px;
    font-size: 20px;
  }
  
  .stat-number {
    font-size: 24px;
  }
}
</style>