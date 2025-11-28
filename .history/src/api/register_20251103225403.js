import request from '@/utils/request'

// 用户注册 - 调用真实后端接口
export function register(data) {
  console.log('调用真实注册接口，数据:', JSON.stringify(data));
  return request({
    url: '/register',
    method: 'post',
    data: data,
    headers: {
      'Content-Type': 'application/json;charset=UTF-8'
    }
  })
}

// 模拟注册方法 - 备用方案
export function mockRegister(data) {
  console.log('使用模拟注册，数据:', JSON.stringify(data));
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        msg: '注册成功',
        data: {
          userId: 'user_' + Date.now(),
          username: data.username
        }
      });
    }, 1000);
  });
}