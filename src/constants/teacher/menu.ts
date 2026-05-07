/**
 * 教师端菜单配置 - 基于自动生成路由的类型安全系统
 *
 * 核心思想：从自动生成的路由类型派生菜单，避免手动维护
 */

import type { RouteNamedMap } from 'vue-router/auto-routes'

// ============================================================================
// 类型工具：从路由类型派生菜单类型
// ============================================================================

type TeacherRoutes = {
  [K in keyof RouteNamedMap as K extends `/teacher${string}` ? K : never]: RouteNamedMap[K]
}

type TeacherRoutePath = keyof TeacherRoutes

interface SubRouteMeta {
  name: string
  title: string
  icon: PrimeIcon
  path: TeacherRoutePath
  adminOnly?: boolean
}

interface RouteMeta {
  name: string
  title: string
  icon: PrimeIcon
  children?: SubRouteMeta[]
  adminOnly?: boolean
}

export type PrimeIcon =
  | 'pi pi-home'
  | 'pi pi-users'
  | 'pi pi-book'
  | 'pi pi-list'
  | 'pi pi-pencil'
  | 'pi pi-chart-bar'
  | 'pi pi-calendar'
  | 'pi pi-cog'
  | 'pi pi-bell'
  | 'pi pi-folder'
  | 'pi pi-video'
  | string

export interface MenuItem {
  path: TeacherRoutePath
  name: string
  title: string
  icon: PrimeIcon
  children?: MenuItem[]
  adminOnly?: boolean
}

export type TeacherMenuItem = MenuItem

// ============================================================================
// 路由元数据配置
// ============================================================================

const ROUTE_META: Partial<Record<TeacherRoutePath, RouteMeta>> = {
  '/teacher/overview/': {
    name: 'overview',
    title: '概览',
    icon: 'pi pi-home',
  },
  '/teacher/courses/': {
    name: 'courses',
    title: '课程管理',
    icon: 'pi pi-book',
    children: [
      {
        name: 'course-list',
        title: '课程列表',
        icon: 'pi pi-list',
        path: '/teacher/courses/',
      },
      {
        name: 'course-create',
        title: '创建课程',
        icon: 'pi pi-plus',
        path: '/teacher/courses/create',
      },
    ],
  },
  '/teacher/classes/': {
    name: 'classes',
    title: '班级管理',
    icon: 'pi pi-users',
    children: [
      {
        name: 'class-list',
        title: '班级列表',
        icon: 'pi pi-list',
        path: '/teacher/classes/',
      },
      {
        name: 'class-create',
        title: '创建班级',
        icon: 'pi pi-plus',
        path: '/teacher/classes/create',
      },
      {
        name: 'class-import',
        title: '批量导入',
        icon: 'pi pi-upload',
        path: '/teacher/classes/import',
      },
      {
        name: 'class-bind',
        title: '绑定实验',
        icon: 'pi pi-link',
        path: '/teacher/classes/bind',
      },
    ],
  },
  '/teacher/experiments/': {
    name: 'experiments',
    title: '实验管理',
    icon: 'pi pi-file-edit',
    children: [
      {
        name: 'experiment-list',
        title: '模版列表',
        icon: 'pi pi-list',
        path: '/teacher/experiments/',
      },
      {
        name: 'experiment-create',
        title: '创建模版',
        icon: 'pi pi-plus',
        path: '/teacher/experiments/create',
      },
    ],
  },
  '/teacher/videos/': {
    name: 'videos',
    title: '视频管理',
    icon: 'pi pi-video',
    children: [
      {
        name: 'video-list',
        title: '视频列表',
        icon: 'pi pi-list',
        path: '/teacher/videos/',
      },
      {
        name: 'video-upload',
        title: '上传视频',
        icon: 'pi pi-upload',
        path: '/teacher/videos/upload',
      },
    ],
  },
  '/teacher/topics/': {
    name: 'topics',
    title: '题目管理',
    icon: 'pi pi-question-circle',
    children: [
      {
        name: 'topic-list',
        title: '题目列表',
        icon: 'pi pi-list',
        path: '/teacher/topics/list',
      },
      {
        name: 'topic-create',
        title: '创建题目',
        icon: 'pi pi-plus',
        path: '/teacher/topics/create',
      },
      {
        name: 'topic-tags',
        title: '标签管理',
        icon: 'pi pi-tags',
        path: '/teacher/topics/tags',
      },
    ],
  },
  '/teacher/users/': {
    name: 'users',
    title: '用户管理',
    icon: 'pi pi-users',
    adminOnly: true,
    children: [
      {
        name: 'user-list',
        title: '用户列表',
        icon: 'pi pi-list',
        path: '/teacher/users/',
      },
      {
        name: 'user-import',
        title: '批量导入',
        icon: 'pi pi-upload',
        path: '/teacher/users/import',
      },
    ],
  },
}

export const MENU_ITEMS: TeacherMenuItem[] = Object.entries(ROUTE_META)
  .filter(([path, meta]) => path.endsWith('/') && meta)
  .map(([path, meta]) => ({
    path: path as TeacherRoutePath,
    name: meta!.name,
    title: meta!.title,
    icon: meta!.icon,
    adminOnly: meta!.adminOnly,
    children: meta!.children?.map((child) => ({
      path: child.path as TeacherRoutePath,
      name: child.name,
      title: child.title,
      icon: child.icon,
    })),
  }))
  .sort((a, b) => {
    const order = [
      '/teacher/overview/',
      '/teacher/courses/',
      '/teacher/classes/',
      '/teacher/videos/',
      '/teacher/topics/',
      '/teacher/experiments/',
      '/teacher/users/',
    ]
    return order.indexOf(a.path) - order.indexOf(b.path)
  })

export type MenuRouteMap = typeof MENU_ITEMS
