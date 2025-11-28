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