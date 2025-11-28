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
      <!-- 在登录表单底部添加注册链接 -->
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
  
  <div style="text-align: center; margin-top: 20px;">
    <el-button type="text" @click="goToRegister">没有账号？立即注册</el-button>
  </div>
</el-form-item>
    </el-form>
    <!--  底部  -->
    <div class="el-login-footer">
      <span>Copyright © 2025-2028 集美大学 All Rights Reserved.</span>
    </div>
  </div>
</template>

<script>
import { getCodeImg } from "@/api/login";
import Cookies from "js-cookie";
import { encrypt, decrypt } from '@/utils/jsencrypt'

export default {
  name: "Login",
  data() {
    return {
      codeUrl: "",
      cookiePassword: "",
      loginForm: {
        username: "admin",
        password: "admin123",
        rememberMe: false,
        code: "",
        uuid: ""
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

   goToRegister() {
    this.$router.push('/register')
  },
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
    }
  }
};
 
</script>

<style rel="stylesheet/scss" lang="scss">
// 粉蓝马卡龙色系定义
$macaron-pink: #FFCAD4; // 马卡龙粉
$macaron-blue: #B5E5CF; // 马卡龙蓝
$macaron-deep-pink: #F7BAC4; // 深一点的马卡龙粉
$macaron-deep-blue: #95D5B2; // 深一点的马卡龙蓝
$text-color: #7D8491; // 文字颜色

.login {
  display: flex;
  justify-content: center;
  align-items: flex-start; /* 改为顶部对齐 */
  height: 100%;
  /* 保留原始背景图片设置，未做任何修改 */
  background-image: url("../assets/images/login-background.jpg");
  background-size: cover;
  padding-top: 80px; /* 添加顶部内边距，使登录框上移 */
}

.title {
  margin: 0px auto 30px auto;
  text-align: center;
  color: $text-color;
  font-weight: 500;
}

.login-form {
  /* 移除 margin-left: 500px; 使用居中布局 */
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
</style>