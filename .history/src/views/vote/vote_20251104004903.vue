<template>
  <div class="vote-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">投票中心</h1>
        <p class="page-desc">参与您感兴趣的投票主题</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" icon="el-icon-refresh" @click="loadData">刷新</el-button>
      </div>
    </div>

    <!-- 投票主题选择 -->
    <el-card class="topic-selector" shadow="hover" v-if="topics.length > 0">
      <template #header>
        <div class="card-header">
          <span>选择投票主题</span>
        </div>
      </template>
      <el-select 
        v-model="selectedTopicId" 
        placeholder="请选择投票主题" 
        style="width: 100%"
        @change="onTopicChange"
      >
        <el-option
          v-for="topic in topics"
          :key="topic.id"
          :label="topic.title"
          :value="topic.id"
        >
          <div class="topic-option">
            <span class="topic-title">{{ topic.title }}</span>
            <span class="topic-status" :class="getStatusClass(topic.status)">
              {{ getStatusText(topic.status) }}
            </span>
          </div>
        </el-option>
      </el-select>
    </el-card>

    <!-- 投票区域 -->
    <div v-if="currentTopic" class="voting-area">
      <el-card class="vote-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <span class="topic-title">{{ currentTopic.title }}</span>
            <el-tag :type="currentTopic.status === 1 ? 'success' : 'info'">
              {{ getStatusText(currentTopic.status) }}
            </el-tag>
          </div>
        </template>

        <div class="topic-description" v-if="currentTopic.description">
          {{ currentTopic.description }}
        </div>

        <!-- 投票选项 -->
        <div class="options-list">
          <div
            v-for="option in currentOptions"
            :key="option.id"
            class="option-item"
            :class="{ 
              selected: selectedOptionId === option.id, 
              disabled: hasVoted || currentTopic.status !== 1 
            }"
            @click="selectOption(option.id)"
          >
            <div class="option-radio">
              <div class="radio-inner" :class="{ checked: selectedOptionId === option.id }"></div>
            </div>
            <div class="option-content">
              <div class="option-text">{{ option.optionText || option.text || '未知选项' }}</div>
              <div v-if="showResults" class="option-stats">
                <div class="vote-count">{{ getOptionVoteCount(option.id) }} 票</div>
                <div class="vote-percent">{{ getOptionPercent(option.id) }}%</div>
              </div>
            </div>
            <div v-if="showResults" class="vote-bar">
              <div 
                class="bar-fill" 
                :style="{ width: getOptionPercent(option.id) + '%' }"
              ></div>
            </div>
          </div>
        </div>

        <!-- 投票操作 -->
        <div class="vote-actions">
          <el-button
            type="primary"
            :disabled="!selectedOptionId || hasVoted || currentTopic.status !== 1"
            @click="submitVote"
            :loading="submitting"
          >
            {{ hasVoted ? '已投票' : '提交投票' }}
          </el-button>
          <el-button
            @click="toggleResults"
          >
            {{ showResults ? '隐藏结果' : '查看结果' }}
          </el-button>
        </div>

        <!-- 投票统计 -->
        <div v-if="showResults" class="vote-stats">
          <div class="stat-item">
            <span class="stat-label">总票数：</span>
            <span class="stat-value">{{ getTopicTotalVotes() }} 票</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">参与人数：</span>
            <span class="stat-value">{{ getUniqueVoters() }} 人</span>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 空状态 -->
    <div v-else-if="!loading && topics.length === 0" class="empty-state">
      <el-empty description="暂无投票主题"></el-empty>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-state">
      <el-skeleton :rows="5" animated />
    </div>

    <!-- 调试信息 -->
    <div v-if="false" class="debug-info">
      <h3>调试信息：</h3>
      <p>主题数量: {{ topics.length }}</p>
      <p>选项数量: {{ options.length }}</p>
      <p>记录数量: {{ records.length }}</p>
      <p>当前主题ID: {{ selectedTopicId }}</p>
      <p>当前选项ID: {{ selectedOptionId }}</p>
      <p>已投票: {{ hasVoted }}</p>
      <p>用户ID: {{ getCurrentUserId() }}</p>
    </div>
  </div>
</template>

<script>
import request from '@/utils/request'
import { listTopics, listOptions, listRecords, submitVote } from '@/api/vote/status'

