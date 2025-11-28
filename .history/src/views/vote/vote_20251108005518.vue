<template>
  <div class="dashboard-container">
    <h1>投票数据看板</h1>
    <p class="sub-title">实时监控投票数据与统计分析</p>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-number">{{ status.totalVotes }}</div>
            <div class="stat-label">总投票数</div>
            <div class="stat-today">今日 {{ status.todayVotes }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-number">{{ status.activeTopics }}</div>
            <div class="stat-label">活跃投票</div>
            <div class="stat-sub">进行中</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-number">{{ status.totalUsers }}</div>
            <div class="stat-label">参与用户</div>
            <div class="stat-sub">总参与数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-item">
            <div class="stat-number">{{ status.avgVotesPerTopic }}</div>
            <div class="stat-label">平均票数</div>
            <div class="stat-sub">每主题</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="charts-row">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>投票趋势分析</span>
              <div class="chart-legend">
                <div class="legend-item">
                  <div class="legend-color vote-color"></div>
                  <span>投票数</span>
                </div>
                <div class="legend-item">
                  <div class="legend-color user-color"></div>
                  <span>参与用户</span>
                </div>
              </div>
            </div>
          </template>
          
          <div v-if="trendData.labels && trendData.labels.length > 0 && hasTrendData" class="chart-container">
            <div class="trend-chart">
              <div class="chart-labels">
                <div v-for="(label, index) in trendData.labels" :key="index" class="chart-label">
                  {{ label }}
                </div>
              </div>
              <div class="chart-bars">
                <div v-for="(voteCount, index) in trendData.votes" :key="index" class="bar-container">
                  <div class="bar-group">
                    <div 
                      class="bar vote-bar" 
                      :style="{ height: getBarHeight(voteCount) + 'px' }"
                      :title="'投票数: ' + voteCount"
                    ></div>
                    <div 
                      class="bar user-bar" 
                      :style="{ height: getBarHeight(trendData.users[index]) + 'px' }"
                      :title="'用户数: ' + trendData.users[index]"
                    ></div>
                  </div>
                  <div class="bar-values">
                    <div class="value">{{ voteCount }}</div>
                    <div class="value">{{ trendData.users[index] }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="no-data">
            <div class="empty-state">
              <i class="el-icon-data-analysis empty-icon"></i>
              <p>暂无趋势数据</p>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="chart-header">
              <span>投票主题分布</span>
            </div>
          </template>
          
          <div v-if="distributionData.length > 0" class="chart-container">
            <div class="distribution-chart">
              <div 
                v-for="item in distributionData" 
                :key="item.name"
                class="distribution-item"
                :style="{ borderLeftColor: item.color }"
              >
                <div class="topic-info">
                  <span class="topic-name">{{ item.name }}</span>
                  <span class="topic-votes">{{ item.value }} 票</span>
                </div>
                <div class="progress-bar">
                  <div 
                    class="progress-fill" 
                    :style="{ 
                      width: getDistributionPercent(item.value) + '%',
                      backgroundColor: item.color
                    }"
                  ></div>
                </div>
                <div class="percentage">{{ getDistributionPercent(item.value) }}%</div>
              </div>
            </div>
          </div>
          <div v-else class="no-data">
            <div class="empty-state">
              <i class="el-icon-pie-chart empty-icon"></i>
              <p>暂无分布数据</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 实时数据 -->
    <el-row :gutter="20" class="realtime-row">
      <el-col :span="24">
        <el-card class="realtime-card">
          <template #header>
            <div class="chart-header">
              <span>热门投票主题</span>
              <div class="realtime-info">
                <span class="recent-votes">最近1小时投票: {{ realtimeData.recentVotes }}</span>
              </div>
            </div>
          </template>
          
          <div v-if="realtimeData.hotTopics.length > 0" class="hot-topics">
            <div 
              v-for="topic in realtimeData.hotTopics" 
              :key="topic.id"
              class="hot-topic-item"
            >
              <div class="topic-main">
                <h4 class="topic-title">{{ topic.title }}</h4>
                <p class="topic-desc" v-if="topic.description">{{ topic.description }}</p>
                <div class="topic-stats">
                  <span class="total-votes">总票数: {{ topic.total_votes }}</span>
                  <span class="topic-status" :class="getStatusClass(topic.status)">
                    {{ getStatusText(topic.status) }}
                  </span>
                </div>
              </div>
              <div class="topic-options">
                <div 
                  v-for="option in topic.options.slice(0, 3)" 
                  :key="option.id"
                  class="topic-option"
                >
                  <span class="option-text">{{ option.optionText }}</span>
                  <span class="option-votes">{{ option.voteCount }}票</span>
                </div>
                <div v-if="topic.options.length > 3" class="more-options">
                  +{{ topic.options.length - 3 }}个选项
                </div>
              </div>
            </div>
          </div>
          <div v-else class="no-data">
            <div class="empty-state">
              <i class="el-icon-trophy empty-icon"></i>
              <p>暂无热门主题</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { getStatus, getTrend, getDistribution, getRealtime } from '@/api/vote/status'

export default {
  name: 'Dashboard',
  data() {
    return {
      status: {
        totalVotes: 0,
        activeTopics: 0,
        todayVotes: 0,
        totalUsers: 0,
        avgVotesPerTopic: 0
      },
      trendData: {
        labels: [],
        votes: [],
        users: []
      },
      distributionData: [],
      realtimeData: {
        recentVotes: 0,
        hotTopics: [],
        allOptions: []
      },
      loading: false,
      autoRefresh: null
    }
  },
  computed: {
    hasTrendData() {
      return this.trendData.votes && this.trendData.votes.some(vote => vote > 0) || 
             this.trendData.users && this.trendData.users.some(user => user > 0)
    }
  },
  async mounted() {
    await this.loadDashboardData()
    // 每30秒刷新一次数据
    this.autoRefresh = setInterval(() => {
      this.loadDashboardData()
    }, 30000)
  },
  beforeUnmount() {
    if (this.autoRefresh) {
      clearInterval(this.autoRefresh)
    }
  },
  methods: {
    async loadDashboardData() {
      this.loading = true
      try {
        console.log('开始加载看板数据...')
        
        // 使用更安全的加载方式
        const requests = [
          this.safeApiCall(getStatus),
          this.safeApiCall(getTrend),
          this.safeApiCall(getDistribution),
          this.safeApiCall(getRealtime)
        ]
        
        const [statusRes, trendRes, distributionRes, realtimeRes] = await Promise.all(requests)
        
        console.log('API响应结果:', {
          status: statusRes,
          trend: trendRes,
          distribution: distributionRes,
          realtime: realtimeRes
        })
        
        // 处理统计数据
        if (statusRes && statusRes.code === 200) {
          this.status = statusRes.data || this.getDefaultStatus()
        } else {
          this.status = this.getDefaultStatus()
        }
        
        // 处理趋势数据
        if (trendRes && trendRes.code === 200) {
          this.trendData = trendRes.data || this.getDefaultTrendData()
        } else {
          this.trendData = this.getDefaultTrendData()
        }
        
        // 处理分布数据
        if (distributionRes && distributionRes.code === 200) {
          this.distributionData = distributionRes.data || []
        } else {
          this.distributionData = []
        }
        
        // 处理实时数据
        if (realtimeRes && realtimeRes.code === 200) {
          this.realtimeData = realtimeRes.data || this.getDefaultRealtimeData()
        } else {
          this.realtimeData = this.getDefaultRealtimeData()
        }
        
        console.log('最终数据状态:', {
          status: this.status,
          trend: this.trendData,
          distribution: this.distributionData,
          realtime: this.realtimeData
        })
        
      } catch (error) {
        console.error('加载看板数据失败:', error)
        // 设置默认数据
        this.setDefaultData()
        this.$message.error('数据加载失败，使用默认数据')
      } finally {
        this.loading = false
      }
    },

    // 安全的API调用
    async safeApiCall(apiFunction) {
      try {
        return await apiFunction()
      } catch (error) {
        console.error('API调用失败:', error)
        return null
      }
    },

    // 设置默认数据
    setDefaultData() {
      this.status = this.getDefaultStatus()
      this.trendData = this.getDefaultTrendData()
      this.distributionData = []
      this.realtimeData = this.getDefaultRealtimeData()
    },

    // 获取默认统计数据
    getDefaultStatus() {
      return {
        totalVotes: 0,
        activeTopics: 0,
        todayVotes: 0,
        totalUsers: 0,
        avgVotesPerTopic: 0
      }
    },

    // 获取默认趋势数据
    getDefaultTrendData() {
      // 生成最近7天的默认数据
      const last7Days = this.getLast7Days()
      return {
        labels: last7Days.map(day => {
          const [month, dayNum] = day.split('/')
          return `${month}/${dayNum}`
        }),
        votes: last7Days.map(() => 0),
        users: last7Days.map(() => 0)
      }
    },

    // 获取默认实时数据
    getDefaultRealtimeData() {
      return {
        recentVotes: 0,
        hotTopics: [],
        allOptions: []
      }
    },

    // 获取最近7天日期
    getLast7Days() {
      const days = []
      for (let i = 6; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        const month = date.getMonth() + 1
        const day = date.getDate()
        days.push(`${month}/${day}`)
      }
      return days
    },

    getBarHeight(value) {
      if (!this.trendData.votes || !this.trendData.users) return 0
      const maxValue = Math.max(...this.trendData.votes, ...this.trendData.users, 1)
      return (value / maxValue) * 120
    },

    getDistributionPercent(value) {
      const total = this.distributionData.reduce((sum, item) => sum + (item.value || 0), 0)
      return total > 0 ? Math.round((value / total) * 100) : 0
    },

    getStatusText(status) {
      const statusMap = {
        '1': '进行中',
        '2': '已结束',
        '3': '未开始'
      }
      return statusMap[status] || '未知状态'
    },

    getStatusClass(status) {
      return status === '1' ? 'status-active' : 'status-ended'
    }
  }
}
</script>


<style scoped>
.vote-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 84px);
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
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

