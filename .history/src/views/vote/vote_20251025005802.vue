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
          v-for="topic in activeTopics"
          :key="topic.id"
          :label="topic.title"
          :value="topic.id"
        >
          <div class="topic-option">
            <span class="topic-title">{{ topic.title }}</span>
            <span class="topic-status" :class="getStatusClass(topic.status)">
              {{ topic.status === 1 ? '进行中' : '已结束' }}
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
              {{ currentTopic.status === 1 ? '进行中' : '已结束' }}
            </el-tag>
          </div>
        </template>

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
              <div class="option-text">{{ getOptionText(option) }}</div>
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
            v-if="currentTopic.status === 1"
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
    <div v-else-if="!loading" class="empty-state">
      <el-empty description="暂无投票主题或所有投票已结束"></el-empty>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-state">
      <el-skeleton :rows="5" animated />
    </div>
  </div>
</template>

<script>
import { Button, Select, Option, Card, Tag, Empty, Skeleton } from 'element-ui'
import { listTopics, listOptions, listRecords, submitVote } from '@/api/vote/status'

export default {
  name: 'VotePage',
  components: {
    'el-button': Button,
    'el-select': Select,
    'el-option': Option,
    'el-card': Card,
    'el-tag': Tag,
    'el-empty': Empty,
    'el-skeleton': Skeleton
  },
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
    // 活跃的投票主题（状态为1）
    activeTopics() {
      return this.topics.filter(topic => topic.status === 1)
    },
    
    // 当前选中的主题
    currentTopic() {
      return this.topics.find(topic => topic.id === this.selectedTopicId)
    },
    
    // 当前主题的选项 - 修复过滤逻辑
    currentOptions() {
      if (!this.currentTopic || !this.selectedTopicId) return []
      
      // 详细调试信息
      console.log('=== 选项过滤调试 ===')
      console.log('当前主题ID:', this.selectedTopicId, '类型:', typeof this.selectedTopicId)
      console.log('所有选项数量:', this.options.length)
      
      const filteredOptions = this.options.filter(option => {
        const optionTopicId = option.topic_id || option.topicId
        console.log(`选项 ${option.id}: topic_id=${optionTopicId}, 类型=${typeof optionTopicId}, 匹配=${optionTopicId == this.selectedTopicId}`)
        return optionTopicId == this.selectedTopicId  // 使用宽松相等
      })
      
      console.log('过滤后的选项详情:', filteredOptions.map(opt => ({
        id: opt.id,
        topic_id: opt.topic_id,
        option_text: opt.option_text,
        text: opt.text,
        name: opt.name,
        title: opt.title,
        content: opt.content,
        label: opt.label
      })))
      console.log('===================')
      
      return filteredOptions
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
        // 并行加载以提高性能
        await Promise.all([
          this.loadTopics(),
          this.loadOptions(),
          this.loadRecords()
        ])
        
        console.log('数据加载完成:', {
          主题数量: this.topics.length,
          选项数量: this.options.length,
          记录数量: this.records.length,
          活跃主题: this.activeTopics.length
        })
        
        // 使用 nextTick 确保数据响应
        await this.$nextTick()
        this.setDefaultTopic()
      } catch (error) {
        console.error('加载数据失败:', error)
        this.$message.error('数据加载失败，请检查网络连接')
      } finally {
        this.loading = false
      }
    },

    // 加载投票主题
    async loadTopics() {
      try {
        console.log('开始加载投票主题...')
        const response = await listTopics({ 
          pageSize: 100,
          pageNum: 1
        })
        
        console.log('主题API响应:', response)
        
        if (response && response.code === 200) {
          this.topics = response.rows || response.data || []
        } else {
          this.topics = []
          console.warn('主题API返回异常:', response)
        }
        
        console.log('加载的主题数据:', this.topics)
      } catch (error) {
        console.error('加载主题失败:', error)
        this.topics = []
        this.$message.error('加载投票主题失败')
      }
    },

    // 加载投票选项 - 检查数据结构
    async loadOptions() {
  try {
    console
.log('开始加载投票选项...')
    const response = await listOptions({ 
      pageSize: 1000,
      pageNum: 1
    })
    
    console
.log('选项API响应:', response)
    
    if (response && response.code === 200) {
      this.options = response.rows || response.data || []
      
      // 详细检查数据结构
      if (this.options.length > 0) {
        console
.log('第一个选项的完整数据结构:', JSON.parse(JSON.stringify(this.options[0])))
        console
.log('所有字段名:', Object.keys(this.options[0]))
        
        // 检查所有可能的文本字段
        const sampleOption = this.options[0]
        const allFields = Object.keys(sampleOption)
        console
.log('所有字段:', allFields)
        
        // 检查每个字段的值和类型
        allFields
.forEach(field => {
          console
.log(`字段 "${field}":`, {
            值: sampleOption[field],
            类型: typeof sampleOption[field],
            是否字符串: typeof sampleOption[field] === 'string'
          })
        })
        
        // 特别检查我们尝试的字段
        const attemptedFields = ['option_text', 'text', 'name', 'title', 'content', 'label']
        attemptedFields
.forEach(field => {
          console
.log(`检查字段 "${field}":`, {
            存在: field in sampleOption,
            值: sampleOption[field],
            类型: typeof sampleOption[field]
          })
        })
      }
    } else {
      this.options = []
      console
.warn('选项API返回异常:', response)
    }
    
    console
.log('加载的选项数据:', this.options)
  } catch (error) {
    console
.error('加载选项失败:', error)
    this.options = []
    this.$message.error('加载投票选项失败')
  }
},

    // 加载投票记录
    async loadRecords() {
      try {
        console.log('开始加载投票记录...')
        const response = await listRecords({ 
          pageSize: 10000,
          pageNum: 1
        })
        
        console.log('记录API响应:', response)
        
        if (response && response.code === 200) {
          this.records = response.rows || response.data || []
        } else {
          this.records = []
          console.warn('记录API返回异常:', response)
        }
        
        console.log('加载的记录数据:', this.records)
      } catch (error) {
        console.error('加载记录失败:', error)
        this.records = []
        this.$message.error('加载投票记录失败')
      }
    },

    // 设置默认主题
    setDefaultTopic() {
      if (this.activeTopics.length > 0) {
        // 如果之前没有选择主题，或者之前选择的主题不存在了，选择第一个活跃主题
        if (!this.selectedTopicId || !this.topics.find(t => t.id === this.selectedTopicId)) {
          this.selectedTopicId = this.activeTopics[0].id
          console.log('设置默认主题:', this.selectedTopicId)
        }
        this.$nextTick(() => {
          this.onTopicChange()
        })
      } else {
        this.selectedTopicId = null
        console.log('没有活跃主题可用')
      }
    },

    // 主题变更处理
    onTopicChange() {
      console.log('=== 主题变更调试 ===')
      console.log('主题变更到:', this.selectedTopicId)
      console.log('当前主题:', this.currentTopic)
      console.log('当前主题选项:', this.currentOptions)
      console.log('===================')
      
      this.selectedOptionId = null
      this.showResults = false
      this.checkIfVoted()
    },

    // 选择选项
    selectOption(optionId) {
      if (this.hasVoted || !this.currentTopic || this.currentTopic.status !== 1) {
        console.log('无法选择选项:', { 
          hasVoted: this.hasVoted, 
          当前主题状态: this.currentTopic ? this.currentTopic.status : '无主题' 
        })
        return
      }
      
      console.log('选择选项:', optionId)
      this.selectedOptionId = optionId
    },

    // 提交投票
    async submitVote() {
      if (!this.selectedOptionId || this.hasVoted || !this.currentTopic || this.currentTopic.status !== 1) {
        this.$message.warning('无法提交投票，请检查投票状态')
        return
      }

      this.submitting = true
      try {
        const userId = this.getCurrentUserId()
        console.log('提交投票:', {
          主题ID: this.selectedTopicId,
          选项ID: this.selectedOptionId,
          用户ID: userId
        })

        const voteData = {
          topic_id: this.selectedTopicId,
          option_id: this.selectedOptionId,
          user_id: userId
        }

        const result = await submitVote(voteData)
        console.log('投票API响应:', result)

        if (result && result.code === 200) {
          // 添加新投票到本地记录，避免重新加载整个列表
          this.records.push({
            ...voteData,
            id: Date.now(), // 临时ID，实际应使用接口返回的ID
            create_time: new Date().toISOString()
          })
          
          this.hasVoted = true
          this.showResults = true
          
          this.$message.success('投票成功！')
        } else {
          throw new Error(result?.msg || '投票失败')
        }
      } catch (error) {
        console.error('投票失败:', error)
        this.$message.error(error.message || '投票失败，请重试')
      } finally {
        this.submitting = false
      }
    },

    // 检查当前用户是否已投票
    checkIfVoted() {
      if (!this.selectedTopicId) {
        this.hasVoted = false
        return
      }
      
      const userId = this.getCurrentUserId()
      const userVote = this.records.find(record => 
        Number(record.topic_id) === Number(this.selectedTopicId) && 
        Number(record.user_id) === Number(userId)
      )
      
      console.log('检查投票状态:', { 
        用户ID: userId, 
        当前主题: this.selectedTopicId,
        所有记录数量: this.records.length,
        找到的记录: userVote 
      })
      
      this.hasVoted = !!userVote
      if (userVote) {
        this.selectedOptionId = userVote.option_id
        console.log('用户已投票，选择的选项:', this.selectedOptionId)
      } else {
        this.selectedOptionId = null
        console.log('用户未投票')
      }
    },

    // 获取当前用户ID
    getCurrentUserId() {
      // 这里需要根据你的实际用户系统来获取
      // 临时方案：从localStorage或sessionStorage获取
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || sessionStorage.getItem('userInfo') || '{}')
        if (userInfo && userInfo.userId) {
          return userInfo.userId
        }
        
        // 如果无法获取真实用户ID，使用固定值（仅用于测试）
        console.warn('无法获取用户ID，使用默认值1')
        return 1
      } catch (error) {
        console.error('获取用户ID失败:', error)
        return 1
      }
    },

    // 获取选项显示文本
    getOptionText(option) {
  console
.log('=== 获取选项文本调试 ===')
  console
.log('选项对象:', option)
  console
.log('所有字段:', Object.keys(option))
  
  // 尝试多种可能的字段名
  const possibleFields = ['option_text', 'text', 'name', 'title', 'content', 'label', 'optionText', 'optionName']
  let foundText = '未知选项'
  
  for (const field of possibleFields) {
    if (option[field] && typeof option[field] === 'string') {
      console
.log(`找到字段 "${field}":`, option[field])
      foundText 
= option[field]
      break
    }
  }
  
  // 如果没找到，显示第一个字符串字段
  if (foundText === '未知选项') {
    for (const key in option) {
      if (typeof option[key] === 'string' && key !== 'create_time' && key !== 'update_time') {
        console
.log(`使用字段 "${key}" 作为备选:`, option[key])
        foundText 
= option[key]
        break
      }
    }
  }
  
  console
.log('最终使用的文本:', foundText)
  console
.log('===================')
  return
 foundText
},

    // 获取选项得票数
    getOptionVoteCount(optionId) {
      const votes = this.records.filter(record => 
        Number(record.topic_id) === Number(this.selectedTopicId) && 
        Number(record.option_id) === Number(optionId)
      )
      return votes.length
    },

    // 获取选项得票百分比
    getOptionPercent(optionId) {
      const totalVotes = this.getTopicTotalVotes()
      if (totalVotes === 0) return 0
      const optionVotes = this.getOptionVoteCount(optionId)
      const percent = (optionVotes / totalVotes) * 100
      return Math.round(percent * 100) / 100 // 保留两位小数
    },

    // 获取当前主题总票数
    getTopicTotalVotes() {
      return this.records.filter(record => 
        Number(record.topic_id) === Number(this.selectedTopicId)
      ).length
    },

    // 获取当前主题唯一投票用户数
    getUniqueVoters() {
      const voters = new Set()
      this.records
        .filter(record => Number(record.topic_id) === Number(this.selectedTopicId))
        .forEach(record => voters.add(record.user_id))
      return voters.size
    },

    // 切换结果显示
    toggleResults() {
      this.showResults = !this.showResults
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