export default {
  name: 'VotePage',
  data() {
    return {
      // 数据
      topics: [],
      options: [],
      records: [],
      
      // 状态
      selectedTopicId: null,
      selectedOptionId: null,
      hasVoted: false,
      showResults: false,
      loading: false,
      submitting: false
    }
  },
  computed: {
    // 当前选中的主题
    currentTopic() {
      if (!this.selectedTopicId) return null
      return this.topics.find(topic => topic.id == this.selectedTopicId)
    },
    
    // 当前主题的选项
    currentOptions() {
      if (!this.currentTopic) return []
      return this.options.filter(option => {
        return option.topicId == this.selectedTopicId || option.topic_id == this.selectedTopicId
      })
    }
  },
  async mounted() {
    await this.loadData()
  },
  methods: {
    // 加载所有数据
    async loadData() {
  this.loading = true
  try {
    console.log('开始加载数据...')
    
    // 确保顺序加载
    await this.loadTopics()
    await this.loadOptions() 
    await this.loadRecords()
    
    console.log('数据加载完成', {
      topics: this.topics.length,
      options: this.options.length,
      records: this.records.length
    })
    
    // 设置默认主题
    this.setDefaultTopic()
    
  } catch (error) {
    console.error('加载数据失败:', error)
    this.$message.error('数据加载失败')
  } finally {
    this.loading = false
  }
},

setDefaultTopic() {
  if (this.topics.length > 0 && !this.selectedTopicId) {
    this.selectedTopicId = this.topics[0].id
    console.log('设置默认主题ID:', this.selectedTopicId)
    this.onTopicChange()
  }
},

    // 加载投票主题
    async loadTopics() {
      try {
        console.log('加载投票主题...')
        const response = await listTopics({ pageSize: 100 })
        console.log('主题响应:', response)
        
        if (response && response.code === 200) {
          this.topics = response.rows || []
          console.log('加载的主题:', this.topics)
        } else {
          this.topics = []
          console.warn('主题数据异常')
        }
      } catch (error) {
        console.error('加载主题失败:', error)
        this.topics = []
      }
    },

    // 加载投票选项
    async loadOptions() {
      try {
        console.log('加载投票选项...')
        const response = await listOptions({ pageSize: 1000 })
        console.log('选项响应:', response)
        
        if (response && response.code === 200) {
          this.options = response.rows || []
          console.log('加载的选项:', this.options)
        } else {
          this.options = []
          console.warn('选项数据异常')
        }
      } catch (error) {
        console.error('加载选项失败:', error)
        this.options = []
      }
    },

    // 加载投票记录
    async loadRecords() {
      try {
        console.log('加载投票记录...')
        const response = await listRecords({ pageSize: 10000 })
        console.log('记录响应:', response)
        
        if (response && response.code === 200) {
          this.records = response.rows || []
          console.log('加载的记录:', this.records)
        } else {
          this.records = []
          console.warn('记录数据异常')
        }
      } catch (error) {
        console.error('加载记录失败:', error)
        this.records = []
      }
    },

    // 设置默认主题
    setDefaultTopic() {
      if (this.topics.length > 0) {
        this.selectedTopicId = this.topics[0].id
        this.onTopicChange()
      }
    },

    // 主题变更处理
    onTopicChange() {
      console.log('主题变更:', this.selectedTopicId)
      this.selectedOptionId = null
      this.showResults = false
      this.checkIfVoted()
    },

    // 选择选项
    selectOption(optionId) {
      if (this.hasVoted || !this.currentTopic || this.currentTopic.status !== 1) {
        return
      }
      this.selectedOptionId = optionId
    },

  async submitVote() {
  console.log('=== 详细调试信息 ===')
  console.log('selectedTopicId:', this.selectedTopicId)
  console.log('selectedOptionId:', this.selectedOptionId)
  
  if (!this.selectedTopicId || !this.selectedOptionId) {
    this.$message.warning('请先选择投票主题和选项')
    return
  }

  this.submitting = true
  try {
    const userId = this.getCurrentUserId()
    console.log('用户ID:', userId)
    
    // 如果用户ID是临时ID，转换为数字ID
    let finalUserId = userId
    if (typeof userId === 'string' && userId.startsWith('temp_')) {
      // 将临时ID转换为固定数字（避免数据库类型问题）
      finalUserId = 9999 // 或者使用其他固定数字
      console.log('转换临时用户ID:', userId, '->', finalUserId)
    }
    
    const voteData = {
      topic_id: Number(this.selectedTopicId),
      option_id: Number(this.selectedOptionId),
      user_id: finalUserId,
      create_time: new Date().toISOString().replace('T', ' ').substring(0, 19)
    }
    
    console.log('提交的投票数据:', voteData)
    
    // 修复 URL 路径
    const apiUrl = '/voterecords/records' // 正确的路径
    
    console.log('请求URL:', apiUrl)
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(voteData)
    })
    
    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`HTTP error! status: ${response.status}, response: ${errorText}`)
    }
    
    const result = await response.json()
    console.log('API返回结果:', result)
    
    if (result && result.code === 200) {
      this.$message.success('投票成功！')
      await this.loadRecords()
      this.checkIfVoted()
      this.showResults = true
    } else {
      this.$message.error(result?.msg || '投票失败')
    }
    
  } catch (error) {
    console.error('投票错误详情:', error)
    this.$message.error('投票失败: ' + (error.message || '未知错误'))
  } finally {
    this.submitting = false
  }
},

    // 获取当前用户ID - 详细调试版本
