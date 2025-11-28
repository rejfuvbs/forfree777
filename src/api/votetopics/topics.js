import request from '@/utils/request'

// 查询投票主题列表
export function listTopics(query) {
  return request({
    url: '/votetopics/topics/list',
    method: 'get',
    params: query
  })
}

// 查询投票主题详细
export function getTopics(id) {
  return request({
    url: '/votetopics/topics/' + id,
    method: 'get'
  })
}

// 新增投票主题
export function addTopics(data) {
  return request({
    url: '/votetopics/topics',
    method: 'post',
    data: data
  })
}

// 修改投票主题
export function updateTopics(data) {
  return request({
    url: '/votetopics/topics',
    method: 'put',
    data: data
  })
}

// 删除投票主题
export function delTopics(id) {
  return request({
    url: '/votetopics/topics/' + id,
    method: 'delete'
  })
}

// 导出投票主题
export function exportTopics(query) {
  return request({
    url: '/votetopics/topics/export',
    method: 'get',
    params: query
  })
}