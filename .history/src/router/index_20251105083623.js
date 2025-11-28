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



/**
 * Note: 路由配置项
 *
 * hidden: true                   // 当设置 true 的时候该路由不会再侧边栏出现 如401，login等页面，或者如一些编辑页面/edit/1
 * alwaysShow: true               // 当你一个路由下面的 children 声明的路由大于1个时，自动会变成嵌套的模式--如组件页面
 *                                // 只有一个时，会将那个子路由当做根路由显示在侧边栏--如引导页面
 *                                // 若你想不管路由下面的 children 声明的个数都显示你的根路由
 *                                // 你可以设置 alwaysShow: true，这样它就会忽略之前定义的规则，一直显示根路由
 * redirect: noRedirect           // 当设置 noRedirect 的时候该路由在面包屑导航中不可被点击
 * name:'router-name'             // 设定路由的名字，一定要填写不然使用<keep-alive>时会出现各种问题
 * meta : {
    noCache: true                // 如果设置为true，则不会被 <keep-alive> 缓存(默认 false)
    title: 'title'               // 设置该路由在侧边栏和面包屑中展示的名字
    icon: 'svg-name'             // 设置该路由的图标，对应路径src/assets/icons/svg
    breadcrumb: false            // 如果设置为false，则不会在breadcrumb面包屑中显示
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
    path: '/404',
    component: (resolve) => require(['@/views/error/404'], resolve),
    hidden: true
  },
  {
    path: '/401',
    component: (resolve) => require(['@/views/error/401'], resolve),
    hidden: true
  },

// {
//     path: '/first',
//     component: Layout,
//     redirect: 'noRedirect',
//     name:'FirstMenu',
//     meta: { title: '一级菜单', icon: 'el-icon-menu'},
//     children: [
//       {
//         path: 'second',
//         component: (resolve) => require(['@/views/first/index'], resolve),
//         name:'SecondMenu',
//         meta: { title: '二级菜单', icon: 'el-icon-menu'}
//       }
//     ]
//   },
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
        title: '投票数据看板', 
        icon: 'dashboard', 
        noCache: true, 
        affix: true,
        breadcrumb: false  // 添加这行，隐藏面包屑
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
      path: '/system/role', // 角色管理（对应之前的用户管理）
      name: 'RoleManage',
      component: RoleManage
    },

      
  {
    path: '/votetopics',
    component: Layout,
    redirect: '/votetopics/topics',
    meta: { title: '投票管理', icon: 'el-icon-menu' },
    children: [
      {
        path: 'topics',
        component: (resolve) => require(['@/views/votetopics/topics'], resolve),
        name: 'VoteTopics',
        meta: { title: '投票主题', icon: 'el-icon-document' }
      },
      {
        path: 'topics/:id',
        component: (resolve) => require(['@/views/votetopics/topics'], resolve),
        name: 'TopicDetail',
        meta: { title: '主题详情' },
        hidden: true
      }
    ]
  },
  {
    path: '/voterecords',
    component: Layout,
    redirect: '/voterecords/records',
    meta: { title: '投票记录', icon: 'el-icon-tickets' },
    children: [
      {
        path: 'records',
        component: (resolve) => require(['@/views/voterecords/records'], resolve),
        name: 'VoteRecords',
        meta: { title: '投票记录', icon: 'el-icon-collection' }
      }
    ]
  },
  {
    path: '/voteoptions',
    component: Layout,
    redirect: '/voteoptions/options',
    meta: { title: '投票选项', icon: 'el-icon-s-operation' },
    children: [
      {
        path: 'options',
        component: (resolve) => require(['@/views/voteoptions/options'], resolve),
        name: 'VoteOptions',
        meta: { title: '投票选项', icon: 'el-icon-circle-check' }
      }
    ]
  },
  {
    path: '/vote',
    component: Layout,
    redirect: '/vote/index',
    meta: { title: '投票中心', icon: 'el-icon-s-promotion' },
    children: [
      {
        path: 'index',
        component: (resolve) => require(['@/views/vote/vote'], resolve),
        name: 'VoteCenter',
        meta: { title: '投票中心', icon: 'el-icon-s-promotion' }
      }
    ]
  }
    
    
  
]

export default new Router({
  mode: 'history', // 去掉url中的#
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRoutes
}
)


