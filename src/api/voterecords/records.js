import request from '@/utils/request'

// 查询投票记录列表
export function listRecords(query) {
  return request({
    url: '/voterecords/records/list',
    method: 'get',
    params: query
  })
}

// 查询投票记录详细
export function getRecords(id) {
  return request({
    url: '/voterecords/records/' + id,
    method: 'get'
  })
}

// 新增投票记录
export function addRecords(data) {
  return request({
    url: '/voterecords/records',
    method: 'post',
    data: data
  })
}

// 修改投票记录
export function updateRecords(data) {
  return request({
    url: '/voterecords/records',
    method: 'put',
    data: data
  })
}

// 删除投票记录
export function delRecords(id) {
  return request({
    url: '/voterecords/records/' + id,
    method: 'delete'
  })
}

// 导出投票记录
export function exportRecords(query) {
  return request({
    url: '/voterecords/records/export',
    method: 'get',
    params: query
  })
}

// 提交投票 - 修复版本
export function submitVote(data) {
  return request({
    url: '/voterecords/records/list',
    method: 'get',
    params: { 
      pageSize: 1000,
      topicId: data.topicId 
    }
  }).then(recordsRes => {
    const records = recordsRes.rows || []
    
    // 检查是否已投票
    const existingVote = records.find(record => 
      record.topic_id == data.topicId && 
      record.user_id == data.userId
    )
    
    if (existingVote) {
      return Promise.reject({
        code: 400,
        message: '您已经投过票了'
      })
    }
    
    // 如果没有投过票，则提交投票
    return request({
      url: '/voterecords/records',
      method: 'post',
      data: data
    })
  })
}

// 查询投票主题列表（新增）
export function listTopics(query) {
  return request({
    url: '/voterecords/topic/list',
    method: 'get',
    params: query
  })
}

// 查询投票选项列表（新增）
export function listOptions(query) {
  return request({
    url: '/voterecords/options/list',
    method: 'get',
    params: query
  })
}