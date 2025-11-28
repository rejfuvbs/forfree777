// src/api/vote/status.js
import request from '@/utils/request'

// 获取投票统计数据
export function getStatus() {
  return Promise.all([
    request({ url: '/votetopics/topics/list', method: 'get', params: { pageSize: 100 } }),
    request({ url: '/voterecords/records/list', method: 'get', params: { pageSize: 1000 } })
  ]).then(([topicsRes, recordsRes]) => {
    const topics = topicsRes.rows || []
    const records = recordsRes.rows || []
    
    // 计算今日投票数
    const today = new Date().toLocaleDateString('zh-CN')
    const todayVotes = records.filter(record => {
      if (!record.voted_at) return false
      const recordDate = new Date(record.voted_at).toLocaleDateString('zh-CN')
      return recordDate === today
    }).length
    
    // 计算参与用户数（去重）
    const uniqueUsers = new Set()
    records.forEach(record => {
      const userId = record.user_id || record.userId
      if (userId) uniqueUsers.add(userId.toString())
    })
    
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
      if (record.voted_at) {
        try {
          const recordDate = new Date(record.voted_at)
          const year = recordDate.getFullYear()
          const month = recordDate.getMonth() + 1
          const day = recordDate.getDate()
          const formattedDate = `${year}/${month}/${day}`
          
          if (dailyData[formattedDate]) {
            dailyData[formattedDate].votes++
            const userId = record.user_id || record.userId
            if (userId) {
              dailyData[formattedDate].users.add(userId.toString())
            }
          }
        } catch (error) {
          console.error('处理记录日期错误:', error, record)
        }
      }
    })
    
    const trendData = {
      labels: last7Days.map(day => {
        const [year, month, dayNum] = day.split('/')
        return `${month}/${dayNum}`
      }),
      votes: last7Days.map(day => dailyData[day].votes),
      users: last7Days.map(day => dailyData[day].users.size)
    }
    
    console.log('趋势数据:', trendData)
    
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
    
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8']
    
    const distribution = topics.map((topic, index) => {
      const topicRecords = records.filter(record => {
        const recordTopicId = record.topic_id || record.topicId
        return Number(recordTopicId) === Number(topic.id)
      })
      return {
        name: topic.title || `主题${topic.id}`,
        value: topicRecords.length,
        color: colors[index % colors.length]
      }
    }).filter(item => item.value > 0) // 只显示有数据的主题
    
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
    const recentVotes = records.filter(record => {
      if (!record.voted_at) return false
      try {
        return new Date(record.voted_at) > oneHourAgo
      } catch (error) {
        return false
      }
    }).length
    
    // 获取热门投票主题（按记录数排序）
    const hotTopics = topics.map(topic => {
      const topicRecords = records.filter(record => {
        const recordTopicId = record.topic_id || record.topicId
        return Number(recordTopicId) === Number(topic.id)
      })
      const topicOptions = options.filter(option => {
        const optionTopicId = option.topic_id || option.topicId
        return Number(optionTopicId) === Number(topic.id)
      })
      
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

// 辅助函数：获取最近7天的日期
function getLast7Days() {
  const days = []
  for (let i = 6; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    // 统一日期格式
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const day = date.getDate()
    days.push(`${year}/${month}/${day}`)
  }
  return days
}