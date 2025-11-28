import request from '@/utils/request'

// 用户注册
export function register(data) {
  return request({
    url: '/register',
    method: 'post',
    data:
 data
  })
}

// 检查用户名是否已存在
export function checkUsername(username) {
  return request({
    url: '/checkUsername',
    method: 'get',
    params: { username }
  })
}

// 发送邮箱验证码
export function sendEmailCode(email) {
  return request({
    url: '/sendEmailCode',
    method: 'post',
    data: { email }
  })
}