# Kumo 前端（给后续会话）

仓库根目录。前端在 `web/`。这是 Kumo 系网站的母版，不是一次性页面。下游定制说明见 `TEMPLATE.md`（其中 locales 目录描述已过时，以本文和代码为准）。

## 技术栈

Vite 8、React 19、TypeScript、Tailwind 4、shadcn/ui（Radix，组件在 `web/src/components/ui/`）、TanStack Router（文件路由）、TanStack Query、Zustand、react-hook-form、zod、react-i18next。部署是 Netlify SPA：`web/netlify.toml` 把所有路径指回 `index.html`。

不要换框架。以后要 SEO/预渲染时，升级到 TanStack Start，路由和组件可以带过去。

## 目录

| 路径 | 作用 |
|---|---|
| `web/src/config/site.ts` | 站点配置：站名、标题、顶栏、侧栏、会员页前缀 |
| `web/src/locales/zh.json` `en.json` | 界面文案。中文是基准，缺键回落中文 |
| `web/src/i18n/index.ts` | 语言检测、记住用户选择、按路由应用语言 |
| `web/src/routes/` | 文件路由。业务页在 `$lang` 下 |
| `web/src/features/` | 页面功能。`products/` 是本站业务页；`tasks` `apps` `chats` `users` 仍是模板演示 |
| `web/src/components/brand/kumo-brand.tsx` | Logo / 方标 |
| `web/public/brand/` | 正式品牌文件 |
| `web/public/images/kasdoor/` | Kasdoor 素材。插图、验证码、头像不要当作品牌迁走 |
| `web/src/stores/auth-store.ts` | 登录态。`user === null` 即游客 |

命令在 `web/` 里跑：`pnpm dev`、`pnpm build`（含 tsc）。

## 语言和路由

两种语言都带前缀：`/zh/...`、`/en/...`。登录、注册、设置和业务页都在语言路径下。

- 打开 `/`：有本地记录 `kumo_lang` 就进用户选过的语言；没有则看浏览器，中文 `/zh`，英文 `/en`，其余 `/zh`。自动进入不写入记录。
- 顶栏语言按钮：跳到当前页的另一种语言，并写入 `kumo_lang`。关掉浏览器再打开仍然有效。清站点数据、换浏览器则丢失。
- 地址里的语言是当前界面语言（`applyRouteLang`）。非法语言重定向到 `/zh`。
- `site.ts` 里的 `href` 不写语言前缀。链接渲染时再拼成 `/$lang/...`。
- 顶栏标题用 `titleKey`，对应 `locales` 的 `nav.*`。`en.json` 目前整份复制中文，只有这 7 个导航标题是英文示例。

页面标题用 `siteConfig.tagline`（现在是「我就是钢铁侠。」），在根路由里写入 `document.title`。`web/index.html` 的 `<title>` 只是脚本加载前的兜底，改标题要两处一起改。favicon 仍是 `/images/kasdoor/brand/favicon.ico`，不要改成 Kumo 方标。

## 品牌

- 侧栏展开：横向 Logo `Kumo_logo_A`（浅色）/ `Kumo_logo_A_dark`（深色，白字）。旁边还有组名，现在是「钢铁侠」和副标题 `plan`。
- 侧栏收成图标：只用方形 `Kumo_icon` / `Kumo_icon_dark`。不要同时渲染方标和横版 Logo。
- 登录页：横向 Logo，不再加「Kumo」或「Shadcn Admin」文字。
- 深浅跟随应用的 `.dark` class，不是系统 `prefers-color-scheme`（favicon 除外）。

## 游客和登录

登录是 mock：任意合法邮箱 + 至少 7 位密码即成功，不校验账号。成功后名字固定为「钢铁侠」，邮箱用用户输入的。没有真实后端。

- 默认游客。左下角显示「游客 / 未登录」。菜单：登录（弹窗，不离开当前页）、注册（去 `/$lang/sign-up`）。
- 登录后左下角变成名字和邮箱。菜单：个人资料（`/$lang/settings`）、退出登录。
- 退出：清 `auth-store` 和 token cookie。普通页面停在原地并回到游客。当前页去掉语言前缀后，命中 `siteConfig.memberOnlyPrefixes`（现在只有 `/settings`）则回该语言首页。
- `/$lang/sign-in` 页面保留，给直接访问和以后的 OAuth。弹窗复用 `UserAuthForm`，传入 `onSuccess` 时不跳转。

侧栏里的 Settings 入口已删。设置页路由还在。

## 布局

- 左上：Logo + 组切换。`sidebar.teams` 现在只有一组。
- 顶栏：`topNav` 七个业务频道（行情、黄页、商机、招标、分析、钢铁联盟、联系我们）。
- 左下：用户菜单。
- 侧栏其余项里，General / Pages 仍是 shadcn-admin 演示（Dashboard、Tasks、Auth、Errors）。后续做模板净化时再删，不要顺手删掉 `features/products/`。

## 还没做

- `/{lang}` 已接上。公开页预渲染 / TanStack Start、hreflang、给搜索引擎的真实 HTML 还没有。纯前端阶段，不执行 JS 的抓取器停在 `/` 时看不到语言跳转。
- 英文站内容页还没有。`en.json` 除导航标题外仍是中文。
- 注册、忘记密码、OTP 主要是界面，没有真实提交。
- 路由守卫还没做：未登录仍可打开设置等页面，只是退出时会从会员页回首页。
- 演示页（tasks、apps、chats、users）和侧栏里的 Auth / Errors 入口还在。

## 改代码时

- 导航、组、会员页回退规则改 `web/src/config/site.ts`。
- 通用界面文案改 `web/src/locales/*.json`，组件用 `t()`。
- 新页面放进 `web/src/routes/$lang/`，`href` 不要自己加 `/zh`。
- 品牌只换 `web/public/brand/` 里的同名文件，或改 `kumo-brand.tsx`。
- 不要把 Kasdoor 的业务插图、验证码、头像并进 `public/brand/`。
- 未明确要求时不要提交 git。
