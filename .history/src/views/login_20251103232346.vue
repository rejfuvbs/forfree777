<template>
  <div class="login">
    <el-form ref="loginForm" :model="loginForm" :rules="loginRules" class="login-form">
      <h3 class="title">简易投票系统</h3>
      <el-form-item prop="username">
        <el-input v-model="loginForm.username" type="text" auto-complete="off" placeholder="账号">
          <svg-icon slot="prefix" icon-class="user" class="el-input__icon input-icon" />
        </el-input>
      </el-form-item>
      <el-form-item prop="password">
        <el-input
          v-model="loginForm.password"
          type="password"
          auto-complete="off"
          placeholder="密码"
          @keyup.enter.native="handleLogin"
        >
          <svg-icon slot="prefix" icon-class="password" class="el-input__icon input-icon" />
        </el-input>
      </el-form-item>
      <el-form-item prop="code">
        <el-input
          v-model="loginForm.code"
          auto-complete="off"
          placeholder="验证码"
          style="width: 63%"
          @keyup.enter.native="handleLogin"
        >
          <svg-icon slot="prefix" icon-class="validCode" class="el-input__icon input-icon" />
        </el-input>
        <div class="login-code">
          <img :src="codeUrl" @click="getCode" class="login-code-img"/>
        </div>
      </el-form-item>
      <el-checkbox v-model="loginForm.rememberMe" style="margin:0px 0px 25px 0px;">记住密码</el-checkbox>
      <el-form-item style="width:100%;">
        <el-button
          :loading="loading"
          size="medium"
          type="primary"
          style="width:100%;"
          @click.native.prevent="handleLogin"
        >
          <span v-if="!loading">登 录</span>
          <span v-else>登 录 中...</span>
        </el-button>
        
        <!-- 添加注册链接 -->
        <div style="text-align: center; margin-top: 15px;">
          <el-button type="text" @click="showRegister = true" style="color: #F7BAC4; font-size: 14px;">
            没有账号？立即注册
          </el-button>
        </div>
      </el-form-item>
    </el-form>

    <!-- 注册对话框 -->
    <el-dialog 
      title="用户注册" 
      :visible.sync="showRegister" 
      width="400px" 
      append-to-body
      :close-on-click-modal="false"
    >
      <el-form 
        ref="registerForm" 
        :model="registerForm" 
        :rules="registerRules" 
        label-width="80px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input 
            v-model="registerForm.username" 
            placeholder="请输入用户名(2-20个字符)" 
            maxlength="20"
            clearable
          />
        </el-form-item>
        
        <el-form-item label="密码" prop="password">
          <el-input 
            v-model="registerForm.password" 
            type="password" 
            placeholder="请输入密码(6-20个字符)" 
            show-password
            clearable
          />
        </el-form-item>
        
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input 
            v-model="registerForm.confirmPassword" 
            type="password" 
            placeholder="请再次输入密码"
            show-password
            clearable
          />
        </el-form-item>
        
        <el-form-item label="邮箱" prop="email">
          <el-input 
            v-model="registerForm.email" 
            placeholder="请输入邮箱地址"
            clearable
          />
        </el-form-item>
        
        <el-form-item label="手机号" prop="phonenumber">
          <el-input 
            v-model="registerForm.phonenumber" 
            placeholder="请输入11位手机号"
            maxlength="11"
            clearable
          />
        </el-form-item>
      </el-form>
      
      <div slot="footer" class="dialog-footer">
        <el-button @click="showRegister = false" :disabled="registerLoading">取 消</el-button>
        <el-button 
          type="primary" 
          :loading="registerLoading"
          @click="handleRegister"
        >
          {{ registerLoading ? '注册中...' : '注 册' }}
        </el-button>
      </div>
    </el-dialog>

    <!--  底部  -->
    <div class="el-login-footer">
      <span>Copyright © 2025-2028 集美大学 All Rights Reserved.</span>
    </div>
  </div>
</template>

<script>
import { getCodeImg } from "@/api/login";
import { register, mockRegister } from "@/api/register";
import Cookies from "js-cookie";
import { encrypt, decrypt } from '@/utils/jsencrypt'

