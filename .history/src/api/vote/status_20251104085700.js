// src/api/vote/status.js
import request from '@/utils/request'

// 提交投票 - 修复版本，确保一个用户只能投一次票
export function submitVote(data) {
  console.log('=== 开始提交投票检查 ===')
  console.log('投票数据:', data)
  
  // 首先检查是否已经投过票
  return request({
    url: '/voterecords/records/list',
    method: 'get',
    params: { 
      pageSize: 10000,
      topicId: data.topicId
    }
  }).then(recordsRes => {
    const records = recordsRes.rows || []
    console.log('获取到的相关记录:', records)
    
    // 检查是否已投票 - 使用正确的字段名
    const existingVote = records.find(record => {
      const recordTopicId = record.topicId || record.topic_id
      const recordUserId = record.userId || record.user_id
      
      console.log('检查记录:', {
        记录ID: record.id,
        记录主题ID: recordTopicId,
        记录用户ID: recordUserId,
        当前主题ID: data.topicId,
        当前用户ID: data.userId,
        是否匹配: Number(recordTopicId) === Number(data.topicId) && Number(recordUserId) === Number(data.userId)
      })
      
      return Number(recordTopicId) === Number(data.topicId) && 
             Number(recordUserId) === Number(data.userId)
    })
    
    if (existingVote) {
      console.log('发现已存在的投票，阻止重复投票')
      return Promise.reject({
        code: 400,
        message: '您已经投过票了，不能重复投票'
      })
    }
    
    console.log('未找到重复投票，允许提交新投票')
    
    // 提交新投票
    const voteData = {
      topicId: Number(data.topicId),
      optionId: Number(data.optionId),
      userId: Number(data.userId),
      ipAddress: data.ipAddress || '127.0.0.1',
      userAgent: data.userAgent || navigator.userAgent,
      votedAt: new Date().toISOString().replace('T', ' ').substring(0, 19)
    }
    
    console.log('提交的投票数据:', voteData)
    
    return request({
      url: '/voterecords/records',
      method: 'post',
      data: voteData
    })
  })
}

// 获取投票统计数据
export function getStatus() {
  return request({
    url: '/votetopics/topics/list',
    method: 'get',
    params: { pageSize: 100 }
  }).then(topicsRes => {
    return request({
      url: '/voterecords/records/list', 
      method: 'get',
      params: { pageSize: 1000 }
    }).then(recordsRes => {
      const topics = topicsRes.rows || []
      const records = recordsRes.rows || []
      
      // 计算今日投票数
      const today = new Date().toLocaleDateString()
      const todayVotes = records.filter(record => {
        const voteDate = record.votedAt ? new Date(record.votedAt).toLocaleDateString() : ''
        return voteDate === today
      }).length
      
      // 计算参与用户数（去重）
      const uniqueUsers = new Set(records.map(r => r.userId).filter(Boolean))
      
      return {
        code: 200,
        message: "成功",
        data: {
          totalVotes: records.length,
          activeTopics: topics.filter(topic => topic.status === 1).length,
          todayVotes: todayVotes,
          totalUsers: uniqueUsers.size,
          avgVotesPerTopic: topics.length > 0 ? Math.round(records.length / topics.length) : 0
        }
      }
    })
  }).catch(error => {
    console.error('获取统计数据失败:', error)
    return Promise.reject(error)
  })
}

// 获取投票趋势数据
export function getTrend(query) {
  return request({
    url: '/voterecords/records/list',
    method: 'get', 
    params: { pageSize: 1000 }
  }).then(recordsRes => {
    const records = recordsRes.rows || []
    
    // 生成最近7天的趋势数据
    const last7Days = getLast7Days()
    const dailyData = {}
    
    // 初始化每天的数据
    last7Days.forEach(day => {
      dailyData[day] = { votes: 0, users: new Set() }
    })
    
    // 统计每天的投票数和独立用户
    records.forEach(record => {
      if (record.votedAt) {
        const recordDate = new Date(record.votedAt).toLocaleDateString()
        if (dailyData[recordDate]) {
          dailyData[recordDate].votes++
          if (record.userId) {
            dailyData[recordDate].users.add(record.userId)
          }
        }
      }
    })
    
    const trendData = {
      months: last7Days.map(day => formatChartDate(day)),
      votes: last7Days.map(day => dailyData[day].votes),
      users: last7Days.map(day => dailyData[day].users.size)
    }
    
    return {
      code: 200,
      message: "成功", 
      data: trendData
    }
  }).catch(error => {
    console.error('获取趋势数据失败:', error)
    return Promise.reject(error)
  })
}

