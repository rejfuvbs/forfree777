import Vue from 'vue'
import Router from 'vue-router'

// 解决路由重复导航错误
const originalPush = Router.prototype.push
Router.prototype.push = function push(location) {
  return originalPush.call(this, location).catch(err => err)
}

Vue.use(Router)

/* 布局组件 */
import Layout from '@/layout'
import ParentView from '@/components/ParentView';
import RoleManage from '@/views/system/role/index.vue';

/**
 * 路由配置项说明：
 * hidden: true                   // 不在侧边栏显示
 * alwaysShow: true               // 始终显示根路由
 * redirect: noRedirect           // 面包屑中不可点击
 * name:'router-name'             // 路由名称，必须填写
 * meta : {
    noCache: true                // 不被<keep-alive>缓存
    title: 'title'               // 侧边栏和面包屑显示的名称
    icon: 'svg-name'             // 路由图标
    breadcrumb: false            // 不在面包屑显示
  }
 */

// 公共路由
export const constantRoutes = [
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path(.*)',
        component: (resolve) => require(['@/views/redirect'], resolve)
      }
    ]
  },
  {
    path: '/login',
    component: (resolve) => require(['@/views/login'], resolve),
    hidden: true
  },
  {
    path: '/register',
    component: (resolve) => require(['@/views/register'], resolve), 
    hidden: true
  },
  {
    path: '/404',
    component: (resolve) => require(['@/views/error/404'], resolve),
    hidden: true
  },
  {
    path: '/401',
    component: (resolve) => require(['@/views/error/401'], resolve),
    hidden: true
  },
  {
    path: '',
    component: Layout,
    redirect: 'index',
    children: [
      {
        path: 'index',
        component: (resolve) => require(['@/views/index'], resolve),
        name: '首页',
        meta: { title: '首页', icon: 'dashboard', noCache: true, affix: true }
      }
    ]
  },
  {
    path: '/user',
    component: Layout,
    hidden: true,
    redirect: 'noredirect',
    children: [
      {
        path: 'profile',
        component: (resolve) => require(['@/views/system/user/profile/index'], resolve),
        name: 'Profile',
        meta: { title: '个人中心', icon: 'user' }
      }
    ]
  },
  {
    path: '/dict',
    component: Layout,
    hidden: true,
    children: [
      {
        path: 'type/data/:dictId(\\d+)',
        component: (resolve) => require(['@/views/system/dict/data'], resolve),
        name: 'Data',
        meta: { title: '字典数据', icon: '' }
      }
    ]
  },
  {
    path: '/job',
    component: Layout,
    hidden: true,
    children: [
      {
        path: 'log',
        component: (resolve) => require(['@/views/monitor/job/log'], resolve),
        name: 'JobLog',
        meta: { title: '调度日志' }
      }
    ]
  },
  {
    path: '/gen',
    component: Layout,
    hidden: true,
    children: [
      {
        path: 'edit/:tableId(\\d+)',
        component: (resolve) => require(['@/views/tool/gen/editTable'], resolve),
        name: 'GenEdit',
        meta: { title: '修改生成配置' }
      }
    ]
  },
  {
    path: '/system/role',
    name: 'RoleManage',
    component: RoleManage
  },
  // 投票相关路由 - 根据首页跳转方法补充
  {
    path: '/votetopics/topics',
    component: Layout,
    children: [
      {
        path: '',
        component: (resolve) => require(['@/views/votetopics/topics'], resolve),
        name: 'Topics',
        meta: { title: '投票主题', icon: 'el-icon-document' }
      },
      {
        path: ':id',
        component: (resolve) => require(['@/views/votetopics/topics/detail'], resolve), // 假设存在详情页
        name: 'TopicDetail',
        meta: { title: '主题详情', hidden: true }
      }
    ]
  },
  {
    path: '/voterecords/records',
    component: Layout,
    children: [
      {
        path: '',
        component: (resolve) => require(['@/views/voterecords/records'], resolve),
        name: 'Records',
        meta: { title: '投票记录', icon: 'el-icon-notebook-2' }
      }
    ]
  }
]

// 实例化路由
const createRouter = () => new Router({
  mode: 'history', // 去掉URL中的#
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRoutes
})

const router = createRouter()

// 重置路由
export function resetRouter() {
  const newRouter = createRouter()
  router.matcher = newRouter.matcher // 重置路由
}

export default router