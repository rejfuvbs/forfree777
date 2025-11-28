import request from '@/utils/request'

// 用户注册
export function register(data) {
  return request({
    url: '/register',  // 直接调用根路径下的register
    method: 'post',
    data: data
  })
}