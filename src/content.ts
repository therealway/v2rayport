import type { Guide } from './types';

export const GUIDES: Guide[] = [
  {
    slug: 'v2rayn-guide',
    title: 'V2rayN 使用教程：下载、导入订阅与系统代理设置（Windows）',
    description: 'Windows 下 V2rayN 怎么用？从官方 GitHub 下载、导入 V2ray 免费节点 TXT 订阅、更新订阅、测速选节点到开启系统代理，一步步教会你。',
    h1: 'V2rayN 使用教程：下载、导入订阅与系统代理设置',
    published: '2026-12-03', modified: '2026-12-16', readingMinutes: 5, tag: 'V2rayN',
    html: `<p>V2rayN 是 Windows 平台上历史最久、用户最多的 V2ray 图形客户端之一，支持 VMess、VLESS、Trojan、Shadowsocks、Hysteria2 等协议。本文介绍如何下载 V2rayN、导入 V2rayPort 每天更新的 TXT 订阅并正常上网。</p>
<h2>一、下载 V2rayN</h2>
<p>打开 <a href="/clients/v2rayn/">V2rayN 客户端页</a> 查看最新版本与安装包校验值，或直接前往 <a href="https://github.com/2dust/v2rayN/releases" target="_blank" rel="noopener nofollow">2dust/v2rayN 官方 Releases</a> 下载。Windows 用户推荐带桌面运行时的 self-contained 压缩包，解压后运行 <code>v2rayN.exe</code>。</p>
<h2>二、导入 TXT 订阅</h2>
<ol><li>回到 <a href="/">V2rayPort 首页</a>，复制「V2ray / 小火箭通用订阅（TXT）」链接；</li><li>打开 V2rayN，点击顶部菜单「订阅」→「订阅设置」；</li><li>「备注」随意填写（如 V2rayPort），「地址」粘贴订阅链接，勾选启用并确定；</li><li>点击「订阅」→「更新订阅」，节点列表会刷新。</li></ol>
<h2>三、选节点与开启代理</h2>
<ul><li>选中节点列表下方「测速」→「测试服务器真连接延迟」，选延迟低、可用的节点；</li><li>右键任务栏 V2rayN 图标，选择「系统代理」→「自动配置系统代理」；</li><li>路由建议保持「绕过大陆地址」，国内网站直连体验更好。</li></ul>
<h2>四、常见问题</h2>
<h3>更新订阅提示解析失败</h3><p>确认复制的是 TXT 订阅链接且没有多余空格；如果链接是 YAML，请使用 Clash 系客户端或先转换成 TXT。</p>
<h3>节点显示正常但网页打不开</h3><p>检查底部状态栏是否已开启系统代理；再换一个节点测试，免费节点可能个别失效。</p>
<p>更多问题见 <a href="/guides/nodes-timeout-fix/">节点超时排查指南</a>。</p>`,
    faq: [
      { q: 'V2rayN 和 v2rayNG 的订阅链接通用吗？', a: '通用。两者都使用 Base64 编码的 TXT 订阅链接，V2rayN 可用于 Windows，v2rayNG 用于 Android。' },
      { q: 'V2rayN 支持 Hysteria2 和 VLESS Reality 吗？', a: '新版 V2rayN 内置 Xray / sing-box 内核，支持 Hysteria2 与 VLESS Reality 等新协议，建议从官方 Releases 下载最新版。' },
    ],
  },
  {
    slug: 'v2rayng-guide',
    title: 'v2rayNG 使用教程：安卓手机导入订阅与分应用代理设置',
    description: 'Android 手机怎么用 v2rayNG？从 GitHub 下载 APK、导入免费节点订阅链接、更新订阅、开启 VPN 连接以及分应用代理设置。',
    h1: 'v2rayNG 使用教程：安卓手机导入订阅与分应用代理设置',
    published: '2026-12-05', modified: '2026-12-16', readingMinutes: 4, tag: 'v2rayNG',
    html: `<p>v2rayNG 是 Android 上最常用的 V2ray 客户端，界面简单、支持订阅分组。下面介绍如何用 v2rayNG 导入 V2rayPort 的免费节点订阅。</p>
<h2>一、安装 v2rayNG</h2>
<p>前往 <a href="/clients/v2rayng/">v2rayNG 客户端页</a> 查看最新版本，或到 <a href="https://github.com/2dust/v2rayNG/releases" target="_blank" rel="noopener nofollow">2dust/v2rayNG Releases</a> 下载 <code>.apk</code> 安装包。请从官方渠道下载，避免第三方修改版。</p>
<h2>二、导入订阅链接</h2>
<ol><li>在本站首页复制 TXT 订阅链接，通过微信/邮件发到手机或直接手机浏览器复制；</li><li>打开 v2rayNG，点击左上角菜单「≡」→「订阅分组设置」；</li><li>点击右上角「+」，备注随意，地址粘贴订阅链接，点击右上角「✓」保存；</li><li>返回主界面，点右上角「⋮」→「更新订阅」。</li></ol>
<h2>三、连接与路由</h2>
<ul><li>点节点列表中的节点即可选中；点右下角「V」按钮首次会请求创建 VPN 连接，允许即可；</li><li>顶部「路由模式」推荐选择「绕过局域网及大陆地址」；</li><li>在「设置」→「分应用代理」中可以只让指定应用走代理，其它应用直连。</li></ul>
<h2>四、常见问题</h2>
<h3>更新订阅后为空</h3><p>检查链接是否被聊天软件截断；建议用手机浏览器打开订阅链接确认能下载到内容。</p>
<h3>连接后部分 App 无法上网</h3><p>尝试关闭分应用代理或切换路由模式；个别应用有代理检测，可尝试切换其它节点。</p>`,
    faq: [
      { q: 'v2rayNG 免费吗？', a: 'v2rayNG 是开源免费软件，从官方 GitHub Releases 下载即可。' },
      { q: 'v2rayNG 和 V2rayN 哪个好用？', a: 'v2rayNG 面向 Android 手机，V2rayN 面向 Windows 桌面，按设备选择即可，订阅链接格式相同。' },
    ],
  },
  {
    slug: 'shadowrocket-guide',
    title: '小火箭 Shadowrocket 使用教程：iOS 导入订阅与规则模式设置',
    description: 'iPhone / iPad 用小火箭（Shadowrocket）怎么导入免费节点订阅？添加订阅、更新节点、选择规则或全局路由、测速与常见问题解答。',
    h1: '小火箭 Shadowrocket 使用教程：iOS 导入订阅与规则模式设置',
    published: '2026-12-07', modified: '2026-12-16', readingMinutes: 4, tag: '小火箭',
    html: `<p>Shadowrocket（俗称「小火箭」）是 iOS 平台上最受欢迎的代理客户端之一，支持 Shadowsocks、VMess、VLESS、Trojan、Hysteria2 等协议和 Base64 订阅链接。</p>
<h2>一、准备客户端</h2>
<p>在 App Store 搜索 Shadowrocket 购买下载（需要非中国大陆区 Apple ID）。iOS 上还有 Stash、Egern、Loon 等替代品，操作方式类似。</p>
<h2>二、导入免费节点订阅</h2>
<ol><li>在 V2rayPort 首页复制「V2ray / 小火箭订阅（TXT）」链接；</li><li>打开 Shadowrocket，点击右上角「+」；</li><li>类型选择「订阅（Subscribe）」，URL 一栏粘贴订阅链接，点击「完成」；</li><li>回到首页，在「订阅」分组下点击「更新」，节点列表会加载当天节点。</li></ol>
<h2>三、连接与路由模式</h2>
<ul><li>打开顶部开关，系统提示添加 VPN 配置时允许（需输入锁屏密码或面容 ID）；</li><li>「全局路由」推荐选「配置」或「规则」：国内网站直连、国外自动走代理；临时排查可切「代理」；</li><li>点击节点右侧「i」可以测试延迟，选择绿色低延迟节点。</li></ul>
<h2>四、常见问题</h2>
<h3>更新订阅没有任何节点</h3><p>检查是否粘贴了 TXT 订阅链接且完整无空格；先在 Safari 打开订阅链接确认能下载内容，再回到小火箭更新。</p>
<h3>节点全部超时</h3><p>免费节点可能已更新换代，回到首页复制最新订阅重新更新；若仍全部超时，请检查系统时间是否为自动设置。</p>`,
    faq: [
      { q: '小火箭能直接导入 Clash 订阅吗？', a: 'Shadowrocket 主要支持 Base64 TXT 订阅和部分 Clash 配置，为了兼容性建议优先使用本站的 TXT 订阅链接。' },
      { q: 'Shadowrocket 是免费的吗？', a: 'Shadowrocket 是付费应用，需要在 App Store 一次性购买。' },
    ],
  },
  {
    slug: 'nodes-timeout-fix',
    title: '节点全部超时怎么办？V2rayN / v2rayNG / 小火箭通用排查指南',
    description: 'V2rayN、v2rayNG、Shadowrocket（小火箭）节点全部超时、连不上？整理了 8 个通用排查步骤，从订阅更新、系统时间到 DNS 与路由模式逐一解决。',
    h1: '节点全部超时怎么办？V2rayN / v2rayNG / 小火箭通用排查指南',
    published: '2026-12-09', modified: '2026-12-16', readingMinutes: 6, tag: '故障排查',
    html: `<p>「节点全部超时」是使用免费节点最常见的问题。它可能来自节点本身失效，也可能是本机时间、DNS、网络或配置问题。以下 8 步适用于 V2rayN、v2rayNG、小火箭以及其它主流客户端。</p>
<h2>1. 确认订阅是否已更新</h2><p>免费节点每天更新，例如昨天的链接今天可能已失效。回到 V2rayPort 首页复制当天最新订阅，在客户端中「更新订阅」后重新测速。</p>
<h2>2. 校准系统时间</h2><p>VMess / VLESS / Trojan 等协议依赖时间戳校验，设备时间误差超过几分钟会导致全部节点连接失败。打开系统「自动设置日期与时间」。</p>
<h2>3. 检查本地网络与 DNS</h2><p>切换 Wi-Fi / 手机热点测试是否为宽带问题；把 DNS 改为 <code>223.5.5.5</code> 或 <code>119.29.29.29</code>；关闭代理软件再重新开启。</p>
<h2>4. 切换路由 / 全局模式测试</h2><p>临时切到全局模式：全局可用说明节点正常，问题在分流规则或路由设置；全局仍超时说明节点失效或网络拦截。</p>
<h2>5. 只保留一个代理客户端</h2><p>手机或电脑不要同时开启多个代理 App / VPN / 浏览器代理插件，避免端口与 VPN 配置冲突。</p>
<h2>6. 查看日志定位报错</h2><p>v2rayNG 可在日志页面、V2rayN 可在底部日志查看报错：<code>i/o timeout</code> 多为节点不可达；<code>dns resolve failed</code> 是 DNS 解析失败。</p>
<h2>7. 更新客户端到最新版本</h2><p>旧版客户端可能缺少新协议支持（如 Hysteria2、VLESS Reality）。从 <a href="/clients/">V2rayPort 客户端页</a> 查看各客户端最新版本与校验值。</p>
<h2>8. 换用 YAML 订阅或其它节点</h2><p>如果 TXT 全部超时，可以尝试本站提供的 YAML 订阅配合 Clash 系客户端，或等待次日更新。</p>
<p>免费节点不保证稳定性，请合理安排使用并遵守当地法律法规。</p>`,
    faq: [
      { q: '为什么节点昨天正常今天全部超时？', a: '免费节点可能已经失效或被替换。请回首页复制最新订阅并更新，再重新测速。' },
      { q: '只有个别节点超时正常吗？', a: '正常。免费节点质量不一，选择延迟正常的节点使用即可。' },
    ],
  },
  {
    slug: 'dns-leak-guide',
    title: 'DNS 泄露是什么？怎么检测与修复（2026 新手向）',
    description: 'DNS 泄露是什么、有什么危害，如何检测自己是否 DNS 泄露，以及 Clash / V2rayN / 小火箭下如何通过开启 fake-ip、DoH 或关闭系统 DNS 来修复。',
    h1: 'DNS 泄露是什么？怎么检测与修复',
    published: '2026-12-11', modified: '2026-12-16', readingMinutes: 5, tag: '网络安全',
    html: `<p>很多人以为开了代理就万事大吉，但 <strong>DNS 泄露</strong> 会让你的 DNS 查询仍然通过本地运营商进行，暴露你访问了哪些网站，甚至导致网站打不开或变慢。</p>
<h2>一、什么是 DNS 泄露</h2><p>当你访问一个域名时，设备需要先把它解析成 IP 地址。如果这个解析请求没有经过代理/加密通道，而是直接发给了本地网络运营商的 DNS 服务器，就发生了 DNS 泄露。</p>
<h2>二、如何检测</h2><ol><li>打开代理后访问 DNS 泄露检测网站（如 dnsleaktest.com 或 browserleaks.com/dns）；</li><li>如果结果里出现你所在地区运营商的 DNS，而不是节点所在国家/地区的 DNS，说明存在泄露；</li><li>也可以在 Clash 日志中观察是否出现 <code>dns resolve failed</code> 或本地 DNS 请求。</li></ol>
<h2>三、怎么修复</h2>
<ul><li><strong>Clash / Mihomo</strong>：启用配置中的 <code>dns.enable</code> 与 <code>enhanced-mode: fake-ip</code>，让域名解析交给代理内核处理；</li><li><strong>开启 TUN 模式</strong>：Clash Verge Rev 的 TUN 模式可以接管系统级 DNS，减少泄露；</li><li><strong>系统 / 浏览器 DoH</strong>：在浏览器开启「安全 DNS」，系统网络设置中配置加密 DNS；</li><li><strong>V2rayN / v2rayNG</strong>：更新到新版内核并启用内置 DNS（如 <code>1.1.1.1</code>、<code>8.8.8.8</code>），或使用支持 fake-ip 的客户端；</li><li><strong>小火箭</strong>：在配置中开启「DNS 覆盖」或使用默认配置规则。</li></ul>
<h2>四、修复后的检查</h2><p>再次访问 DNS 泄露检测网站，确认 DNS 服务器显示为节点所在地区或公共加密 DNS，而不是本地运营商；同时测试常用网站访问是否正常。</p>
<p>如需今日免费节点，请回到 <a href="/">V2rayPort 首页</a> 获取订阅。</p>`,
    faq: [
      { q: 'DNS 泄露有什么危害？', a: '可能暴露你访问的域名记录给本地运营商，影响隐私；也可能因为 DNS 被污染导致部分网站无法访问或速度变慢。' },
      { q: '开了 TUN 模式就不会 DNS 泄露了吗？', a: 'TUN 模式配合 fake-ip / 内置 DNS 通常能大幅减少泄露，但仍建议用检测网站实际验证。' },
    ],
  },
];