export default {
  name: "Login",
  data() {
    // 确认密码验证规则
    const validateConfirmPassword = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请再次输入密码'));
      } else if (value !== this.registerForm.password) {
        callback(new Error('两次输入密码不一致!'));
      } else {
        callback();
      }
    };

    // 手机号验证规则
    const validatePhonenumber = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入手机号'));
      } else if (!/^1[3-9]\d{9}$/.test(value)) {
        callback(new Error('请输入正确的11位手机号'));
      } else {
        callback();
      }
    };

    // 邮箱验证规则
    const validateEmail = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入邮箱地址'));
      } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(value)) {
        callback(new Error('请输入有效的邮箱地址，如：example@qq.com'));
      } else {
        callback();
      }
    };

    return {
      codeUrl: "",
      cookiePassword: "",
      showRegister: false,
      registerLoading: false,
      useRealAPI: true, // 设置为 true 使用真实API，false 使用模拟API
      loginForm: {
        username: "admin",
        password: "admin123",
        rememberMe: false,
        code: "",
        uuid: ""
      },
      registerForm: {
        username: "",
        password: "",
        confirmPassword: "",
        email: "",
        phonenumber: ""
      },
      loginRules: {
        username: [
          { required: true, trigger: "blur", message: "用户名不能为空" }
        ],
        password: [
          { required: true, trigger: "blur", message: "密码不能为空" }
        ],
        code: [{ required: true, trigger: "change", message: "验证码不能为空" }]
      },
      registerRules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 2, max: 20, message: '用户名长度在 2 到 20 个字符', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '请再次输入密码', trigger: 'blur' },
          { validator: validateConfirmPassword, trigger: 'blur' }
        ],
        email: [
          { required: true, message: '请输入邮箱地址', trigger: 'blur' },
          { validator: validateEmail, trigger: 'blur' }
        ],
        phonenumber: [
          { required: true, message: '请输入手机号', trigger: 'blur' },
          { validator: validatePhonenumber, trigger: 'blur' }
        ]
      },
      loading: false,
      redirect: undefined
    };
  },
  watch: {
    $route: {
      handler: function(route) {
        this.redirect = route.query && route.query.redirect;
      },
      immediate: true
    }
  },
  created() {
    this.getCode();
    this.getCookie();
  },
  methods: {
    getCode() {
      getCodeImg().then(res => {
        this.codeUrl = "data:image/gif;base64," + res.img;
        this.loginForm.uuid = res.uuid;
      });
    },
    getCookie() {
      const username = Cookies.get("username");
      const password = Cookies.get("password");
      const rememberMe = Cookies.get('rememberMe')
      this.loginForm = {
        username: username === undefined ? this.loginForm.username : username,
        password: password === undefined ? this.loginForm.password : decrypt(password),
        rememberMe: rememberMe === undefined ? false : Boolean(rememberMe)
      };
    },
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true;
          if (this.loginForm.rememberMe) {
            Cookies.set("username", this.loginForm.username, { expires: 30 });
            Cookies.set("password", encrypt(this.loginForm.password), { expires: 30 });
            Cookies.set('rememberMe', this.loginForm.rememberMe, { expires: 30 });
          } else {
            Cookies.remove("username");
            Cookies.remove("password");
            Cookies.remove('rememberMe');
          }
          this.$store.dispatch("Login", this.loginForm).then(() => {
            this.$router.push({ path: this.redirect || "/" }).catch(()=>{});
          }).catch(() => {
            this.loading = false;
            this.getCode();
          });
        }
      });
    },

    // 处理注册
    handleRegister() {
      this.$refs.registerForm.validate(valid => {
        if (valid) {
          console.log('=== 注册开始 ===');
          console.log('表单数据:', this.registerForm);
          
          this.registerLoading = true;
          
          const registerData = {
            username: this.registerForm.username,
            password: this.registerForm.password,
            email: this.registerForm.email,
            phonenumber: this.registerForm.phonenumber
          };
          
          console.log('发送注册数据:', registerData);
          
          // 根据配置选择使用真实API还是模拟API
          const registerPromise = this.useRealAPI 
            ? register(registerData)
            : mockRegister(registerData);
          
          registerPromise.then(response => {
            this.registerLoading = false;
            console.log('注册响应:', response);
            
            if (response && response.code === 200) {
              this.$message.success('注册成功！');
              this.showRegister = false;
              this.resetRegisterForm();
              
              // 注册成功后自动填充登录表单
              this.loginForm.username = this.registerForm.username;
              this.loginForm.password = this.registerForm.password;
              
              this.$message.info('注册成功！请使用新账号登录。');
            } else {
              this.$message.error((response && response.msg) || '注册失败，请重试');
            }
          }).catch(error => {
            this.registerLoading = false;
            console.error('注册失败:', error);
            
            // 如果真实API失败，自动切换到模拟API
            if (this.useRealAPI) {
              console.log('真实API失败，切换到模拟注册');
              this.useRealAPI = false;
              this.mockRegister(registerData).then(mockResponse => {
                this.$message.success('注册成功（模拟）');
                this.showRegister = false;
                this.loginForm.username = this.registerForm.username;
                this.loginForm.password = this.registerForm.password;
                this.resetRegisterForm();
              });
            } else {
              this.$message.error('注册失败: ' + (error.msg || '请重试'));
            }
          });
        }
      });
    },

    // 重置注册表单
    resetRegisterForm() {
      this.registerForm = {
        username: "",
        password: "",
        confirmPassword: "",
        email: "",
        phonenumber: ""
      };
      this.$nextTick(() => {
        if (this.$refs.registerForm) {
          this.$refs.registerForm.clearValidate();
        }
      });
    }
  }
};
</script>

