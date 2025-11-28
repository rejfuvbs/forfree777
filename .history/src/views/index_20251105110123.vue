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
            <div class="stat-number">{{ formatNumber(status.totalVotes) }}</div>
            <div class="stat-label">总投票数</div>
            <div class="stat-trend">
              <span class="trend-up">
                <i class="el-icon-top"></i>
                今日 +{{ status.todayVotes || 0 }}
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
            <div class="stat-number">{{ status.activeTopics || 0 }}</div>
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
            <div class="stat-number">{{ formatNumber(status.totalUsers) }}</div>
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
            <div class="stat-number">{{ status.avgVotesPerTopic || 0 }}</div>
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
            <div v-if="chartData.trend.labels.length > 0 && chartData.trend.votes.some(v => v > 0)" 
                 ref="trendChart" 
                 style="width: 100%; height: 300px;">
            </div>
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
              <el-table-column prop="user_name" label="用户" width="100">
                <template #default="scope">
                  <span class="user-id">{{ scope.row.user_name }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="topic_title" label="投票主题" min-width="120">
                <template #default="scope">
                  <span class="topic-name">{{ scope.row.topic_title }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="option_text" label="选择项" min-width="100">
                <template #default="scope">
                  <el-tag size="small" type="info">{{ scope.row.option_text }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="voted_at" label="投票时间" width="140">
                <template #default="scope">
                  <span class="vote-time">{{ formatDateTime(scope.row.voted_at) }}</span>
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
      status: {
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
      topicsList: [],
      optionsList: [],
      chartsInitialized: false // 添加初始化状态标志
    }
  },
  async mounted() {
    try {
      console.log('开始初始化看板数据...')
      
      // 先等待DOM渲染完成
      await this.$nextTick()
      
      // 初始化图表
      await this.initCharts()
      
      // 加载数据
      await this.initData()
      console.log('看板数据初始化完成')
      
      // 每60秒自动刷新数据
      this.refreshTimer = setInterval(() => {
        this.refreshData()
      }, 60000)
    } catch (error) {
      console.error('看板初始化失败:', error)
      this.$message.error('看板初始化失败')
    }
  },
  beforeUnmount() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer)
    }
    
    // 移除resize监听
    window.removeEventListener('resize', this.handleResize)
    
    // 销毁图表实例
    this.destroyCharts()
  },
  methods: {
    // 初始化图表
    async initCharts() {
      try {
        console.log('开始初始化图表...')
        
        // 确保DOM已经渲染
        await this.$nextTick()
        
        // 检查DOM元素是否存在
        if (!this.$refs.trendChart) {
          console.error('趋势图表DOM元素不存在')
          return
        }
        if (!this.$refs.distributionChart) {
          console.error('分布图表DOM元素不存在')
          return
        }
        
        console.log('图表DOM元素:', {
          trendChart: this.$refs.trendChart,
          distributionChart: this.$refs.distributionChart
        })
        
        // 初始化趋势图表
        if (this.$refs.trendChart && !this.trendChart) {
          console.log('创建趋势图表实例...')
          this.trendChart = echarts.init(this.$refs.trendChart)
          console.log('趋势图表实例创建成功:', this.trendChart)
        }
        
        // 初始化分布图表
        if (this.$refs.distributionChart && !this.distributionChart) {
          console.log('创建分布图表实例...')
          this.distributionChart = echarts.init(this.$refs.distributionChart)
          console.log('分布图表实例创建成功:', this.distributionChart)
        }
        
        // 添加窗口resize监听
        window.addEventListener('resize', this.handleResize)
        
        this.chartsInitialized = true
        console.log('图表初始化完成')
        
      } catch (error) {
        console.error('初始化图表失败:', error)
        this.$message.error('图表初始化失败')
      }
    },
    
    // 销毁图表
    destroyCharts() {
      try {
        if (this.trendChart) {
          this.trendChart.dispose()
          this.trendChart = null
          console.log('趋势图表已销毁')
        }
        if (this.distributionChart) {
          this.distributionChart.dispose()
          this.distributionChart = null
          console.log('分布图表已销毁')
        }
      } catch (error) {
        console.error('销毁图表失败:', error)
      }
    },
    
    // 重新初始化图表（如果失败）
    reinitCharts() {
      console.log('重新初始化图表...')
      this.destroyCharts()
      this.initCharts()
    },

    handleResize() {
      try {
        if (this.trendChart) {
          this.trendChart.resize()
        }
        if (this.distributionChart) {
          this.distributionChart.resize()
        }
      } catch (error) {
        console.error('调整图表大小失败:', error)
      }
    },

    async initData() {
      this.loading = true
      try {
        console.log('开始加载所有数据...')
        
        // 按顺序加载
        await this.loadStatus()
        await this.loadOptionsList()
        await this.loadTableData()
        await this.loadChartData()
        
        console.log('所有数据加载完成')
      } catch (error) {
        console.error('初始化数据失败:', error)
        this.$message.error('数据加载失败')
      } finally {
        this.loading = false
      }
    },

    async loadStatus() {
      try {
        console.log('开始加载统计数据...')
        const topicsRes = await listTopics({})
        const recordsRes = await listRecords({})
        
        const topics = topicsRes.rows || []
        const records = recordsRes.rows || []
        
        this.topicsList = topics
        
        this.status = {
          totalVotes: records.length,
          activeTopics: topics.filter(t => t.status === 1).length,
          todayVotes: this.calculateTodayVotes(records),
          totalUsers: new Set(records.map(r => r.user_id)).size,
          avgVotesPerTopic: topics.length > 0 ? Math.round(records.length / topics.length) : 0
        }
        
      } catch (error) {
        console.error('加载统计数据失败:', error)
        this.status = {
          totalVotes: 0,
          activeTopics: 0,
          todayVotes: 0,
          totalUsers: 0,
          avgVotesPerTopic: 0
        }
      }
    },

    async loadOptionsList() {
      try {
        const { listOptions } = await import('@/api/voteoptions/options')
        const optionsRes = await listOptions({ pageSize: 1000 })
        this.optionsList = optionsRes.rows || []
      } catch (error) {
        console.error('加载选项列表失败:', error)
        this.optionsList = []
      }
    },

    async loadChartData() {
      try {
        console.log('开始加载图表数据...')
        const topicsRes = await listTopics({})
        const recordsRes = await listRecords({})
        
        const topics = topicsRes.rows || []
        const records = recordsRes.rows || []
        
        this.generateTrendData(records)
        this.generateDistributionData(topics, records)
        
        console.log('图表数据加载完成，准备渲染')
        
        // 确保图表已初始化后再更新
        if (!this.chartsInitialized) {
          console.log('图表未初始化，重新初始化...')
          await this.initCharts()
        }
        
        // 更新图表
        this.updateAllCharts()
        
      } catch (error) {
        console.error('加载图表数据失败:', error)
        this.chartData.trend = { labels: [], votes: [], users: [] }
        this.chartData.distribution = []
      }
    },

    // 更新所有图表
    updateAllCharts() {
      this.updateTrendChart()
      this.updateDistributionChart()
    },

    updateTrendChart() {
      try {
        console.log('更新趋势图表...', {
          chartInstance: this.trendChart,
          dataLength: this.chartData.trend.labels.length
        })
        
        // 检查图表实例
        if (!this.trendChart) {
          console.warn('趋势图表实例不存在，尝试重新初始化')
          this.reinitCharts()
          return
        }
        
        // 检查数据
        if (!this.chartData.trend.labels || this.chartData.trend.labels.length === 0) {
          console.log('趋势数据为空，显示空状态')
          this.trendChart.clear()
          return
        }
        
        console.log('设置趋势图表选项...')
        
        const option = {
          tooltip: {
            trigger: 'axis',
            formatter: function(params) {
              let result = `${params[0].name}<br/>`
              params.forEach(param => {
                const value = param.value || 0
                result += `${param.seriesName}: ${value}<br/>`
              })
              return result
            }
          },
          legend: {
            data: ['投票数', '参与用户'],
            bottom: 10
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '15%',
            top: '3%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: this.chartData.trend.labels,
            axisLabel: {
              interval: 0,
              rotate: this.trendRange === 'month' ? 45 : 0
            }
          },
          yAxis: {
            type: 'value',
            min: 0
          },
          series: [
            {
              name: '投票数',
              type: 'line',
              data: this.chartData.trend.votes,
              smooth: true,
              lineStyle: { 
                color: '#FF6B9C',
                width: 3 
              },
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
              barWidth: '60%',
              itemStyle: { 
                color: '#4CC9F0',
                borderRadius: [2, 2, 0, 0]
              }
            }
          ]
        }
        
        this.trendChart.setOption(option, true)
        console.log('趋势图表更新成功')
        
      } catch (error) {
        console.error('更新趋势图表失败:', error)
        // 尝试重新初始化
        setTimeout(() => {
          this.reinitCharts()
          this.updateTrendChart()
        }, 1000)
      }
    },

    updateDistributionChart() {
      try {
        console.log('更新分布图表...', {
          chartInstance: this.distributionChart,
          dataLength: this.chartData.distribution.length
        })
        
        // 检查图表实例
        if (!this.distributionChart) {
          console.warn('分布图表实例不存在，尝试重新初始化')
          this.reinitCharts()
          return
        }
        
        // 检查数据
        if (!this.chartData.distribution || this.chartData.distribution.length === 0) {
          console.log('分布数据为空，显示空状态')
          this.distributionChart.clear()
          return
        }
        
        console.log('设置分布图表选项...')
        
        const option = {
          tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} ({d}%)'
          },
          legend: {
            orient: 'vertical',
            right: 10,
            top: 'center',
            type: 'scroll'
          },
          series: [{
            name: '投票分布',
            type: 'pie',
            radius: '70%',
            data: this.chartData.distribution,
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            },
            label: {
              formatter: '{b}: {c} ({d}%)'
            }
          }]
        }
        
        this.distributionChart.setOption(option, true)
        console.log('分布图表更新成功')
        
      } catch (error) {
        console.error('更新分布图表失败:', error)
        // 尝试重新初始化
        setTimeout(() => {
          this.reinitCharts()
          this.updateDistributionChart()
        }, 1000)
      }
    },

    // 其他方法保持不变...
    generateTrendData(records) {
      let dateRange = []
      
      switch(this.trendRange) {
        case 'week':
          dateRange = this.getLastNDays(7)
          break
        case 'month':
          dateRange = this.getLastNDays(30)
          break
        case 'quarter':
          dateRange = this.getLastNMonths(3)
          break
        default:
          dateRange = this.getLastNDays(30)
      }
      
      const dailyVotes = new Array(dateRange.length).fill(0)
      const dailyUsers = new Array(dateRange.length).fill(0)
      const userSetByDay = new Array(dateRange.length).fill().map(() => new Set())
      
      records.forEach(record => {
        const recordDate = new Date(record.voted_at)
        let dateKey = ''
        
        if (this.trendRange === 'quarter') {
          const year = recordDate.getFullYear()
          const month = recordDate.getMonth() + 1
          dateKey = `${year}/${month}`
        } else {
          const year = recordDate.getFullYear()
          const month = recordDate.getMonth() + 1
          const day = recordDate.getDate()
          dateKey = `${year}/${month}/${day}`
        }
        
        const dayIndex = dateRange.findIndex(day => day === dateKey)
        
        if (dayIndex !== -1) {
          dailyVotes[dayIndex]++
          userSetByDay[dayIndex].add(record.user_id)
        }
      })
      
      dailyUsers.forEach((_, index) => {
        dailyUsers[index] = userSetByDay[index].size
      })
      
      const labels = dateRange.map(date => {
        if (this.trendRange === 'quarter') {
          return date.split('/')[1] + '月'
        } else {
          const parts = date.split('/')
          return `${parts[1]}/${parts[2]}`
        }
      })
      
      this.chartData.trend = {
        labels: labels,
        votes: dailyVotes,
        users: dailyUsers
      }
    },

    generateDistributionData(topics, records) {
      this.chartData.distribution = topics
        .map(topic => {
          const topicRecords = records.filter(record => record.topic_id === topic.id)
          return {
            name: topic.title,
            value: topicRecords.length,
            itemStyle: {
              color: this.getRandomColor()
            }
          }
        })
        .filter(item => item.value > 0)
    },

    getOptionText(optionId, topicId) {
      if (!optionId) return '未知选项'
      const option = this.optionsList.find(o => o.id === optionId)
      return option ? (option.optionText || option.content || `选项${optionId}`) : `选项${optionId}`
    },

    calculateTodayVotes(records) {
      const today = new Date().toLocaleDateString()
      return records.filter(record => 
        new Date(record.voted_at).toLocaleDateString() === today
      ).length
    },

    getLastNDays(n) {
      const days = []
      for (let i = n - 1; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        const year = date.getFullYear()
        const month = date.getMonth() + 1
        const day = date.getDate()
        days.push(`${year}/${month}/${day}`)
      }
      return days
    },

    getLastNMonths(n) {
      const months = []
      for (let i = n - 1; i >= 0; i--) {
        const date = new Date()
        date.setMonth(date.getMonth() - i)
        const year = date.getFullYear()
        const month = date.getMonth() + 1
        months.push(`${year}/${month}`)
      }
      return months
    },

    getRandomColor() {
      const colors = ['#FFCAD4', '#B5E5CF', '#BFD7EA', '#C7CEEA', '#F4ACB7', '#9EE493', '#D8E2DC']
      return colors[Math.floor(Math.random() * colors.length)]
    },

    formatNumber(num) {
      return num ? num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") : '0'
    },

    formatDateTime(time) {
      if (!time) return ''
      const date = new Date(time)
      return date.toLocaleString('zh-CN', { 
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).replace(/\//g, '-')
    },

    async refreshData() {
      this.loading = true
      try {
        await Promise.all([
          this.loadStatus(),
          this.loadOptionsList(),
          this.loadChartData(),
          this.loadTableData()
        ])
        this.$message.success('数据已刷新')
      } catch (error) {
        console.error('刷新数据失败:', error)
        this.$message.error('刷新失败')
      } finally {
        this.loading = false
      }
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