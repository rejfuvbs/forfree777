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
        <el-button 
          v-if="hasVoted" 
          type="warning" 
          @click="forceRevote"
          style="margin-left: 10px;"
        >
          重新投票
        </el-button>
      </div>
    </div>

    <!-- 用户信息提示 -->
    <el-alert
      v-if="userInfoNotice"
      :title="userInfoNotice.title"
      :type="userInfoNotice.type"
      :description="userInfoNotice.description"
      show-icon
      :closable="false"
      style="margin-bottom: 20px;"
    >
    </el-alert>

    <!-- 投票主题选择 -->
    <el-card class="topic-selector" shadow="hover" v-if="topics.length > 0">
      <template #header>
        <div class="card-header">
          <span>选择投票主题</span>
          <span class="current-user">当前用户: {{ currentUserName }} (ID: {{ currentUserId }})</span>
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
            :class="getOptionClass(option.id)"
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
          <div class="stat-item">
            <span class="stat-label">当前用户状态：</span>
            <span class="stat-value">{{ hasVoted ? '已投票' : '未投票' }}</span>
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
  </div>
</template>

<script>
import request from '@/utils/request'
import { listTopics, listOptions, listRecords } from '@/api/vote/status'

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
      submitting: false,
      
      // 用户信息
      currentUserId: null,
      currentUserName: '未知用户',
      userInfoNotice: null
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
    // 首先初始化用户信息
    await this.initUserInfo()
    await this.loadData()
  },
  methods: {
    // 初始化用户信息 - 修复版本
    async initUserInfo() {
      try {
        console.log('=== 初始化用户信息 ===')
        
        // 直接从本地存储获取用户信息
        const localUserInfo = this.getUserInfoFromStorage()
        if (localUserInfo) {
          // 确保用户ID是数字
          this.currentUserId = Number(localUserInfo.userId || localUserInfo.id)
          this.currentUserName = localUserInfo.userName || localUserInfo.nickName || '本地用户'
          
          console.log('从本地存储获取用户:', {
            userId: this.currentUserId,
            userName: this.currentUserName,
            原始数据: localUserInfo
          })
        } else {
          // 为小明设置特定的用户ID（根据你的系统中小明的实际ID）
          this.currentUserId = 7  // 根据你的用户列表，小明是用户ID 7
          this.currentUserName = '小明'
          
          console.log('使用小明用户:', {
            userId: this.currentUserId,
            userName: this.currentUserName
          })
        }
        
        this.userInfoNotice = {
          title: '用户信息',
          type: 'info',
          description: `当前用户: ${this.currentUserName} (ID: ${this.currentUserId})`
        }
        
      } catch (error) {
        console.error('初始化用户信息失败:', error)
        // 确保有默认值
        this.currentUserId = 7  // 小明的用户ID
        this.currentUserName = '小明'
      }
    },

    // 从存储中获取用户信息
    getUserInfoFromStorage() {
      try {
        const storageKeys = ['userInfo', 'user', 'userData', 'userinfo']
        
        for (const key of storageKeys) {
          // 检查 localStorage
          const localData = localStorage.getItem(key)
          if (localData) {
            try {
              const parsed = JSON.parse(localData)
              if (parsed && (parsed.userId || parsed.id)) {
                console.log(`从 localStorage.${key} 获取用户信息:`, parsed)
                return parsed
              }
            } catch (e) {
              console.log(`localStorage.${key} 解析失败`)
            }
          }
          
          // 检查 sessionStorage
          const sessionData = sessionStorage.getItem(key)
          if (sessionData) {
            try {
              const parsed = JSON.parse(sessionData)
              if (parsed && (parsed.userId || parsed.id)) {
                console.log(`从 sessionStorage.${key} 获取用户信息:`, parsed)
                return parsed
              }
            } catch (e) {
              console.log(`sessionStorage.${key} 解析失败`)
            }
          }
        }
        
        return null
      } catch (error) {
        console.error('获取存储用户信息失败:', error)
        return null
      }
    },

    // 检查投票权限 - 简化版本
    async checkVotePermission() {
      console.log('=== 检查投票权限 ===')
      console.log('当前用户:', this.currentUserName, 'ID:', this.currentUserId)
      
      // 允许所有用户投票
      return true
    },

    // 获取选项的CSS类
    getOptionClass(optionId) {
      const classes = []
      if (this.selectedOptionId === optionId) {
        classes.push('selected')
      }
      if (this.hasVoted || (this.currentTopic && this.currentTopic.status !== 1)) {
        classes.push('disabled')
      }
      return classes
    },

    // 强制重新投票
    forceRevote() {
      this.hasVoted = false
      this.selectedOptionId = null
      this.showResults = false
      
      // 清除本地存储的投票状态
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('vote_status_')) {
          localStorage.removeItem(key)
        }
      })
      
      this.$message.success('已重置投票状态，可以重新投票')
      console.log('强制重新投票，当前状态:', {
        hasVoted: this.hasVoted,
        selectedOptionId: this.selectedOptionId
      })
    },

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

    // 设置默认主题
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
          console.log('加载的记录数量:', this.records.length)
          // 只显示前几条记录用于调试
          console.log('前5条记录:', this.records.slice(0, 5))
        } else {
          this.records = []
          console.warn('记录数据异常')
        }
      } catch (error) {
        console.error('加载记录失败:', error)
        this.records = []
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

    // 提交投票
    async submitVote() {
      if (!this.selectedOptionId) {
        this.$message.warning('请先选择投票选项')
        return
      }

      this.submitting = true
      try {
        // 检查投票权限
        const hasPermission = await this.checkVotePermission()
        if (!hasPermission) {
          this.$message.error('您没有投票权限')
          return
        }

        // 准备投票数据 - 确保所有ID都是数字类型
        const voteData = {
          topicId: Number(this.selectedTopicId),
          optionId: Number(this.selectedOptionId),
          userId: Number(this.currentUserId),
          ipAddress: '127.0.0.1',
          userAgent: navigator.userAgent,
          votedAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
        }

        console.log('提交投票数据:', voteData)

        // 直接调用后端API提交投票
        const response = await request({
          url: '/voterecords/records',
          method: 'post',
          data: voteData
        })

        if (response.code === 200) {
          this.$message.success('投票成功！')
          this.hasVoted = true
          this.showResults = true
          
          // 重新加载记录数据以更新显示
          await this.loadRecords()
          
          // 保存投票状态到本地存储
          this.saveVoteStatus()
        } else {
          throw new Error(response.msg || '投票失败')
        }
        
      } catch (error) {
        console.error('投票错误详情:', error)
        
        // 详细的错误处理
        if (error.response) {
          // 后端返回的错误
          const errorData = error.response.data
          const errorMsg = errorData.msg || errorData.message || error.message
          this.$message.error(`投票失败: ${errorMsg}`)
        } else if (error.code === 400) {
          // 业务逻辑错误
          this.$message.error(error.message || '投票失败')
        } else if (error.message && error.message.includes('Network Error')) {
          // 网络错误
          this.$message.error('网络连接失败，请检查后端服务是否启动')
        } else if (error.message && error.message.includes('timeout')) {
          // 超时错误
          this.$message.error('请求超时，请稍后重试')
        } else {
          // 其他错误
          this.$message.error('投票失败: ' + (error.message || '未知错误'))
        }
      } finally {
        this.submitting = false
      }
    },

    // 保存投票状态到本地存储
    saveVoteStatus() {
      try {
        const status = {
          hasVoted: true,
          topicId: Number(this.selectedTopicId),
          optionId: Number(this.selectedOptionId),
          timestamp: new Date().getTime()
        }
        localStorage.setItem(`vote_status_${this.currentUserId}_${this.selectedTopicId}`, JSON.stringify(status))
      } catch (error) {
        console.error('保存投票状态失败:', error)
      }
    },

    // 检查是否已投票 - 修复版本
    checkIfVoted() {
      if (!this.selectedTopicId) {
        this.hasVoted = false
        return
      }
      
      console.log('=== 详细投票状态检查 ===')
      console.log('当前用户ID:', this.currentUserId, '类型:', typeof this.currentUserId)
      console.log('当前主题ID:', this.selectedTopicId, '类型:', typeof this.selectedTopicId)
      
      // 方法1：检查本地记录 - 使用严格数字比较
      const userVote = this.records.find(record => {
        const recordTopicId = record.topicId || record.topic_id
        const recordUserId = record.userId || record.user_id
        
        console.log('检查投票记录:', {
          记录ID: record.id,
          记录用户ID: recordUserId,
          记录主题ID: recordTopicId,
          当前用户ID: this.currentUserId,
          当前主题ID: this.selectedTopicId,
          用户匹配: Number(recordUserId) === Number(this.currentUserId),
          主题匹配: Number(recordTopicId) === Number(this.selectedTopicId)
        })
        
        // 使用严格的数字比较
        return Number(recordTopicId) === Number(this.selectedTopicId) && 
               Number(recordUserId) === Number(this.currentUserId)
      })
      
      // 方法2：检查本地存储的投票状态
      const localStorageStatus = this.getLocalStorageVoteStatus()
      
      this.hasVoted = !!userVote || (localStorageStatus && localStorageStatus.hasVoted)
      
      console.log('最终投票状态:', {
        hasVoted: this.hasVoted,
        数据库记录: !!userVote,
        本地存储: !!localStorageStatus,
        找到的记录: userVote
      })
      
      if (userVote) {
        this.selectedOptionId = userVote.optionId || userVote.option_id
        console.log('从数据库恢复选项:', this.selectedOptionId)
      } else if (localStorageStatus && localStorageStatus.optionId) {
        this.selectedOptionId = localStorageStatus.optionId
        console.log('从本地存储恢复选项:', this.selectedOptionId)
      }
    },

    // 获取本地存储的投票状态
    getLocalStorageVoteStatus() {
      try {
        const saved = localStorage.getItem(`vote_status_${this.currentUserId}_${this.selectedTopicId}`)
        if (saved) {
          const status = JSON.parse(saved)
          // 检查状态是否过期（比如超过24小时）
          const isExpired = (new Date().getTime() - status.timestamp) > 24 * 60 * 60 * 1000
          return isExpired ? null : status
        }
        return null
      } catch (error) {
        return null
      }
    },

    // 获取选项得票数
    getOptionVoteCount(optionId) {
      return this.records.filter(record => {
        const recordTopicId = record.topicId || record.topic_id
        const recordOptionId = record.optionId || record.option_id
        return Number(recordTopicId) === Number(this.selectedTopicId) && Number(recordOptionId) === Number(optionId)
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
        return Number(recordTopicId) === Number(this.selectedTopicId)
      }).length
    },

    // 获取唯一投票用户数
    getUniqueVoters() {
      const voters = new Set()
      this.records
        .filter(record => {
          const recordTopicId = record.topicId || record.topic_id
          return Number(recordTopicId) === Number(this.selectedTopicId)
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
/* 样式保持不变 */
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