// 获取投票分布数据
export function getDistribution() {
  return Promise.all([
    request({ url: '/votetopics/topics/list', method: 'get', params: { pageSize: 100 } }),
    request({ url: '/voterecords/records/list', method: 'get', params: { pageSize: 1000 } })
  ]).then(([topicsRes, recordsRes]) => {
    const topics = topicsRes.rows || []
    const records = recordsRes.rows || []
    
    const colors = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399', '#B37FEB', '#FF85C0']
    
    const distribution = topics.map((topic, index) => {
      const topicRecords = records.filter(record => 
        Number(record.topicId) === Number(topic.id)
      )
      return {
        name: topic.title || `主题${topic.id}`,
        count: topicRecords.length,
        color: colors[index % colors.length]
      }
    })
    
    return {
      code: 200,
      message: "成功",
      data: distribution
    }
  }).catch(error => {
    console.error('获取分布数据失败:', error)
    return Promise.reject(error)
  })
}

// 获取实时数据
export function getRealtime() {
  return Promise.all([
    request({ url: '/votetopics/topics/list', method: 'get', params: { pageSize: 10 } }),
    request({ url: '/voterecords/records/list', method: 'get', params: { pageSize: 1000 } }),
    request({ url: '/voteoptions/options/list', method: 'get', params: { pageSize: 100 } })
  ]).then(([topicsRes, recordsRes, optionsRes]) => {
    const topics = topicsRes.rows || []
    const records = recordsRes.rows || []
    const options = optionsRes.rows || []
    
    // 计算最近1小时投票数
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)
    const recentVotes = records.filter(record => 
      record.votedAt && new Date(record.votedAt) > oneHourAgo
    ).length
    
    // 获取热门投票主题（按记录数排序）
    const hotTopics = topics.map(topic => {
      const topicRecords = records.filter(record => 
        Number(record.topicId) === Number(topic.id)
      )
      const topicOptions = options.filter(option => 
        Number(option.topicId) === Number(topic.id)
      )
      
      return {
        ...topic,
        total_votes: topicRecords.length,
        options: topicOptions
      }
    }).sort((a, b) => b.total_votes - a.total_votes).slice(0, 5)
    
    return {
      code: 200,
      message: "成功",
      data: {
        recentVotes: recentVotes,
        hotTopics: hotTopics,
        allOptions: options
      }
    }
  }).catch(error => {
    console.error('获取实时数据失败:', error)
    return Promise.reject(error)
  })
}

// 获取投票主题列表
export function listTopics(query) {
  return request({
    url: '/votetopics/topics/list',
    method: 'get',
    params: query
  })
}

// 获取投票记录列表  
export function listRecords(query) {
  return request({
    url: '/voterecords/records/list',
    method: 'get', 
    params: query
  })
}

// 获取投票选项列表
export function listOptions(query) {
  return request({
    url: '/voteoptions/options/list',
    method: 'get',
    params: query
  })
}

// 直接提交投票（不检查重复）
export function directSubmitVote(data) {
  return request({
    url: '/voterecords/records',
    method: 'post',
    data: data
  })
}

// 检查用户是否已投票
export function checkUserVoted(topicId, userId) {
  return request({
    url: '/voterecords/records/list',
    method: 'get',
    params: { 
      pageSize: 1000,
      topicId: topicId,
      userId: userId
    }
  }).then(response => {
    const records = response.rows || []
    const hasVoted = records.some(record => 
      (record.topicId == topicId || record.topic_id == topicId) && 
      (record.userId == userId || record.user_id == userId)
    )
    
    return {
      code: 200,
      message: "成功",
      data: { hasVoted: hasVoted }
    }
  })
}

// 辅助函数：获取最近7天的日期
function getLast7Days() {
  const days = []
  for (let i = 6; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    days.push(date.toLocaleDateString())
  }
  return days
}

// 辅助函数：格式化图表日期（MM/DD）
function formatChartDate(dateString) {
  const date = new Date(dateString)
  return `${date.getMonth() + 1}/${date.getDate()}`
}