getCurrentUserId() {
  try {
    console.log('=== 开始获取用户ID ===')
    
    // 检查所有可能的存储位置
    const storageKeys = [
      'userInfo', 'user', 'userData', 
      'token', 'auth', 'userDetails'
    ]
    
    let userInfo = {}
    
    for (const key of storageKeys) {
      const localData = localStorage.getItem(key)
      const sessionData = sessionStorage.getItem(key)
      
      if (localData) {
        console.log(`在 localStorage.${key} 找到数据:`, localData)
        try {
          userInfo = { ...userInfo, ...JSON.parse(localData) }
        } catch (e) {
          console.log(`localStorage.${key} 不是JSON格式:`, localData)
        }
      }
      
      if (sessionData) {
        console.log(`在 sessionStorage.${key} 找到数据:`, sessionData)
        try {
          userInfo = { ...userInfo, ...JSON.parse(sessionData) }
        } catch (e) {
          console.log(`sessionStorage.${key} 不是JSON格式:`, sessionData)
        }
      }
    }
    
    console.log('合并后的用户信息:', userInfo)
    
    // 尝试不同的用户ID字段名
    const userId = userInfo.userId || userInfo.id || userInfo.user_id || 
                   userInfo.uid || userInfo.userId
    
    console.log('最终提取的用户ID:', userId)
    
    if (userId) {
      const numUserId = Number(userId)
      console.log('数字格式用户ID:', numUserId)
      return numUserId
    }
    
    // 如果还是没有用户ID，创建一个临时用户ID
    console.warn('未找到用户信息，创建临时用户ID')
    let tempUserId = localStorage.getItem('tempUserId')
    if (!tempUserId) {
      tempUserId = 'temp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
      localStorage.setItem('tempUserId', tempUserId)
    }
    console.log('使用临时用户ID:', tempUserId)
    return tempUserId
    
  } catch (error) {
    console.error('获取用户ID失败:', error)
    // 确保即使出错也有一个用户ID
    let tempUserId = localStorage.getItem('tempUserId')
    if (!tempUserId) {
      tempUserId = 'temp_error_' + Date.now()
      localStorage.setItem('tempUserId', tempUserId)
    }
    return tempUserId
  }
},

    // 检查是否已投票 - 修复版本
checkIfVoted() {
  if (!this.selectedTopicId) {
    this.hasVoted = false
    return
  }
  
  const userId = this.getCurrentUserId()
  console.log('检查投票状态:', { topicId: this.selectedTopicId, userId })
  
  const userVote = this.records.find(record => {
    const recordTopicId = record.topicId || record.topic_id
    const recordUserId = record.userId || record.user_id
    
    const topicMatch = Number(recordTopicId) === Number(this.selectedTopicId)
    const userMatch = String(recordUserId) === String(userId)
    
    console.log('投票记录检查:', {
      记录ID: record.id,
      记录主题ID: recordTopicId,
      记录用户ID: recordUserId,
      当前主题ID: this.selectedTopicId,
      当前用户ID: userId,
      主题匹配: topicMatch,
      用户匹配: userMatch
    })
    
    return topicMatch && userMatch
  })
  
  this.hasVoted = !!userVote
  console.log('投票状态结果:', { hasVoted: this.hasVoted, foundVote: userVote })
  
  if (userVote) {
    this.selectedOptionId = userVote.optionId || userVote.option_id
    console.log('已投票选项ID:', this.selectedOptionId)
  }
},

    // 获取选项得票数
    getOptionVoteCount(optionId) {
      return this.records.filter(record => {
        const recordTopicId = record.topicId || record.topic_id
        const recordOptionId = record.optionId || record.option_id
        return recordTopicId == this.selectedTopicId && recordOptionId == optionId
      }).length
    },

    // 获取选项百分比
    getOptionPercent(optionId) {
      const total = this.getTopicTotalVotes()
      if (total === 0) return 0
      const count = this.getOptionVoteCount(optionId)
      return Math.round((count / total) * 100)
    },

    // 获取主题总票数
    getTopicTotalVotes() {
      return this.records.filter(record => {
        const recordTopicId = record.topicId || record.topic_id
        return recordTopicId == this.selectedTopicId
      }).length
    },

    // 获取唯一投票用户数
    getUniqueVoters() {
      const voters = new Set()
      this.records
        .filter(record => {
          const recordTopicId = record.topicId || record.topic_id
          return recordTopicId == this.selectedTopicId
        })
        .forEach(record => {
          const userId = record.userId || record.user_id
          voters.add(userId)
        })
      return voters.size
    },

    // 切换结果显示
    toggleResults() {
      this.showResults = !this.showResults
    },

    // 获取状态文本
    getStatusText(status) {
      const statusMap = {
        1: '进行中',
        2: '已结束',
        0: '未开始'
      }
      return statusMap[status] || '未知状态'
    },

    // 获取状态样式类
    getStatusClass(status) {
      return status === 1 ? 'status-active' : 'status-ended'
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