export const GUIDE_BY_SLUG = new Map(GUIDES.map((g) => [g.slug, g]));

export const STATIC_PAGES: Record<string, { title: string; description: string; h1: string; html: string }> = {
  about: {
    title: '关于我们 - V2rayPort',
    description: '了解 V2rayPort（v2rayport.com）：每天更新 V2ray / 小火箭免费节点订阅，整理客户端最新版本、下载量与校验值，并提供导入教程与排错指南。',
    h1: '关于 V2rayPort',
    html: `<p><strong>V2rayPort（v2rayport.com）</strong>是一个面向 V2ray 与 Shadowrocket（小火箭）用户的中文站点。我们每天整理并发布免费节点订阅（TXT / YAML），同时自动统计 V2rayN、v2rayNG、Hiddify、Clash Verge Rev、sing-box、Mihomo 等客户端的最新版本、发布时间、安装包体积、下载量与 SHA256 校验值。</p>
<h2>我们做什么</h2><ul><li><strong>每日订阅</strong>：每天更新 V2ray / 小火箭通用 TXT 订阅与 Clash YAML 订阅，并统计节点数量、协议与地区分布；</li><li><strong>客户端情报</strong>：从官方 GitHub Releases 获取客户端版本信息，提供校验值方便用户确认安装包完整性；</li><li><strong>教程与排错</strong>：V2rayN、v2rayNG、小火箭导入教程，节点超时排查与 DNS 泄露修复。</li></ul>
<h2>内容来源与编辑原则</h2><p>节点数据来自公开分享的免费节点源，经过程序解析与统计；客户端信息来自各项目官方 GitHub Releases。文章由编辑团队结合使用经验撰写并定期复核，不推荐来源不明的软件。</p>
<h2>免责声明</h2><p>本站免费节点仅用于学习、研究与网络连通性测试，不保证可用性与稳定性。请遵守所在地区法律法规，使用者自行承担相应责任。</p>
<h2>联系我们</h2><p>内容纠错、合作或侵权投诉请联系 <a href="mailto:contact@v2rayport.com">contact@v2rayport.com</a>。</p>`,
  },
  privacy: {
    title: '隐私政策 - V2rayPort',
    description: 'V2rayPort 隐私政策：访问日志、匿名统计与第三方服务说明。',
    h1: '隐私政策',
    html: `<p>本隐私政策说明 V2rayPort（v2rayport.com）在你访问时如何处理相关信息。</p>
<h2>我们收集的信息</h2><ul><li><strong>访问日志</strong>：CDN 与服务器会记录常规请求信息（IP、User-Agent、时间、路径），仅用于安全防护与故障排查；</li><li><strong>匿名访问统计</strong>：使用不依赖 Cookie 的聚合统计了解页面访问量；</li><li><strong>你主动提供的信息</strong>：邮件联系时我们仅用你的邮箱回复。</li></ul>
<h2>第三方服务</h2><p>本站托管于 Cloudflare；客户端信息通过 GitHub API 公开获取；教程中链接的第三方网站有独立隐私政策。</p>
<h2>联系我们</h2><p>如需查询、更正或删除你主动提供的个人信息，请联系 <a href="mailto:contact@v2rayport.com">contact@v2rayport.com</a>。</p>`,
  },
  contact: {
    title: '联系我们 - V2rayPort',
    description: '联系 V2rayPort 团队：内容纠错、侵权投诉、合作与反馈。',
    h1: '联系我们',
    html: `<p>欢迎通过以下方式联系 V2rayPort 团队：</p><ul><li><strong>电子邮箱</strong>：<a href="mailto:contact@v2rayport.com">contact@v2rayport.com</a></li><li><strong>处理时效</strong>：一般问题 1–3 个工作日内回复</li></ul>
<h2>常见事项</h2><h3>订阅更新 / 节点失效</h3><p>免费节点每天更新，如当天节点质量不佳请等待次日更新，无需单独反馈。</p>
<h3>内容纠错</h3><p>发现教程有误或客户端信息过时，欢迎邮件告知页面地址与问题描述。</p>
<h3>侵权投诉</h3><p>请邮件说明具体页面、权利证明与联系方式，我们会依法及时处理。</p>`,
  },
};
