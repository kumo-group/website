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

- 默认游客。左下角显示「游客 / 未登录」。菜单：登录和注册都是弹窗，不离开当前页。注册成功后关掉注册框并打开登录框。点关闭可随时关掉，失败也不跳转。没有 `/$lang/sign-up` 页面，中英都一样。登录页、双栏登录页、忘记密码页上的注册入口也是这个弹窗。
- 登录后左下角变成名字和邮箱。菜单：个人资料（`/$lang/settings`）、退出登录。
- 退出：清 `auth-store` 和 token cookie。普通页面停在原地并回到游客。当前页去掉语言前缀后，命中 `siteConfig.memberOnlyPrefixes`（现在只有 `/settings`）则回该语言首页。
- `/$lang/sign-in` 页面保留，给直接访问。弹窗复用 `UserAuthForm`，传入 `onSuccess` 时不跳转。登录接 Go 之后，浏览器仍不跳转到 Casdoor。

侧栏里的 Settings 入口已删。设置页路由还在。

## 布局

- 左上：Logo + 组切换。`sidebar.teams` 现在只有一组。
- 顶栏：`topNav` 七个业务频道（行情、黄页、商机、招标、分析、钢铁联盟、联系我们）。
- 左下：用户菜单。
- 侧栏其余项里，General / Pages 仍是 shadcn-admin 演示（Dashboard、Tasks、Auth、Errors）。后续做模板净化时再删，不要顺手删掉 `features/products/`。

## 还没做

- `/{lang}` 已接上。公开页预渲染 / TanStack Start、hreflang、给搜索引擎的真实 HTML 还没有。纯前端阶段，不执行 JS 的抓取器停在 `/` 时看不到语言跳转。
- 英文站内容页还没有。`en.json` 除导航标题外仍是中文。
- 忘记密码、OTP 仍是旧界面。登录弹窗仍是本地 mock。注册页已按下面的 Casdoor 方案接上。
- 路由守卫还没做：未登录仍可打开设置等页面，只是退出时会从会员页回首页。
- 演示页（tasks、apps、chats、users）和侧栏里的 Auth / Errors 入口还在。

## Casdoor 身份

注册页已按本节实现：前端 mock 配置，文案在 `locales` 的 `signUp.*`。登录页和 Go 配置接口还没做。旧的登录弹窗仍是本地 mock。

身份中心是私有部署的官方 Casdoor，不改它的源码。测试实例：`https://auth.kumose.cc`，组织 `kmember`，应用 `kmemberapp`。组织名和应用名是下游部署配置，不写死在页面里，也不由用户填写。

Go 服务以后一次返回登录和注册两块配置（来自 `GET /api/get-application?id=admin/{应用名}`，再裁剪）。测试阶段不调 Go，前端用同一份数据结构 mock。当前 mock 按 `kmemberapp` 的真实配置填。页面不请求 `get-application`。

发验证码和提交注册由浏览器直接调 Casdoor，不再经 Go 转发。Client Secret 不进配置、不进页面。Casdoor 须允许本站跨域访问这些注册接口。登录不走这条路，见下面「登录」。

配置形状：

- 共用：`endpoint`、`organization`、`application`。
- `signup`：`enableSignUp`、`disableSelfSignup`、`passwordRule`（现在是 `AtLeast6`）、`signupItems`（`name`、`visible`、`required`、`rule`）。只保留用户要填的项：Username、Display name、Password、Confirm password、Email、Phone、Agreement。不要放 ID、Logo、Signup button、Providers。
- `signin`：应用和组织各自的 `disableSignin`、`signinMethods`（`name`、`rule`）、忘记密码是否显示。登录页还没做，但 mock 里要带上，避免以后再拆配置。

`kmemberapp` 现在的注册项：用户名、显示名、密码、确认密码、邮箱、协议都显示且必填；手机不显示。邮箱 `rule` 为 `Normal`。

注册页只读 `signup`：

- `enableSignUp` 为假，或 `disableSelfSignup` 为真：只提示不开放注册，不画表单。
- 其余按 `visible` 画字段。邮箱或手机的 `rule` 不是 `No verification` 时，必须先发验证码。`Normal` 就是要验证码，不是「只校验格式」。
- 验证码固定 6 位数字。有效期默认 10 分钟（Casdoor 的 `verificationCodeTimeout`，不在应用配置里）。本站只限制位数，不核对对错。
- 发码：`POST {endpoint}/api/send-verification-code`，表单字段 `applicationId=admin/{应用名}`、`type=email|phone`、`dest`、`method=signup`。手机另带 `countryCode`。接口不把验证码返回给调用方。
- 提交：`POST {endpoint}/api/signup`，带 `organization`、`application`、表单字段和 `emailCode` 或 `phoneCode`。成功失败只展示 Casdoor 的返回。
- 官方 Go SDK 的 `AddUser`、`SendEmail`、`SendSms` 不能用来做公开注册。`AddUser` 是管理员建号；后两个不生成注册要核的验证码。

### 登录

登录过程中浏览器不访问 Casdoor，只和 Go 通信。Go 再访问 Casdoor。

1. 用户在本站输入用户名和密码，浏览器把它们交给 Go。
2. Go 用该应用的 Client ID 和 Client Secret，向 `{endpoint}/api/login/oauth/access_token` 提交 `grant_type=password`、用户名和密码。
3. Casdoor 返回 `access_token`。Go 验证这个 token，确认用户，写下本站的登录 cookie。
4. 之后浏览器只带这张 cookie 访问 Go。Go 凭 cookie 识别用户、判断权限。

Client Secret 只在 Go 上。前端不换 token，也不保存权限。当前登录弹窗仍是本地 mock，这条还没接上。

`signinItems` 里的 Logo、语言、返回按钮是官方登录页装饰，不放进本站这份配置。社交登录这次不做。

该应用尚未配置真实邮件服务商。页面按验证码流程做；发信失败是环境问题。

## 改代码时

- 新建 Go 文件时，先复制 `server/template/template.go`，把 `package xxxxxxx` 改成目标包名，再写内容。不要从空文件写起，文件头的版权和 Apache 2.0 声明保留。
- 导航、组、会员页回退规则改 `web/src/config/site.ts`。
- 通用界面文案改 `web/src/locales/*.json`，组件用 `t()`。
- 新页面放进 `web/src/routes/$lang/`，`href` 不要自己加 `/zh`。
- 品牌只换 `web/public/brand/` 里的同名文件，或改 `kumo-brand.tsx`。
- 不要把 Kasdoor 的业务插图、验证码、头像并进 `public/brand/`。
- 未明确要求时不要提交 git。
