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
        <!-- 调试按钮（开发环境使用） -->
        <el-button
          v-if="process.env.NODE_ENV === 'development'"
          type="warning"
          icon="el-icon-warning"
          @click="forceResetVote"
        >
          调试：重置投票
        </el-button>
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
          
          <!-- 调试信息显示 -->
          <div v-if="process.env.NODE_ENV === 'development'" class="debug-info">
            <el-tag type="info">用户ID: {{ getCurrentUserId() }}</el-tag>
            <el-tag type="info">投票状态: {{ hasVoted ? '已投票' : '未投票' }}</el-tag>
          </div>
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
    
    // 当前主题的选项
    currentOptions() {
      if (!this.currentTopic || !this.selectedTopicId) return []
      
      const filteredOptions = this.options.filter(option => {
        const optionTopicId = option.topic_id || option.topicId
        return optionTopicId == this.selectedTopicId
      })
      
      console.log('过滤后的选项:', filteredOptions.map(opt => ({
        id: opt.id,
        topicId: opt.topic_id || opt.topicId,
        optionText: opt.optionText,
        显示文本: this.getOptionText(opt)
      })))
      
      return filteredOptions
    }
  },
  async mounted() {
    console.log('组件挂载开始')
    await this.loadData()
    console.log('组件挂载完成')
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
        await this.setDefaultTopic()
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

    // 加载投票选项
    async loadOptions() {
      try {
        console.log('开始加载投票选项...')
        const response = await listOptions({ 
          pageSize: 1000,
          pageNum: 1
        })
        
        console.log('选项API响应:', response)
        
        if (response && response.code === 200) {
          this.options = response.rows || response.data || []
          
          // 检查数据结构
          if (this.options.length > 0) {
            console.log('第一个选项的完整数据结构:', JSON.parse(JSON.stringify(this.options[0])))
            console.log('所有字段名:', Object.keys(this.options[0]))
            
            // 检查 optionText 字段
            const sampleOption = this.options[0]
            console.log('optionText 字段:', {
              存在: 'optionText' in sampleOption,
              值: sampleOption.optionText,
              类型: typeof sampleOption.optionText
            })
          }
        } else {
          this.options = []
          console.warn('选项API返回异常:', response)
        }
        
        console.log('加载的选项数据:', this.options)
      } catch (error) {
        console.error('加载选项失败:', error)
        this.options = []
        this.$message.error('加载投票选项失败')
      }
    },

    // 加载投票记录 - 添加调试信息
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
          
          // 调试：显示前几条记录的字段结构
          if (this.records.length > 0) {
            console.log('投票记录字段结构示例:', JSON.parse(JSON.stringify(this.records[0])))
            console.log('所有字段名:', Object.keys(this.records[0]))
          }
        } else {
          this.records = []
          console.warn('记录API返回异常:', response)
        }
        
        console.log('加载的记录数据数量:', this.records.length)
      } catch (error) {
        console.error('加载记录失败:', error)
        this.records = []
        this.$message.error('加载投票记录失败')
      }
    },

    // 设置默认主题 - 修复
    async setDefaultTopic() {
      if (this.activeTopics.length > 0) {
        // 确保 selectedTopicId 是有效的数字
        const validTopicId = this.activeTopics[0].id
        this.selectedTopicId = Number(validTopicId)
        console.log('设置默认主题:', this.selectedTopicId, '类型:', typeof this.selectedTopicId)
        
        // 等待下一次DOM更新
        await this.$nextTick()
        this.onTopicChange()
      } else {
        this.selectedTopicId = null
        console.log('没有活跃主题可用')
      }
    },

    // 主题变更处理 - 添加详细调试
    onTopicChange() {
      console.log('=== 主题变更详细调试 ===')
      console.log('selectedTopicId:', this.selectedTopicId, '类型:', typeof this.selectedTopicId)
      console.log('currentTopic:', this.currentTopic)
      console.log('activeTopics:', this.activeTopics)
      
      // 确保 selectedTopicId 有效
      if (!this.selectedTopicId) {
        console.error('selectedTopicId 为 null 或 undefined!')
        if (this.activeTopics.length > 0) {
          this.selectedTopicId = this.activeTopics[0].id
          console.log('已重新设置 selectedTopicId:', this.selectedTopicId)
        }
      }
      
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

    // 提交投票 - 增强调试版本
    async submitVote() {
      if (!this.selectedOptionId || !this.currentTopic || this.currentTopic.status !== 1) {
        this.$message.warning('无法提交投票，请检查投票状态');
        return;
      }

      // 再次检查投票状态
      this.checkIfVoted();
      if (this.hasVoted) {
        this.$message.warning('您已经投过票了，不能重复投票');
        return;
      }

      this.submitting = true;
      try {
        const userId = this.getCurrentUserId();
        
        console.log('=== 提交投票详细调试 ===');
        console.log('投票前检查 - hasVoted:', this.hasVoted);
        console.log('用户ID:', userId);
        console.log('主题ID:', this.selectedTopicId);
        console.log('选项ID:', this.selectedOptionId);

        const voteData = {
          topicId: Number(this.selectedTopicId),
          optionId: Number(this.selectedOptionId),
          userId: Number(userId),
          ipAddress: '127.0.0.1',
          userAgent: navigator.userAgent,
          votedAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
        };

        console.log('提交的完整投票数据:', voteData);

        // 调用投票API
        const result = await submitVote(voteData);
        console.log('投票API响应:', result);

        if (result && result.code === 200) {
          this.$message.success('投票成功！');
          
          // 重新加载所有数据
          await this.loadRecords();
          
          // 重新检查投票状态
          this.checkIfVoted();
          
          // 显示结果
          this.showResults = true;
          
          console.log('投票成功后状态:', {
            hasVoted: this.hasVoted,
            recordsCount: this.records.length
          });
          
        } else {
          throw new Error(result?.msg || '投票失败');
        }
      } catch (error) {
        console.error('投票失败详细错误:', error);
        
        if (error.message && error.message.includes('已经投过票了')) {
          this.$message.error('您已经投过票了，不能重复投票');
          // 重新加载数据并检查状态
          await this.loadRecords();
          this.checkIfVoted();
        } else if (error.response && error.response.data) {
          this.$message.error(error.response.data.message || '投票失败');
        } else {
          this.$message.error(error.message || '投票失败，请重试');
        }
      } finally {
        this.submitting = false;
      }
    },

    // 获取当前用户ID - 修复版本
    getCurrentUserId() {
      try {
        // 方法1：从 localStorage/sessionStorage 获取
        let userInfo = null;
        
        // 尝试从不同存储位置获取用户信息
        const localStorageUser = localStorage.getItem('userInfo');
        const sessionStorageUser = sessionStorage.getItem('userInfo');
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        
        if (localStorageUser) {
          userInfo = JSON.parse(localStorageUser);
        } else if (sessionStorageUser) {
          userInfo = JSON.parse(sessionStorageUser);
        }
        
        console.log('用户信息获取情况:', {
          localStorageUser: !!localStorageUser,
          sessionStorageUser: !!sessionStorageUser,
          token: !!token,
          userInfo: userInfo
        });
        
        // 优先从用户信息中获取userId
        if (userInfo && userInfo.userId) {
          console.log('从用户信息获取userId:', userInfo.userId);
          return Number(userInfo.userId);
        }
        
        // 方法2：从token中解析（如果需要）
        if (token) {
          console.log('找到token，但需要后端验证用户ID');
        }
        
        // 方法3：使用临时用户ID（开发环境）
        // 在实际项目中，这里应该跳转到登录页面
        console.warn('无法获取用户ID，使用临时随机ID');
        const tempUserId = Math.floor(Math.random() * 10000) + 1000;
        console.log('生成的临时用户ID:', tempUserId);
        return tempUserId;
        
      } catch (error) {
        console.error('获取用户ID失败:', error);
        // 返回一个随机ID作为fallback
        const fallbackId = Math.floor(Math.random() * 10000) + 1000;
        console.log('使用fallback用户ID:', fallbackId);
        return fallbackId;
      }
    },

    // 检查当前用户是否已投票 - 增强调试版本
    checkIfVoted() {
      if (!this.selectedTopicId) {
        this.hasVoted = false;
        return;
      }
      
      const userId = this.getCurrentUserId();
      console.log('=== 检查投票状态开始 ===');
      console.log('当前用户ID:', userId, '类型:', typeof userId);
      console.log('当前主题ID:', this.selectedTopicId, '类型:', typeof this.selectedTopicId);
      console.log('总记录数:', this.records.length);
      
      // 显示前几条相关记录用于调试
      const relatedRecords = this.records.filter(record => {
        const recordTopicId = record.topicId || record.topic_id;
        return Number(recordTopicId) === Number(this.selectedTopicId);
      });
      
      console.log('相关主题记录:', relatedRecords);
      
      const userVote = this.records.find(record => {
        const recordTopicId = record.topicId || record.topic_id;
        const recordUserId = record.userId || record.user_id;
        
        const topicMatch = Number(recordTopicId) === Number(this.selectedTopicId);
        const userMatch = Number(recordUserId) === Number(userId);
        
        console.log('检查记录:', {
          记录ID: record.id,
          记录主题ID: recordTopicId,
          记录用户ID: recordUserId,
          当前主题ID: this.selectedTopicId,
          当前用户ID: userId,
          主题匹配: topicMatch,
          用户匹配: userMatch,
          完全匹配: topicMatch && userMatch
        });
        
        return topicMatch && userMatch;
      });
      
      console.log('找到的用户投票记录:', userVote);
      
      this.hasVoted = !!userVote;
      if (userVote) {
        const optionId = userVote.optionId || userVote.option_id;
        this.selectedOptionId = optionId;
        console.log('用户已投票，选择的选项ID:', this.selectedOptionId);
      } else {
        this.selectedOptionId = null;
        console.log('用户未投票，可以正常投票');
      }
      
      console.log('最终投票状态 - hasVoted:', this.hasVoted);
      console.log('=== 检查投票状态结束 ===');
    },

    // 调试方法：强制重置投票状态（临时解决方案）
    forceResetVote() {
      this.hasVoted = false;
      this.selectedOptionId = null;
      console.log('强制重置投票状态完成');
      this.$message.info('投票状态已重置，可以重新投票');
    },

    // 获取选项显示文本
    getOptionText(option) {
      // 直接使用 optionText 字段
      if (option.optionText && typeof option.optionText === 'string') {
        return option.optionText;
      }
      // 备选字段
      return option.option_text || option.text || option.name || option.title || '未知选项';
    },

    // 获取选项得票数 - 修复字段名
    getOptionVoteCount(optionId) {
      const votes = this.records.filter(record => {
        const recordTopicId = record.topicId || record.topic_id;
        const recordOptionId = record.optionId || record.option_id;
        return Number(recordTopicId) === Number(this.selectedTopicId) && 
               Number(recordOptionId) === Number(optionId);
      });
      return votes.length;
    },

    // 获取选项得票百分比
    getOptionPercent(optionId) {
      const totalVotes = this.getTopicTotalVotes();
      if (totalVotes === 0) return 0;
      const optionVotes = this.getOptionVoteCount(optionId);
      const percent = (optionVotes / totalVotes) * 100;
      return Math.round(percent * 100) / 100;
    },

    // 获取当前主题总票数 - 修复字段名
    getTopicTotalVotes() {
      return this.records.filter(record => {
        const recordTopicId = record.topicId || record.topic_id;
        return Number(recordTopicId) === Number(this.selectedTopicId);
      }).length;
    },

    // 获取当前主题唯一投票用户数 - 修复字段名
    getUniqueVoters() {
      const voters = new Set();
      this.records
        .filter(record => {
          const recordTopicId = record.topicId || record.topic_id;
          return Number(recordTopicId) === Number(this.selectedTopicId);
        })
        .forEach(record => {
          const userId = record.userId || record.user_id;
          voters.add(userId);
        });
      return voters.size;
    },

    // 切换结果显示
    toggleResults() {
      this.showResults = !this.showResults;
    },

    // 获取状态样式类
    getStatusClass(status) {
      return status === 1 ? 'status-active' : 'status-ended';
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
  align-items: center;
}

.debug-info {
  display: flex;
  gap: 10px;
  margin-left: auto;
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
    align-items: flex-start;
  }
  
  .debug-info {
    margin-left: 0;
    margin-top: 10px;
  }
}
</style>