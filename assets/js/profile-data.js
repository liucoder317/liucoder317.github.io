"use strict";

// 页面内容统一在这里维护。项目进度、参数和实测条件以 foc-joint-servo/docs/test-log.md 与 can-motion-hub/README.md 为准。
// 证据等级：bench = 台架实测，host = 主机单测 / 离线构建，plan = 规划 / 进行中。
window.PROFILE_DATA = {
  meta: {
    handle: "liucoder317",
    role: "电机驱动 / 关节伺服嵌入式软件工程师",
    status: "社招 · 深圳 · 电机驱动 FOC / 关节伺服 / 具身底层运控",
    tagline: "在 STM32G431 上用纯 C（零 MCSDK）实现单关节 FOC 三环闭环与经典 CAN 500 kbps 运动控制；配套搭建 STM32G0B1 FreeRTOS 多轴 CAN 中枢，聚焦可复现台架证据与故障安全。",
  },
  nav: [
    { id: "overview", label: "概览" },
    { id: "cases", label: "调试案例" },
    { id: "flagship", label: "FOC 伺服" },
    { id: "projects", label: "多轴中枢" },
    { id: "evidence", label: "实测数据" },
    { id: "stack", label: "技术栈" },
    { id: "contact", label: "联系" },
  ],
  overview: {
    paragraphs: [
      "foc-joint-servo 已在 24 V 裸轴下完成 20 kHz 电流环、1 kHz 速度/位置串级闭环及 500 kbps / 200 Hz 经典 CAN 全项验收：连续 20 轮往返定位最大误差 0.008～0.010 rad、极差 ≤ 0.008 rad、0 丢帧，拔线锁存与急停不可绕过。",
      "配套公开仓 can-motion-hub 已完成 G0B1（FreeRTOS + FDCAN1 TX Queue）基础工程与零 HAL 协议库同步（Keil AC6 0 Error），下一阶段同步推进三板高负载急停压测与 foc-joint-servo v2.0 实机 Kt 标定及 20 kHz MIT 阻抗控制。",
    ],
    chips: ["STM32G431 / G0B1 / F405", "纯 C 三环 FOC", "Classic CAN 500 kbps", "FreeRTOS", "121 项主机单测"],
    // 首屏右侧的实测证据卡，图片取自 evidence.gallery 的第 galleryIndex 张。
    heroEvidence: {
      label: "台架实测",
      title: "M5 经典 CAN · 20 轮往返定位误差",
      preview: "assets/images/foc/m5_pos_repeat_20cycles.svg",
      galleryIndex: 0,
      stats: [
        { value: "≤ 0.010 rad", label: "20 轮最大稳态误差" },
        { value: "≤ 0.008 rad", label: "目标/零端极差" },
        { value: "14.51 µs", label: "含 CAN 快环峰值" },
      ],
      note: "24 V 裸轴 · 0 ↔ +12.566 rad @ 15 rad/s · 200 Hz 下发 0x401 / 上报 0x181 · 滚码不连续 0 次。",
    },
    kpis: [
      { value: "604.2 Hz", label: "锁轴电流环带宽", note: "14 点片内扫频，最坏相位裕度 83.9°", level: "bench" },
      { value: "0.008 rad", label: "CAN 往返稳态误差", note: "20 轮实测 0.010 / 0.008 rad，极差 ≤ 0.008 rad", level: "bench" },
      { value: "14.51 µs", label: "三环 + CAN 控制链峰值", note: "硬线 < 23.2 µs，超时 0 次，主栈 32.19%", level: "bench" },
      { value: "121 / 121", label: "主机单测与静态门禁", note: "GCC 单测 + Cppcheck + AC6 0 Error", level: "host" },
    ],
    quickBrief: {
      title: "30 秒面试官速览",
      subtitle: "按社招考察维度汇总可复核证据",
      items: [
        {
          kicker: "分层与质量",
          headline: "零 HAL 纯 C 核心 + 121 项单测",
          detail: "控制算法与协议库完全剥离芯片外设，GCC 单测 + Cppcheck + Keil AC6 0 Error 同步门禁。",
          href: "#flagship",
        },
        {
          kicker: "硬实时预算",
          headline: "20 kHz 快环 14.51 µs / 栈 32.19%",
          detail: "关键热路径与 Break ISR 落位 CCMRAM，24 V 裸轴 + CAN 负载零 overrun，主栈峰值 824 / 2560 B。",
          href: "#cases",
        },
        {
          kicker: "总线与故障安全",
          headline: "拔线锁存 0x0C · 急停不可绕过",
          detail: "独立 0x000 原子安全槽 + 接收顺序戳防逆序，拔线实测跳过 3 帧硬件滞留旧帧后 2 s 零自动重启。",
          href: "#evidence",
        },
        {
          kicker: "多轴扩展体系",
          headline: "双仓共享协议 · 三板联调推进中",
          detail: "can-motion-hub 采用 G0B1 FreeRTOS + FDCAN1 TX Queue，实编 0 Error，待测 70% 负载 ≤ 1 ms 急停分布。",
          href: "#projects",
        },
      ],
    },
  },
  // 四个“问题 → 分析 → 做法 → 结果”的实机调试案例，覆盖功率级、硬实时、机电整定与现场总线并发安全。
  cases: [
    {
      code: "01",
      title: "死区补偿反而让电流在零点自激",
      problem: "接入死区补偿后，零电流指令下实际电流被拉偏到 -0.17 A，并在过零区来回抖动。",
      analysis: "初版按实测电流决定补偿方向，在 ±0.08 A 线性过渡区相当于向电流环串入约 -3.7 Ω 负电阻，形成局部正反馈。",
      fix: "改为指令电流纯前馈消除反馈环负阻，并用阶跃积分辨识真实相电感（实测 350 µH vs 标称 80 µH）后按实测 R、L 重整定 PI。",
      results: [
        { value: "±0.01 A", label: "零点稳态" },
        { value: "3.47%", label: "超调（原 12.58%）" },
        { value: "0.55 ms", label: "上升（原 1.55 ms）" },
      ],
      galleryIndex: 3,
    },
    {
      code: "02",
      title: "反汇编定位快环超预算，CCMRAM 压回 13.48 µs",
      problem: "接入速度环后，200 rpm 裸轴测试中从 ADC 触发到写完三路 CCR 峰值冲到 15.75 µs，超出 14 µs 优化线。",
      analysis: "查链接映射与反汇编发现写 CCR 前存在多次 Flash 跨区 Veneer 跳转（sinf/cosf、占空比更新）以及残留的 64 位软件除法。",
      fix: "抽离慢路径与软除法，改写单次 Cody-Waite 多项式同算正余弦，将快环热路径与 Break 迁入零等待 CCMRAM；接入位置环与 CAN 负载后仍稳守 14.06～14.51 µs。",
      results: [
        { value: "13.48 µs", label: "速度闭环峰值" },
        { value: "14.51 µs", label: "含 CAN 满载峰值" },
        { value: "0 次", label: "快环超时" },
      ],
      galleryIndex: 1,
    },
    {
      code: "03",
      title: "42EM64 齿槽效应与 40 Hz 极限环四轮整定",
      problem: "位置环首动出现 -12.83 rad/s 反弹与 +0.101 rad 稳态残差；大幅提刚度后两端出现 40 Hz（±0.9 rad/s）微幅等幅振荡。",
      analysis: "42EM64 裸轴齿槽与静摩擦峰值吃掉 0.22～0.25 A，软刚度（0.10 A/rad）冲破齿槽后欠阻尼弹射；拉高刚度后回路穿越贴近 35.66 Hz 测速 LPF 相移区激发 40 Hz 极限环。",
      fix: "四轮系统收敛至 Kp_vel=0.025 / Ki_vel=0.90 / Kp_pos=18.0（v_debug=6.0 V）：避开 40 Hz 相移峰并加快末段静差积分收口，连续两遍 10 轮往返全部达标。",
      results: [
        { value: "0.008 rad", label: "第 2 遍最大误差" },
        { value: "≤ 0.008 rad", label: "两端重复极差" },
        { value: "0 次", label: "40 Hz 振荡复发" },
      ],
      galleryIndex: 0,
    },
    {
      code: "04",
      title: "FDCAN 硬件 TX FIFO 滞留旧帧与原子急停顺序戳",
      problem: "物理拔线看门狗锁存后插回 CAN 线，上位机先收到 3 帧断线前 OP_ENABLED 正常帧；同时代码审计暴露高优安全帧先消费后可能被队列中积压的旧使能指令逆序覆写。",
      analysis: "STM32G4 FDCAN 开启自动重传时，3 槽硬件 TX FIFO 会滞留断线前未 ACK 的旧反馈帧并在复通瞬间吐出；软件侧安全槽与普通 SPSC 队列缺少全局先后序。",
      fix: "为 0x000 急停与安全封波建立独立不可丢失原子槽，并为所有入站帧配单调顺序戳（rx_order_seq），在安全封波与使能提交边沿作废旧积压帧；台架实测复通跳过 3 帧滞留帧后稳定维持 0x0C 锁存 2 s 零自动重启。",
      results: [
        { value: "3 帧", label: "实测滞留旧帧定位" },
        { value: "0 次", label: "逆序误开波" },
        { value: "2 s 锁存", label: "插回零自动重启" },
      ],
      galleryIndex: null,
    },
  ],
  flagship: {
    name: "foc-joint-servo",
    subtitle: "单关节 FOC 伺服驱动器 · 纯 C · 零 MCSDK · 经典 CAN 500 kbps",
    repoUrl: "https://github.com/liucoder317/foc-joint-servo",
    license: "MIT",
    status: "v1.0 24 V 裸轴全项实测收官 · v2.0 标定与力控筹备中",
    summary: "基于 STM32G431CBU6 驱动 42EM64 PMSM。冷启动以 SPI 读 KTH7823 绝对角对齐零位，运行期以 4096 CPR ABZ 展开多圈机械角与软 M/T 测速；20 kHz 电流环、1 kHz 速度/位置串级闭环及经典 CAN 500 kbps 运动控制均已通过 24 V 裸轴台架验收。",
    architectureImage: {
      src: "assets/images/foc/foc_system_architecture.svg",
      title: "系统架构 · 初始设计参考",
      caption: "展示固件四层边界、三相功率级、采样保护及 CAN 通信链路（已测范围与下一阶段边界见下方路线图）",
      alt: "单关节 FOC 架构图，展示 STM32 固件分层、三相功率级、采样、保护及通信链路",
    },
    hardwareSpecs: [
      { label: "驱动板与总线", value: "STM32G431CBU6（170 MHz，10 KB CCMRAM），FD6288T 栅极驱动，60 V MOSFET，三路 5 mΩ 下桥采样 + 片内运放，SIT1050T 经典 CAN（R15 120 Ω 焊死），母线 18～38 V。" },
      { label: "电机与编码器", value: "42EM64 PMSM（24 V / 4 A / 0.15 N·m / 4000 rpm / 4 对极，直驱 Ø5 D 型轴）。KTH7823 同芯片 SPI + 1024 线 ABZ（4096 CPR）。实测 R_eff = 0.317 Ω，L_eff ≈ 350 µH，裸轴齿槽+静摩擦约 0.22～0.25 A。" },
    ],
    layers: [
      { path: "firmware/Core/", description: "CubeMX 初始化与中断分发入口，异常向量直连紧急封波" },
      { path: "firmware/bsp/", description: "功率级 PWM/ADC/COMP、SPI/ABZ 编码器、FDCAN 有界 ISR/SPSC/独立安全槽与主栈染色" },
      { path: "firmware/servo/", description: "控制调度、分级故障锁存、两层超时、servo_can 适配与 256 帧录波，零 HAL 依赖" },
      { path: "firmware/foc/", description: "坐标变换、SVPWM、死区前馈、电流/速度 PI、位置梯形规划（foc_pos）与片内扫频，零 HAL 依赖" },
      { path: "common/can_proto/", description: "经典 CAN 编解码（0x000/0x081/0x181/0x201/0x301/0x401/0x700）与六态机，双仓共享" },
    ],
    // 已验证阶段以公开测试日志为准。状态使用 done、active 或 planned。
    roadmap: [
      { code: "M0", status: "done", label: "工程骨架、CubeMX / Keil AC6 工程、时钟与心跳灯" },
      { code: "M1", status: "done", label: "20 kHz 中心对齐 PWM 与 500 ns 死区、双 ADC 同步采样、母线 UVP/OVP 与两级过流保护" },
      { code: "M2", status: "done", label: "手写 Clarke / Park / SVPWM 与开环 VF 带 42EM64 电机正反转" },
      { code: "M3", status: "done", label: "锁轴电流环：抗积分饱和、8 点 I-V 与电感辨识、死区前馈、片内扫频 604.2 Hz 伯德图" },
      { code: "M4", status: "done", label: "24 V 裸轴速度环与 27/26 V 再生限流、超速/堵转保护及 CCMRAM 热路径优化" },
      { code: "M5", status: "done", label: "单位置串级闭环 + 经典 CAN 500 kbps（200 Hz）、20 轮往返 ≤ 0.010 rad、急停与拔线 0x0C 锁存（v1.0）" },
      { code: "v2.0", status: "active", label: "下一阶段：双向扫描 + 反电动势双法 Kt 标定（≤ 5%）、Flash 齿槽/摩擦补偿表、20 kHz ABZ-PLL + 力矩域 MIT 阻抗与重力补偿" },
    ],
    docLinks: [
      { label: "仓库主页", url: "https://github.com/liucoder317/foc-joint-servo" },
      { label: "完整实测日志", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/test-log.md" },
      { label: "实时架构设计", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/architecture.md" },
      { label: "保护与安全设计", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/safety.md" },
      { label: "经典 CAN 协议", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/can_bus_protocol_v1.md" },
      { label: "速度阶跃 CSV", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/assets/m4_speed_step_500rpm.csv" },
    ],
  },
  // 项目二：与 foc-joint-servo 配套的多轴 CAN 运动控制中枢（诚实标注已建仓/验证中）。
  moreProjects: [
    {
      code: "PROJECT 02",
      name: "can-motion-hub",
      tag: "多轴 CAN 运动控制中枢 · STM32G0B1 (FreeRTOS) + STM32G431 (FOC) + STM32F405 (真隔离步进)",
      status: "已建仓 · 验证中",
      statusTone: "active",
      repoUrl: "https://github.com/liucoder317/can-motion-hub",
      protocolUrl: "https://github.com/liucoder317/can-motion-hub/blob/main/docs/can_bus_protocol_v1.md",
      summary: "面向跨异构节点（非隔离 FOC 关节 + 真隔离闭环步进滑台）的经典 CAN 500 kbps 主站调度与安全联锁验证平台。与 foc-joint-servo 共享同一份零 HAL 纯 C 协议库（common/can_proto），剥离消费级外设包袱，专注高负载总线实时性与物理故障注入。",
      verified: [
        "已完成公开仓库初始化与 common/can_proto 逐字节同步（与 foc-joint-servo SHA-256 一致）",
        "已生成干净的 master-g0b1 STM32CubeMX 工程（8 MHz HSE → 64 MHz、FreeRTOS CMSIS-V2、TIM14 时基、stack overflow=2、高水位统计）",
        "FDCAN1 已原生配置为 TX Queue 模式（TFQM=1，按 CAN ID 优先级仲裁，防低优帧阻塞 0x000 急停），Keil AC6 实编 0 Error / 0 Warning",
      ],
      planned: [
        "拉通 G0B1 ↔ G431 双板 500 kbps 闭环与心跳看门狗，接入 F405 真隔离步进从站（断电核验 58～62 Ω、MESS_GND=OL、B0505S ≤ 5.25 V）",
        "USBCAN 注入低优背景帧压至 70～80% 真实负载，逻辑分析仪实测 N ≥ 1000 次急停到双轴力矩切除延迟分布（目标 ≤ 1 ms）",
        "输出全项物理故障注入矩阵（断 H/L、短接、掉终端、Bus-Off 恢复、主站停跳）与 TEC/REC/RF0L 统计报告",
      ],
    },
  ],
  evidence: {
    // [测试项, 结果, 证据等级]
    benchTable: [
      ["经典 CAN 位置闭环（M5）", "500 kbps / 200 Hz，0 ↔ +12.566 rad 连测 2 遍 10 轮：最大稳态误差 0.010 / 0.008 rad，两端极差 ≤ 0.008 rad，滚码不连续 0 次", "bench"],
      ["急停、超时与拔线锁存", "运动超时 54.90 ms 进 QUICK_STOP、104.67 ms 回 IDLE；物理拔线锁存 0x0C，插回跳过 3 帧硬件滞留帧后 2 s 零自动重启", "bench"],
      ["三环 + CAN 实时与栈峰值", "双线 SWD + CAN 20 轮期间 TRGO2→CCR 峰值 14.06～14.51 µs（< 23.2 µs 硬线），overrun 0 次；主栈峰值 824 / 2560 B（32.19%）", "bench"],
      ["速度阶跃与再生限流", "24 V 裸轴 0 → 500 rpm 超调 7.33%（256 帧 0 故障，控制链峰值 13.48 µs）；1000 → 0 rpm 减速母线峰值 26.79 V（27/26 V 滞回）", "bench"],
      ["电流环频响（片内扫频）", "24 V 锁轴 14 点小信号扫频，闭环 -3 dB 带宽 604.2 Hz（离散模型 640.9 Hz），最坏相位裕度 83.9°", "bench"],
      ["1 A 电流阶跃与死区补偿", "指令电流纯前馈 + 实测 R/L 重整定后，上升时间 0.550 ms，超调由 12.58% 降至 3.47%，与模型 RMSE = 0.0214 A", "bench"],
      ["电机参数辨识与死区", "8 点正反向 I-V 拟合 R_eff = 0.317 Ω、死区压降 0.29 V（R² = 0.9997，等效死区 ~455 ns）；阶跃积分辨识 L_eff ≈ 350 µH", "bench"],
      ["抗积分饱和与保护锁存", "0.35 V 限幅给 1.4 A 指令连续 223 拍钳位不积分；实测母线过欠压、超速与 200 ms 净位移堵转锁存", "bench"],
      ["编码器冷启动与方向核对", "SPI 与 ABZ 计数比实测 15.997（理论 16），两侧逼近电零位标定抵消静摩擦滞后", "bench"],
      ["主机单测与静态门禁", "foc-joint-servo 121/121 GCC 主机单测全绿（FOC 41 / Servo 70 / CAN 10）、Cppcheck 通过、Keil AC6 0 Error / 0 Warning", "host"],
      ["can-motion-hub 主站基线", "STM32G0B1 FreeRTOS + FDCAN1 TX Queue 基础工程 Keil AC6 编译 0 Error / 0 Warning，待上板联调与 70% 负载急停压测", "host"],
    ],
    gallery: [
      {
        src: "assets/images/foc/m5_pos_repeat_20cycles.svg",
        title: "M5 经典 CAN · 20 轮往返定位误差",
        caption: "24 V 裸轴 0 ↔ +12.566 rad @ 15 rad/s，连测 2 遍最大稳态绝对误差 0.010 / 0.008 rad，两端极差 ≤ 0.008 rad，0 丢帧",
        alt: "M5 经典 CAN 500 kbps 20 轮往返定位实测误差折线与散点图，40 个端点全部落在 ±15 mrad 门限内",
      },
      {
        src: "assets/images/foc/m4_3_speed_step_500rpm.svg",
        title: "0 → 500 rpm 速度阶跃",
        caption: "24 V 裸轴，速度超调 7.33%，母线峰值 24.24 V，控制链峰值 13.48 µs，256 帧零故障",
        alt: "500 rpm 速度阶跃实测，转速峰值约 537 rpm，附 q 轴电流和母线电压波形",
      },
      {
        src: "assets/images/foc/m3_current_bode.svg",
        title: "电流环片内扫频伯德图",
        caption: "24 V 锁轴 50～2000 Hz 14 点小信号扫频与离散模型叠图，闭环带宽 604.2 Hz，最坏相位裕度 83.9°",
        alt: "电流环闭环幅频与相频伯德图，实测曲线与离散模型曲线基本重合",
      },
      {
        src: "assets/images/foc/m3_step_dt_comp.svg",
        title: "死区前馈后的 +1 A 电流阶跃",
        caption: "改为指令电流纯前馈并按实测 R、L 重整定后，上升时间 0.55 ms，超调由 12.58% 降至 3.47%",
        alt: "24 V 锁轴 1 A 电流阶跃响应与离散模型叠图",
      },
      {
        src: "assets/images/foc/iv_deadtime_fit.svg",
        title: "8 点双极性 I-V 拟合",
        caption: "分离相电阻 0.317 Ω 与死区压降 0.29 V，拟合 R² = 0.9997",
        alt: "8 点正反向稳态电流电压拟合图，过零处可见死区截距",
      },
      {
        src: "assets/images/foc/m3_step_sat035v.svg",
        title: "电压圆限幅与抗积分饱和",
        caption: "0.35 V 限幅下给 1.4 A 指令，连续 223 拍稳定钳位，退饱和无超调",
        alt: "电压限幅与抗饱和测试波形，输出电压平台贴合 0.35 V",
      },
      {
        src: "assets/images/foc/m1_pwm_6ch_adc_sync.png",
        title: "互补 PWM 与 ADC 采样对齐",
        caption: "逻辑分析仪实测 6 路互补 PWM、500 ns 死区与下桥中点 ADC 触发脉冲",
        alt: "逻辑分析仪显示六路互补 PWM 与采样脉冲对齐在下桥中点",
      },
      {
        src: "assets/images/foc/m2_4_vf_openloop_watch.png",
        title: "开环 VF 带电机运行",
        caption: "24 V 带 42EM64 开环旋转，三相电流之和 KCL 误差 0.045 A",
        alt: "Keil Watch 窗口中的 VF 开环运行状态和三相电流读数",
      },
    ],
    knownBoundaries: [
      "当前位置/速度/CAN 实测均为 24 V 裸轴工况；带载制动与惯量母线吸能待机械工装到货后专项核算。",
      "0.008～0.010 rad 为驱动器自持 KTH7823 编码器闭环读数（与芯片 INL 同量级），代表传感器意义下的闭环重复性，非外部激光/光学绝对精度。",
      "14.06～14.51 µs 统计从 ADC 触发至写完三路 CCR（含双线 SWD 刷屏争用），含 1 kHz 位置/速度慢环同拍的 PB9 最大高电平脉宽待逻辑分析仪补录。",
      "can-motion-hub 目前完成 G0B1 FreeRTOS + FDCAN1 TX Queue 编译与协议同步，三板 70～80% 负载急停延迟分布（目标 ≤ 1 ms）与故障注入待线材到货后上板取证。",
      "双 ADC 独立并行转换存在重叠窗口（ST 勘误 ES0431 §2.5.11），空载电流噪声约 ±0.05 A；COMP1 硬件过流覆盖 W 相单向，软件覆盖三相双向。",
      "CAN 急停广播属于功能级停机，不宣称具备功能安全等级（SIL/PL STO）。",
    ],
  },
  stack: [
    { label: "语言与主控", items: ["C11（零 HAL 核心层）", "STM32G431 / G0B1 / F405", "FreeRTOS (CMSIS-V2)", "Python（自动化台架验收与绘图）"] },
    { label: "外设与控制", items: ["TIM1 互补 PWM 与死区", "双 ADC 注入组同步采样", "COMP + DAC 硬件 Break", "KTH7823 SPI / ABZ", "20 kHz FOC 三环", "Classic CAN 500 kbps (FDCAN)"] },
    { label: "工程与测试", items: ["Keil MDK (AC6)", "STM32CubeMX", "MinGW GCC 主机单测", "Cppcheck 静态分析", "24 MHz 逻辑分析仪", "PCAN-USB / 限流电源"] },
    { label: "下一阶段深化", items: ["双法 Kt 标定与误差预算", "齿槽 / 摩擦前馈补偿", "20 kHz ABZ-PLL 与 MIT 阻抗", "70% 总线负载故障注入矩阵"] },
  ],
  contact: {
    githubUrl: "https://github.com/liucoder317",
    githubLabel: "github.com/liucoder317",
    email: "",
    location: "深圳",
    title: "社招求职中 · 电机驱动 FOC / 关节伺服 / 具身底层运控",
    note: "所有核心代码、实测波形与原始日志均在 GitHub 公开，欢迎通过 GitHub 主页或仓库 Issue 交流技术细节。",
  },
};
