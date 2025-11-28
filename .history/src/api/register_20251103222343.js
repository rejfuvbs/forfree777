import request from '@/utils/request'

// 用户注册
export function register(data) {
  return request({
    url: '/system/user/register',  // 修改为这个路径
    method: 'post',
    data: data
  })
}
