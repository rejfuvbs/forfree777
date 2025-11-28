import request from '@/utils/request'

// 用户注册
export function register(data) {
  return request({
    url: '/register',
    method: 'post',
    data: data
  })
}
// 模拟注册方法 - 用于测试
export function mockRegister(data) {
  return new Promise((resolve, reject) => {
    // 模拟网络延迟
    setTimeout(() => {
      // 模拟成功响应
      const mockResponse = {
        code: 200,
        msg: '注册成功',
        data: {
          userId: Math.random().toString(36).substr(2),
          username: data.
username
        }
      }
      resolve(mockResponse)
      
      // 如果要测试失败情况，可以取消下面的注释
      // const mockError = {
      //   code: 500,
      //   msg: '用户名已存在'
      // }
      // reject(mockError)
    }, 1000)
  })
}