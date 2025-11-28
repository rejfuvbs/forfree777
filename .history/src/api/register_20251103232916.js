import request from '@/utils/request'

// 用户注册 - 调用真实后端接口
export function register(data) {
  console.log('🚀 调用真实后端注册接口');
  console.log('📦 请求数据:', data);
  return request({
    url: '/register',
    method: 'post',
    data: data,
    timeout: 10000 // 10秒超时
  })
}