<style rel="stylesheet/scss" lang="scss">
// 粉蓝马卡龙色系定义
$macaron-pink: #FFCAD4; // 马卡龙粉
$macaron-blue: #b5e0e5; // 马卡龙蓝
$macaron-deep-pink: #F7BAC4; // 深一点的马卡龙粉
$macaron-deep-blue: #95d5d0; // 深一点的马卡龙蓝
$text-color: #7D8491; // 文字颜色

.login {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  height: 100%;
  background-image: url("../assets/images/login-background.jpg");
  background-size: cover;
  padding-top: 80px;
}

.title {
  margin: 0px auto 30px auto;
  text-align: center;
  color: $text-color;
  font-weight: 500;
}

.login-form {
  border-radius: 12px;
  background: #ffffff;
  width: 400px;
  padding: 25px 25px 5px 25px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  
  .el-input {
    height: 38px;
    border-color: $macaron-blue;
    &:focus-within {
      border-color: $macaron-deep-pink;
      box-shadow: 0 0 0 2px rgba(247, 186, 196, 0.2);
    }
    
    input {
      height: 38px;
      &::placeholder {
        color: rgba(125, 132, 145, 0.6);
      }
    }
  }
  
  .input-icon {
    height: 39px;
    width: 14px;
    margin-left: 2px;
    color: $macaron-deep-blue;
  }
}

.login-tip {
  font-size: 13px;
  text-align: center;
  color: $text-color;
}

.login-code {
  width: 33%;
  height: 38px;
  float: right;
  img {
    cursor: pointer;
    vertical-align: middle;
    border-radius: 4px;
  }
}

.el-login-footer {
  height: 40px;
  line-height: 40px;
  position: fixed;
  bottom: 0;
  width: 100%;
  text-align: center;
  color: $text-color;
  font-family: Arial;
  font-size: 12px;
  letter-spacing: 1px;
}

.login-code-img {
  height: 38px;
}

// 按钮样式调整
.el-button--primary {
  background-color: $macaron-deep-pink;
  border-color: $macaron-deep-pink;
  color: #fff;
  
  &:hover, &:focus {
    background-color: $macaron-pink;
    border-color: $macaron-pink;
  }
  
  &.is-loading {
    background-color: $macaron-deep-pink;
    border-color: $macaron-deep-pink;
  }
}

// 复选框样式调整
.el-checkbox__input.is-checked .el-checkbox__inner {
  background-color: $macaron-deep-blue;
  border-color: $macaron-deep-blue;
}

.el-checkbox__inner:hover {
  border-color: $macaron-blue;
}

.el-checkbox__label {
  color: $text-color;
}

// 注册对话框样式调整
.el-dialog {
  border-radius: 12px;
  
  .el-dialog__header {
    background: linear-gradient(135deg, $macaron-pink, $macaron-blue);
    border-radius: 12px 12px 0 0;
    padding: 15px 20px;
    
    .el-dialog__title {
      color: #fff;
      font-weight: 500;
    }
    
    .el-dialog__headerbtn {
      top: 15px;
      
      .el-dialog__close {
        color: #fff;
        
        &:hover {
          color: #f0f0f0;
        }
      }
    }
  }
  
  .el-dialog__body {
    padding: 20px;
  }
}

// 注册表单样式
.register-link {
  color: $macaron-deep-pink;
  text-decoration: none;
  
  &:hover {
    color: $macaron-pink;
    text-decoration: underline;
  }
}
</style>