.topic-selector {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.current-user {
  font-size: 14px;
  color: #409eff;
  font-weight: 500;
}

.topic-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.topic-title {
  font-weight: 500;
}

.topic-status {
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 4px;
}

.status-active {
  background: #f0f9ff;
  color: #409eff;
}

.status-ended {
  background: #f5f5f5;
  color: #909399;
}

.voting-area {
  margin-top: 20px;
}

.vote-card {
  border-radius: 8px;
}

.topic-description {
  margin-bottom: 20px;
  color: #606266;
  font-size: 14px;
  line-height: 1.5;
}

.options-list {
  margin-bottom: 20px;
}

.option-item {
  display: flex;
  align-items: center;
  padding: 15px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.option-item:hover:not(.disabled) {
  border-color: #409eff;
  background-color: #f0f9ff;
}

.option-item.selected:not(.disabled) {
  border-color: #409eff;
  background-color: #f0f9ff;
}

.option-item.disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.option-radio {
  width: 20px;
  height: 20px;
  border: 2px solid #dcdfe6;
  border-radius: 50%;
  margin-right: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.radio-inner {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #409eff;
  opacity: 0;
  transition: opacity 0.3s;
}

.radio-inner.checked {
  opacity: 1;
}

.option-item.selected .option-radio {
  border-color: #409eff;
}

.option-content {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-right: 15px;
}

.option-text {
  font-weight: 500;
  color: #303133;
}

.option-stats {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
}

.vote-count {
  color: #409eff;
  font-weight: 500;
}

.vote-percent {
  color: #67c23a;
  font-weight: 500;
  min-width: 40px;
}

.vote-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background-color: #f0f0f0;
  border-radius: 0 0 8px 8px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #409eff, #67c23a);
  transition: width 0.5s ease;
}

.vote-actions {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.vote-stats {
  display: flex;
  gap: 20px;
  padding-top: 15px;
  border-top: 1px solid #e0e0e0;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stat-label {
  color: #909399;
  font-size: 14px;
}

.stat-value {
  color: #303133;
  font-weight: 500;
}

.empty-state, .loading-state {
  margin-top: 50px;
}

.debug-info {
  margin-top: 20px;
  padding: 15px;
  background: #f5f5f5;
  border-radius: 4px;
  font-size: 12px;
}

@media (max-width: 768px) {
  .vote-container {
    padding: 15px;
  }
  
  .page-header {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }
  
  .option-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
  
  .vote-actions {
    flex-direction: column;
  }
}
</style>