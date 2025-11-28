import request from '@/utils/request'

// 查询投票选项列表
export function listOptions(query) {
  return request({
    url: '/voteoptions/options/list',
    method: 'get',
    params: query
  })
}

// 查询投票选项详细
export function getOptions(id) {
  return request({
    url: '/voteoptions/options/' + id,
    method: 'get'
  })
}

// 新增投票选项
export function addOptions(data) {
  return request({
    url: '/voteoptions/options',
    method: 'post',
    data: data
  })
}

// 修改投票选项
export function updateOptions(data) {
  return request({
    url: '/voteoptions/options',
    method: 'put',
    data: data
  })
}

// 删除投票选项
export function delOptions(id) {
  return request({
    url: '/voteoptions/options/' + id,
    method: 'delete'
  })
}

// 导出投票选项
export function exportOptions(query) {
  return request({
    url: '/voteoptions/options/export',
    method: 'get',
    params: query
  })
}