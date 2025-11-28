import Vue from 'vue'
import Router from 'vue-router'

const originalPush = Router.prototype.push
Router.prototype.push = function push(location) {
  return originalPush.call(this, location).catch(err => err)
}
Vue.use(Router)

/* Layout */
import Layout from '@/layout'
import ParentView from '@/components/ParentView';
import RoleManage from '@/views/system/role/index.vue';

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
    path:'',
    component: Layout,
    redirect: 'index',
    children: [
      {
        path: 'index',
        component: (resolve) => require(['@/views/index'], resolve),
        name: '首页',
        meta: { 
          title: '首页', 
          icon: 'dashboard', 
          noCache: true, 
          affix: true,
          breadcrumb: false  // 隐藏面包屑，使用组件内标题
        }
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
  
  // ========== 投票相关路由 ==========
  {
    path: '/votetopics',
    component: Layout,
    redirect: '/votetopics/topics',
    meta: { 
      title: '投票管理', 
      icon: 'el-icon-menu',
      breadcrumb: false  // 隐藏面包屑
    },
    children: [
      {
        path: 'topics',
        component: (resolve) => require(['@/views/votetopics/topics'], resolve),
        name: 'VoteTopics',
        meta: { 
          title: '投票主题', 
          icon: 'el-icon-document',
          breadcrumb: false  // 隐藏面包屑，使用组件内标题
        }
      },
      {
        path: 'topics/:id',
        component: (resolve) => require(['@/views/votetopics/topics'], resolve),
        name: 'TopicDetail',
        meta: { 
          title: '主题详情',
          breadcrumb: false,  // 隐藏面包屑
          hidden: true
        }
      }
    ]
  },
  {
    path: '/voterecords',
    component: Layout,
    redirect: '/voterecords/records',
    meta: { 
      title: '投票记录', 
      icon: 'el-icon-tickets',
      breadcrumb: false  // 隐藏面包屑
    },
    children: [
      {
        path: 'records',
        component: (resolve) => require(['@/views/voterecords/records'], resolve),
        name: 'VoteRecords',
        meta: { 
          title: '投票记录', 
          icon: 'el-icon-collection',
          breadcrumb: false  // 隐藏面包屑，使用组件内标题
        }
      }
    ]
  },
  {
    path: '/voteoptions',
    component: Layout,
    redirect: '/voteoptions/options',
    meta: { 
      title: '投票选项', 
      icon: 'el-icon-s-operation',
      breadcrumb: false  // 隐藏面包屑
    },
    children: [
      {
        path: 'options',
        component: (resolve) => require(['@/views/voteoptions/options'], resolve),
        name: 'VoteOptions',
        meta: { 
          title: '投票选项', 
          icon: 'el-icon-circle-check',
          breadcrumb: false  // 隐藏面包屑，使用组件内标题
        }
      }
    ]
  },
  {
    path: '/vote',
    component: Layout,
    redirect: '/vote/index',
    meta: { 
      title: '投票中心', 
      icon: 'el-icon-s-promotion',
      breadcrumb: false  // 隐藏面包屑
    },
    children: [
      {
        path: 'index',
        component: (resolve) => require(['@/views/vote/vote'], resolve),
        name: 'VoteCenter',
        meta: { 
          title: '投票中心', 
          icon: 'el-icon-s-promotion',
          breadcrumb: false  // 隐藏面包屑，使用组件内标题
        }
      }
    ]
  }
]

export default new Router({
  mode: 'history', // 去掉url中的#
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRoutes
})

