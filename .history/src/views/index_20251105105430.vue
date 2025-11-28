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
      optionsList: []
    }
  },
  async mounted() {
    try {
      console.log('开始初始化看板数据...')
      
      // 先初始化图表实例
      this.initCharts()
      
      // 然后加载数据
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
    if (this.trendChart) {
      this.trendChart.dispose()
      this.trendChart = null
    }
    if (this.distributionChart) {
      this.distributionChart.dispose()
      this.distributionChart = null
    }
  },
  methods: {
    async initData() {
      this.loading = true
      try {
        console.log('开始加载所有数据...')
        
        // 按顺序加载，避免竞态条件
        await this.loadStatus()
        await this.loadOptionsList()
        await this.loadTableData()
        await this.loadChartData()
        
        console.log('所有数据加载完成', this.status, this.tableData)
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
        
        console.log('主题API响应:', topicsRes)
        console.log('记录API响应:', recordsRes)
        
        const topics = topicsRes.rows || []
        const records = recordsRes.rows || []
        
        // 保存主题列表用于后续数据映射
        this.topicsList = topics
        
        // 计算统计数据
        this.status = {
          totalVotes: records.length,
          activeTopics: topics.filter(t => t.status === 1).length,
          todayVotes: this.calculateTodayVotes(records),
          totalUsers: new Set(records.map(r => r.user_id)).size,
          avgVotesPerTopic: topics.length > 0 ? Math.round(records.length / topics.length) : 0
        }
        
        console.log('计算后的统计数据:', this.status)
      } catch (error) {
        console.error('加载统计数据失败:', error)
        // 设置默认值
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
        console.log('加载选项列表:', this.optionsList)
      } catch (error) {
        console.error('加载选项列表失败:', error)
        this.optionsList = []
      }
    },

    async loadChartData() {
      try {
        console.log('开始加载图表数据，时间范围:', this.trendRange)
        const topicsRes = await listTopics({})
        const recordsRes = await listRecords({})
        
        const topics = topicsRes.rows || []
        const records = recordsRes.rows || []
        
        console.log('图表数据 - 主题数量:', topics.length)
        console.log('图表数据 - 记录数量:', records.length)
        
        // 生成趋势数据
        this.generateTrendData(records)
        
        // 生成分布数据
        this.generateDistributionData(topics, records)
        
        console.log('图表数据生成完成，准备更新图表')
        
        // 延迟确保DOM更新完成
        setTimeout(() => {
          this.updateTrendChart()
          this.updateDistributionChart()
        }, 200)
        
      } catch (error) {
        console.error('加载图表数据失败:', error)
        // 设置空数据
        this.chartData.trend = {
          labels: [],
          votes: [],
          users: []
        }
        this.chartData.distribution = []
      }
    },

    async loadTableData() {
      try {
        const topicsRes = await listTopics({})
        const recordsRes = await listRecords({ 
          pageSize: 10,
          pageNum: 1,
          sortField: 'voted_at',
          sortOrder: 'desc'
        })
        
        console.log('主题数据:', topicsRes)
        console.log('记录数据:', recordsRes)
        
        // 热门投票主题（按票数排序）
        this.tableData.hotTopics = (topicsRes.rows || [])
          .sort((a, b) => (b.total_votes || 0) - (a.total_votes || 0))
          .slice(0, 8)
        
        // 确保选项列表已加载
        if (this.optionsList.length === 0) {
          await this.loadOptionsList()
        }
        
        // 最新投票记录
        this.tableData.recentRecords = (recordsRes.rows || [])
          .slice(0, 10)
          .map(record => {
            const topic = this.topicsList.find(t => t.id === record.topicId || t.id === record.topic_id)
            
            return {
              id: record.id,
              user_id: record.userId || record.user_id,
              topic_id: record.topicId || record.topic_id,
              option_id: record.optionId || record.option_id,
              voted_at: record.votedAt || record.voted_at,
              topic_title: topic ? topic.title : `主题${record.topicId || record.topic_id}`,
              option_text: this.getOptionText(record.optionId || record.option_id, record.topicId || record.topic_id),
              user_name: record.userName || `用户${record.userId || record.user_id}`,
              ip_address: record.ipAddress || record.ip_address,
              user_agent: record.userAgent || record.user_agent
            }
          })
          
        console.log('处理后的最新记录:', this.tableData.recentRecords)
      } catch (error) {
        console.error('加载表格数据失败:', error)
        this.tableData.hotTopics = []
        this.tableData.recentRecords = []
      }
    },

    generateTrendData(records) {
      let dateRange = []
      
      // 根据选择的时间范围生成不同的日期数据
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
          // 按月份统计
          const year = recordDate.getFullYear()
          const month = recordDate.getMonth() + 1
          dateKey = `${year}/${month}`
        } else {
          // 按日期统计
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
      
      // 计算每日独立用户数
      dailyUsers.forEach((_, index) => {
        dailyUsers[index] = userSetByDay[index].size
      })
      
      // 生成标签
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
      
      console.log('趋势数据:', this.chartData.trend)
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
        .filter(item => item.value > 0) // 只显示有投票数据的主题
        
      console.log('分布数据:', this.chartData.distribution)
    },

    initCharts() {
      try {
        console.log('开始初始化图表...')
        
        this.$nextTick(() => {
          setTimeout(() => {
            if (this.$refs.trendChart && !this.trendChart) {
              console.log('初始化趋势图表...')
              this.trendChart = echarts.init(this.$refs.trendChart)
              console.log('趋势图表初始化完成')
            }
            if (this.$refs.distributionChart && !this.distributionChart) {
              console.log('初始化分布图表...')
              this.distributionChart = echarts.init(this.$refs.distributionChart)
              console.log('分布图表初始化完成')
            }
            
            // 添加窗口resize监听
            window.addEventListener('resize', this.handleResize)
            
            console.log('图表初始化完成')
          }, 100)
        })
      } catch (error) {
        console.error('初始化图表失败:', error)
      }
    },

    handleResize() {
      try {
        this.trendChart?.resize()
        this.distributionChart?.resize()
      } catch (error) {
        console.error('调整图表大小失败:', error)
      }
    },

    updateTrendChart() {
      try {
        console.log('开始更新趋势图表...')
        
        // 如果图表实例不存在，尝试重新初始化
        if (!this.trendChart && this.$refs.trendChart) {
          console.log('重新初始化趋势图表...')
          this.trendChart = echarts.init(this.$refs.trendChart)
        }
        
        if (!this.trendChart) {
          console.warn('趋势图表实例未初始化')
          return
        }
        
        if (this.chartData.trend.labels.length === 0) {
          console.log('趋势数据为空，跳过更新')
          return
        }
        
        console.log('更新趋势图表数据:', this.chartData.trend)
        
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
              itemStyle: { 
                color: '#FF6B9C'
              },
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
        
        this.trendChart.setOption(option, true) // true表示不合并选项
        console.log('趋势图表更新完成')
      } catch (error) {
        console.error('更新趋势图表失败:', error)
      }
    },

    updateDistributionChart() {
      try {
        console.log('开始更新分布图表...')
        
        // 如果图表实例不存在，尝试重新初始化
        if (!this.distributionChart && this.$refs.distributionChart) {
          console.log('重新初始化分布图表...')
          this.distributionChart = echarts.init(this.$refs.distributionChart)
        }
        
        if (!this.distributionChart) {
          console.warn('分布图表实例未初始化')
          return
        }
        
        if (this.chartData.distribution.length === 0) {
          console.log('分布数据为空，跳过更新')
          return
        }
        
        console.log('更新分布图表数据:', this.chartData.distribution)
        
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
        console.log('分布图表更新完成')
      } catch (error) {
        console.error('更新分布图表失败:', error)
      }
    },

    getOptionText(optionId, topicId) {
      if (!optionId) return '未知选项'
      
      const option = this.optionsList.find(o => o.id === optionId)
      
      if (option) {
        return option.optionText || option.content || `选项${optionId}`
      }
      
      return `选项${optionId}`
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
      const colors = [
        '#FFCAD4',
        '#B5E5CF',
        '#BFD7EA',
        '#C7CEEA',
        '#F4ACB7',
        '#9EE493',
        '#D8E2DC'
      ]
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