# Kumo 模板定制指南（TEMPLATE.md）

本仓库是 Kumo 系网站的**母版模板**。定制一个新站点，只改以下 4 处：

## 定制点

### 1. `web/src/config/site.ts` — 站点配置

导航、菜单、组切换、站名、会员页前缀，全部在这一个文件：

```ts
export const siteConfig = {
  name: 'Kumo',                    // 站名
  tagline: '我就是钢铁侠。',         // 页面标题
  memberOnlyPrefixes: ['/settings'], // 退出登录需回退首页的页面
  topNav: [...],                    // 顶栏业务频道（title + href）
  sidebar: { teams: [...], navGroups: [...] },  // 侧栏组 + 导航
}
```

- 图标为 `lucide-react` 组件引用（import 后放入 `icon` 字段）
- 删除业务页面：删 `src/features/<name>/` 目录 + 删路由文件 + 删本文件对应导航项

### 2. `web/src/locales/` — 界面文案（i18n）

`zh/` 为基准语言，`en/` 为翻译（缺失键自动回落 zh）。
界面文字一律走 `t('key')`，不要在组件里写死。

### 3. `web/public/brand/` — 品牌资源

文件名固定（见目录内 README 引用），替换同名文件即可。
引用收口在 `web/src/components/brand/kumo-brand.tsx`。

### 4. `web/index.html` — 标题 + favicon

`<title>` 与 `<meta>` 同步改成新站点的。

## 禁改区

- `src/components/ui/` — shadcn 基础组件
- `src/lib/`、`src/hooks/`、`src/context/` — 基础设施
- 构建配置（`vite.config.ts`、`tsconfig*`）

## 验证

改完配置后运行 `pnpm build`（含 TypeScript 检查）。
路由拼错、字段漏写会在编译期报错；报错信息可直接交给 agent 修复。
