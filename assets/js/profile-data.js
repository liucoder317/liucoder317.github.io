"use strict";

// 工程档案统一数据维护文件。
// 事实口径以 foc-joint-servo/docs/test-log.md 与 can-motion-hub/docs/test-log.md（截至 2026-12-21）为准。
window.PROFILE_DATA = {
  meta: {
    handle: "liucoder317",
    title: "嵌入式软件工程师 · 电机控制与关节伺服",
    metaLine: "liucoder317 · 深圳 · 3 年伺服与步进驱动器研发背景（STM32 / 功率级保护 / CANopen & EtherCAT 联调 / 量产产测）",
    summary: "结合工业驱动器研发经验，自建电机台架开源了 STM32G431 有感三环 FOC 伺服驱动器与 STM32G0B1 FreeRTOS 多轴 CAN 主站。下列数据与波形均来自实机采集和离线复算脚本，未验证边界在文末如实列出。",
    githubUrl: "https://github.com/liucoder317",
    focLogUrl: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/test-log.md",
    canLogUrl: "https://github.com/liucoder317/can-motion-hub/blob/main/docs/test-log.md",
  },
  nav: [
    { id: "overview", label: "核心实测" },
    { id: "projects", label: "公开工程" },
    { id: "cases", label: "排障案例" },
    { id: "evidence", label: "数据与边界" },
    { id: "background", label: "背景与能力" },
  ],
  // 首屏四项核心实测指标（横向规格条，全站不重复堆叠）
  metrics: [
    {
      label: "电流环闭环带宽",
      value: "604.2 Hz",
      note: "24 V 锁轴 14 点片内扫频，反推开环相位裕度 83.9°",
    },
    {
      label: "+1 A 电流阶跃超调",
      value: "3.47%",
      note: "指令电流死区前馈从 12.58% 降至此，上升 0.55 ms",
    },
    {
      label: "含慢环全 ISR 最大脉宽",
      value: "28.00 µs",
      note: "884,757 拍 0 超时；快环 TRGO2 到写 CCR 峰值 14.51 µs",
    },
    {
      label: "双板高负载急停延迟",
      value: "383.7 µs",
      note: "75～80% 总线负载 30/30 轮最大值（≤ 1 ms，0 错帧）",
    },
  ],
  // 首屏交互波形舞台（4 张核心实测图，点击可放大）
  stageCharts: [
    {
      tab: "电流环扫频伯德图",
      src: "assets/images/foc/m3_current_bode.svg",
      title: "电流环片内扫频伯德图（14 点实测）",
      caption: "24 V 锁轴 50～2000 Hz 14 点片内正交扫频。实测闭环 -3 dB 带宽 604.2 Hz，分段 ZOH 修正 Z 模型预测 636.0 Hz（偏差 -5.0%，幅值 RMSE 0.17 dB，相位 RMSE 2.04°），反推开环相位裕度 83.9°。",
      alt: "电流环闭环幅频与相频伯德图，实测曲线与分段 ZOH 离散模型基本重合",
    },
    {
      tab: "+1 A 电流阶跃",
      src: "assets/images/foc/m3_step_dt_comp.svg",
      title: "死区前馈与实板参数校准后的 +1 A 电流阶跃",
      caption: "改用指令电流判向做死区前馈并按实测参数（R_eff = 0.317 Ω，L_eff ≈ 350 µH）重算 PI 后，上升时间 0.550 ms，超调从 12.58% 降至 3.47%，与模型 RMSE 0.0184 A。",
      alt: "24 V 锁轴 1 A 电流阶跃实测与分段 ZOH 离散模型叠图",
    },
    {
      tab: "500 rpm 速度阶跃",
      src: "assets/images/foc/m4_3_speed_step_500rpm.svg",
      title: "24 V 裸轴 0 到 500 rpm 速度阶跃",
      caption: "24 V 裸轴工况，速度超调 7.33%，稳定时间 146 ms，母线电压峰值 24.24 V，快环控制链峰值 13.48 µs，256 帧零故障。",
      alt: "0 到 500 rpm 速度阶跃实测曲线，附 q 轴电流和母线电压波形",
    },
    {
      tab: "CAN 20 轮往返定位",
      src: "assets/images/foc/m5_pos_repeat_20cycles.svg",
      title: "经典 CAN 500 kbps · 20 轮往返定位误差",
      caption: "24 V 裸轴 0 与 +12.566 rad 间以 200 Hz 下发 0x401 位置指令，连测两遍各 10 轮：最大稳态误差 0.010 / 0.008 rad（自身编码器反馈），两端极差 ≤ 0.008 rad，0 丢帧。",
      alt: "经典 CAN 500 kbps 20 轮往返定位误差折线图，40 个端点全部落在门限内",
    },
  ],
  // 两个公开工程
  projects: {
    foc: {
      name: "foc-joint-servo",
      repoUrl: "https://github.com/liucoder317/foc-joint-servo",
      status: "v1.0 24 V 裸轴实测完成 · v2.0 标定与力控筹备中",
      subtitle: "单关节 PMSM 伺服驱动器 · STM32G431CBU6 · 纯 C 非 MCSDK · Classic CAN 500 kbps · MIT",
      summary: "20 kHz 电流环采用裸机中断避免 RTOS 切换抖动，1 kHz 速度与位置环串级闭环。同一颗 KTH7823 上电用 SPI 读绝对角对齐零位，运行期用 TIM4 硬件四倍频计 4096 CPR ABZ 并在 1 kHz 环内差分测速。算法、状态机与 CAN 协议剥离外设句柄，PC 端维护 138 项 GCC 单元测试与 Cppcheck 零告警门禁。",
      specs: [
        { label: "驱动板与功率级", value: "STM32G431CBU6（170 MHz，10 KB CCMRAM），FD6288T 栅极驱动，BSC0702LS 三相逆变桥，三路 5 mΩ 下桥采样与片内运放，SIT1050T 经典 CAN（R15 120 Ω 焊死）。" },
        { label: "电机与编码器", value: "42EM64 表贴式 PMSM（24 V / 4 A / 0.15 N·m / 4 对极）；KTH7823（SPI 绝对角 + 1024 线 ABZ / 4096 CPR）。实测 R_eff = 0.317 Ω，V_dead = 0.29 V，L_eff ≈ 350 µH，裸轴齿槽与静摩擦约 0.22～0.25 A。" },
        { label: "离线校验与构建", value: "Keil AC6 V6.19 全编 0 Error / 0 Warning；PC 端 GCC + BSP Mock 单元测试 138/138 通过；Cppcheck 零告警；Python 统一复算脚本 3/3 通过。" },
      ],
      architectureImage: {
        src: "assets/images/foc/foc_system_architecture.svg",
        title: "foc-joint-servo 系统架构与固件边界",
        caption: "展示固件五层边界、三相功率级、采样保护与经典 CAN 通信链路（架构设计参考图，已测与待测范围见下方阶段进度与边界清单）。",
        alt: "单关节 FOC 伺服驱动器系统架构图，展示 STM32 固件分层、功率级与通信链路",
      },
      layers: [
        ["firmware/Core/", "CubeMX 初始化、外设时钟与中断入口，异常向量直连紧急封波", "调用 HAL"],
        ["firmware/bsp/", "功率级 PWM/ADC/COMP、SPI/ABZ 编码器、FDCAN 队列驱动与主栈染色，向外暴露业务语义接口", "调用 HAL"],
        ["firmware/servo/", "控制调度、分级故障锁存、两层超时、CAN 适配与 256 帧录波", "纯 C 零 HAL"],
        ["firmware/foc/", "Clarke/Park/SVPWM、死区前馈、电流与速度 PI、位置规划与片内扫频", "纯 C 零 HAL"],
        ["common/can_proto/", "经典 CAN 编解码（0x000/0x081/0x181/0x201/0x301/0x401/0x700）与六态机，双仓共享", "纯 C 零 HAL"],
      ],
      milestones: [
        { code: "M0", status: "done", label: "工程骨架与时钟" },
        { code: "M1", status: "done", label: "PWM、采样与保护" },
        { code: "M2", status: "done", label: "手写 FOC 与 VF 开环" },
        { code: "M3", status: "done", label: "电流环辨识与扫频" },
        { code: "M4", status: "done", label: "速度环与 CCMRAM" },
        { code: "M5", status: "done", label: "位置环与 CAN（v1.0）" },
        { code: "v2.0", status: "active", label: "Kt 标定与 MIT 阻抗" },
      ],
      docLinks: [
        { label: "仓库主页", url: "https://github.com/liucoder317/foc-joint-servo" },
        { label: "完整实测日志", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/test-log.md" },
        { label: "实时架构设计", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/architecture.md" },
        { label: "保护与安全设计", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/safety.md" },
        { label: "经典 CAN 协议", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/can_bus_protocol_v1.md" },
        { label: "速度阶跃 CSV", url: "https://github.com/liucoder317/foc-joint-servo/blob/main/docs/assets/m4_speed_step_500rpm.csv" },
      ],
      demoLinks: [
        { label: "3D 关节与手轮装配评审", url: "demos/foc-joint-review.html" },
        { label: "v2.0 摆臂力矩台架示意", url: "demos/foc-swing-arm.html" },
      ],
    },
    hub: {
      name: "can-motion-hub",
      repoUrl: "https://github.com/liucoder317/can-motion-hub",
      status: "G0B1 ↔ G431 双板高负载实测通过 · F405 新从站待接入",
      subtitle: "基于 FreeRTOS 的异构多执行器 CAN 运动控制系统 · STM32G0B1 + G431 + F405 · Classic CAN 500 kbps · MIT",
      summary: "面向旋转关节（非隔离 FOC 伺服）与直线滑台（隔离闭环步进）的一主两从架构，复用同一套纯 C 协议与状态机。主站拆分安全处理、5 ms 周期调度和串口遥测三个 FreeRTOS 任务；FDCAN1 发送队列固定为 0x000 急停留槽，并以单调故障代次（fault_gen）绑定短关中断临界区，防止清故障后残留旧使能指令引发误启动。",
      nodes: [
        ["master-g0b1/", "STM32G0B1CBT6（64 MHz / FreeRTOS CMSIS-V2 / FDCAN1 + TJA1051T/3）", "多轴调度、100 ms 心跳、急停抢占（中间节点，拔除 120 Ω）"],
        ["foc-joint-servo", "STM32G431CBU6 + 42EM64 + KTH7823 + SIT1050T", "旋转关节伺服从站（左端节点，保留板载 120 Ω）"],
        ["slave-f405/", "STM32F405RGT6 + TMC2209 + MT6701 + 隔离 CAN（B0505S + CA-IS3742HN + TJA1050T）", "直线滑台闭环步进与限位联锁（右端节点，保留 120 Ω）"],
      ],
      verified: [
        "离线门禁：G0B1 主站 34/34 主机单测通过，Cppcheck 9 TU 零告警，Keil ARMCC V5.06 全编 0 Error / 0 Warning（Flash 28.8 KB / SRAM 27.0 KB）。",
        "物理并线与断电核验：三板 20 AWG 线束并线，单板 G431 R15 = 118.7 Ω，整线净阻 63.2 Ω，未插电 F405 隔离侧 MESS_GND 对功率地 OL。",
        "G0B1 ↔ G431 双板联调（F405 未通电仅作无源端接）：500 kbps 持续通信约 390,297 帧状态反馈零错帧、零溢出；验证无瞬跳使能、6283/0 mrad 定位、35000 mrad 越界拒收、编码器故障跨板急停、两步解锁与主站断电重启 6 ms 同步锁存。",
        "高负载急停压测：75～80% 真实 CAN 负载下 30/30 轮急停延迟 min 149.3 / P50 237.9 / P95 378.9 / max 383.7 µs（≤ 1.0 ms，入槽到 MOE=0 严格上界）；三任务栈峰值 25% / 34% / 40%。",
        "F405 既有单板验证：前期已完成 TMC2209 梯形/三角形加减速（8 细分 25 圈 6600 Hz）、MT6701 1024 线配置与 10 ms 闭环修正（20 mm / 4000 步输出 3990 脉冲）、原点极性排障，以及早期 G0B1 ↔ F405 隔离 CAN 500 kbps 双板连通（60.1 Ω）。",
      ],
      planned: [
        "按共享 can_proto 协议净室编写 F405 新从站固件，完成独立上板、B0505S 供电核查与隔离地复测。",
        "三板通电联调，将双轴高负载急停延迟分布扩展至 100～1000 轮（G431 封波与 F405 切使能双目标 ≤ 1 ms）。",
        "待限能短路夹具就位后，补测受控 Bus-Off 物理短接恢复与完整故障注入统计。",
      ],
      docLinks: [
        { label: "仓库主页", url: "https://github.com/liucoder317/can-motion-hub" },
        { label: "双板实测日志", url: "https://github.com/liucoder317/can-motion-hub/blob/main/docs/test-log.md" },
        { label: "共享 CAN 协议", url: "https://github.com/liucoder317/can-motion-hub/blob/main/docs/can_bus_protocol_v1.md" },
      ],
      demoLinks: [
        { label: "三板 CAN 拓扑与装配评审", url: "demos/can-3board-review.html" },
      ],
    },
  },
  // 四个实机排障案例（按 现象 / 根因 / 改法 / 复测 记录）
  cases: [
    {
      title: "死区补偿引发零电流自激，电感辨识后重算 PI",
      symptom: "接入死区补偿后，零电流指令下实际电流被拉偏到 -0.17 A 并在过零区来回抖动；按手册 80 µH 标称电感整定时，+1 A 阶跃超调达 12.58%。",
      cause: "初版按实测相电流决定补偿方向，在 ±0.08 A 过零斜坡区相当于向电流环串入约 -3.7 Ω 负电阻，形成局部正反馈；同时实板相电感远高于手册标称值。",
      fix: "改用指令电流判向做死区前馈消除反馈环负阻，通过 8 点双极性 I-V 拟合和阶跃积分辨识实板参数（R_eff = 0.317 Ω，V_dead = 0.29 V，L_eff ≈ 350 µH）后按零极点对消重算 PI。",
      verify: "24 V 锁轴实测零点稳态回到 ±0.01 A，+1 A 阶跃超调降至 3.47%，上升时间 0.55 ms，与分段 ZOH 离散模型 RMSE 为 0.0184 A。",
      results: [
        { value: "±0.01 A", label: "零点稳态" },
        { value: "3.47%", label: "超调（原 12.58%）" },
        { value: "0.55 ms", label: "上升（原 1.55 ms）" },
      ],
      lightboxSrc: "assets/images/foc/m3_step_dt_comp.svg",
      lightboxLabel: "查看 +1 A 电流阶跃对标图",
    },
    {
      title: "反汇编定位快环耗时瓶颈，迁入 CCMRAM 守住预算",
      symptom: "接入 1 kHz 速度环后，200 rpm 裸轴测试中从 ADC 触发到写完三路 CCR 的峰值耗时升至 15.75 µs，超出 14 µs 优化线。",
      cause: "核对链接映射（.map）与反汇编发现，写 CCR 前存在多次 Flash 跨区跳转（标准库 sinf/cosf 与占空比更新）以及残留的 64 位软件除法。",
      fix: "抽离慢路径与 64 位软除法，改用 Cody-Waite 多项式单次同算正余弦，将快环关键函数和硬件 Break 中断迁入零等待 CCMRAM。",
      verify: "速度闭环峰值降至 13.48 µs；接入位置环与 CAN 200 Hz 后峰值 14.51 µs（距 23.2 µs 时限留有 8.69 µs 余量）；高负载双板联调逻辑分析仪采 PB9 全 ISR 884,757 拍最大 28.00 µs（< 50 µs，0 超时）。",
      results: [
        { value: "13.48 µs", label: "速度闭环峰值" },
        { value: "14.51 µs", label: "三环 + CAN 峰值" },
        { value: "28.00 µs", label: "含慢环全 ISR 最大" },
      ],
      lightboxSrc: "assets/images/foc/m4_3_speed_step_500rpm.svg",
      lightboxLabel: "查看 500 rpm 速度阶跃波形",
    },
    {
      title: "42EM64 齿槽效应与 40 Hz 位置极限环四轮整定",
      symptom: "位置环首动出现 -12.83 rad/s 反弹和 +0.101 rad 稳态残差；提高位置刚度后，行程两端出现约 40 Hz（±0.9 rad/s）微幅等幅振荡。",
      cause: "裸轴齿槽转矩与静摩擦峰值吃掉 0.22～0.25 A，低刚度冲破齿槽后欠阻尼弹射；刚度拉高后环路穿越频率贴近 35.66 Hz 测速低通滤波相移区，激发 40 Hz 极限环。",
      fix: "经过四轮调整速度环 PI 与位置增益（收敛至 Kp_vel = 0.025、Ki_vel = 0.90、Kp_pos = 18.0），避开 40 Hz 相移峰并加快末段静差收口。",
      verify: "24 V 裸轴、CAN 500 kbps / 200 Hz 指令下连测两遍各 10 轮往返（0 与 +12.566 rad），电机自身编码器反馈最大稳态误差 0.010 / 0.008 rad，两端极差 ≤ 0.008 rad，振荡未再复发。",
      results: [
        { value: "0.008 rad", label: "第 2 遍最大误差" },
        { value: "≤ 0.008 rad", label: "20 轮重复极差" },
        { value: "0 次", label: "丢帧与振荡复发" },
      ],
      lightboxSrc: "assets/images/foc/m5_pos_repeat_20cycles.svg",
      lightboxLabel: "查看 20 轮往返定位误差图",
    },
    {
      title: "FDCAN 硬件滞留旧帧、急停顺序戳与故障代次防误启动",
      symptom: "物理拔线触发看门狗锁存后插回 CAN 线，上位机先收到 3 帧断线前的正常状态帧；同时代码审阅发现高优急停先消费后可能被队列积压的旧使能指令逆序覆写。",
      cause: "STM32G4 FDCAN 开启自动重传时，3 槽硬件发送 FIFO 会滞留断线前未 ACK 的报文并在复通瞬间吐出；软件侧安全槽与普通队列缺少全局先后序，且主站清故障与控制任务并发存在 ABA 风险。",
      fix: "从站将发送端改为 TX Queue 并为故障帧留槽，为 0x000 急停建立独立接收槽并给所有入站帧配单调顺序戳（rx_order_seq）；主站引入单调故障代次（fault_gen）并与写槽放进极短 PRIMASK 临界区。",
      verify: "拔线复通跳过 3 帧滞留帧后维持 0x0C 锁存 2 s 无自动恢复转动；G0B1 ↔ G431 双板 75～80% 负载 30/30 轮急停最大封波延迟 383.7 µs，两步解锁 0 误放行，冷启动 6 ms 同步锁存。",
      results: [
        { value: "383.7 µs", label: "高负载急停最大" },
        { value: "6 ms", label: "冷启动同步锁存" },
        { value: "0 次", label: "逆序误开波与拒复" },
      ],
      lightboxSrc: null,
      lightboxLabel: null,
    },
  ],
  // 实测数据总表与辅助图集
  evidence: {
    categories: [
      { key: "all", label: "全部" },
      { key: "current", label: "电流与辨识" },
      { key: "motion", label: "速度与位置" },
      { key: "can", label: "总线与安全" },
      { key: "host", label: "单测与静态检查" },
    ],
    rows: [
      { category: "current", name: "电流环片内扫频", result: "24 V 锁轴 50～2000 Hz 14 点扫频：闭环 -3 dB 带宽 604.2 Hz（模型 636.0 Hz，偏差 -5.0%），幅值 RMSE 0.17 dB，相位 RMSE 2.04°，反推开环相位裕度 83.9°", level: "bench" },
      { category: "current", name: "+1 A 电流阶跃与死区前馈", result: "指令电流前馈 + 实测 R/L 重算 PI：上升时间 0.550 ms，超调由 12.58% 降至 3.47%，与模型 RMSE 0.0184 A", level: "bench" },
      { category: "current", name: "电机电阻、死区与电感辨识", result: "8 点双极性 I-V 拟合得 R_eff = 0.317 Ω、V_dead = 0.29 V（R² = 0.9997，折算有效死区 ~455 ns）；阶跃积分辨识 L_eff ≈ 350 µH", level: "bench" },
      { category: "current", name: "电压圆限幅与抗饱和", result: "0.35 V 低压限幅下给 1.4 A 指令连续 223 拍稳定钳位，退出饱和无超调；MCU 侧死区逻辑分析仪核对 500 ns", level: "bench" },
      { category: "motion", name: "速度阶跃与再生限流", result: "24 V 裸轴 0 到 500 rpm 超调 7.33%（稳定 146 ms，母线 24.24 V，快环 13.48 µs）；1000 到 0 rpm 减速母线峰值 26.79 V（未触及 27 V 门槛）", level: "bench" },
      { category: "motion", name: "经典 CAN 位置闭环（20 轮）", result: "500 kbps / 200 Hz，0 与 +12.566 rad 往返两遍各 10 轮：最大稳态误差 0.010 / 0.008 rad（自身编码器反馈），两端极差 ≤ 0.008 rad，0 丢帧", level: "bench" },
      { category: "motion", name: "全 ISR 脉宽与快环实时余量", result: "高负载双板联调期间 PB9 采 884,757 拍：常规快环 P95 = 11.13 µs，含 1 kHz 慢环全 ISR P99 = 25.96 / max 28.00 µs（< 50 µs）；TRGO2 到写 CCR 峰值 14.51 µs，G431 主栈 32.19%", level: "bench" },
      { category: "motion", name: "F405 步进闭环与回零（既有单板）", result: "8 细分 25 圈 6600 Hz 平稳；MT6701 1024 线 10 ms 闭环修正，20 mm（4000 步）编码器折算 4000 步、输出 3990 脉冲；修正原点极性反接", level: "bench" },
      { category: "can", name: "双板高负载急停延迟分布", result: "G0B1 ↔ G431（F405 未插电端接），75～80% 负载 30/30 轮：min 149.3 / P50 237.9 / P95 378.9 / max 383.7 µs（≤ 1 ms，入槽到 MOE=0 上界），0 错帧、0 拒复", level: "bench" },
      { category: "can", name: "双板稳态、跨板联锁与冷启动", result: "500 kbps 持续通信约 390,297 帧状态反馈（TEC/REC/LEC/RF0L/drop/overrun 全 0），任务栈 25% / 34% / 40%；真实编码器故障触发跨板急停；主站断电重启 6 ms 同步锁存", level: "bench" },
      { category: "can", name: "超时、拔线锁存与 TX Queue 上报", result: "运动超时 54.90 ms 进 QUICK_STOP、104.67 ms 回 IDLE；物理拔线锁 0x0C，重连观察 2 s 未自动重启；G431 新 TX Queue 固件单板 200 Hz 上报实收 6785 帧无溢出", level: "bench" },
      { category: "can", name: "物理并线与隔离检查", result: "三板并线插 H7 整线净阻 63.2 Ω（单板 G431 R15 = 118.7 Ω），未插电 F405 MESS_GND 对功率地 OL；早期 G0B1 ↔ F405 隔离 CAN 双板 500 kbps 连通（60.1 Ω）", level: "bench" },
      { category: "host", name: "主机单元测试、静态检查与复算", result: "foc-joint-servo 138/138 单测、can-motion-hub 34/34 单测全通过；两仓 Cppcheck 与 Keil 编译均 0 Error / 0 Warning；Python 模型复算脚本 3/3 通过", level: "host" },
    ],
    // 其余 4 张辅助实测图（首屏 4 张已展示，不重复铺满页面）
    secondaryGallery: [
      {
        src: "assets/images/foc/iv_deadtime_fit.svg",
        title: "8 点双极性 I-V 拟合",
        caption: "分离实板等效相电阻 0.317 Ω 与死区压降 0.29 V，拟合优度 R² = 0.9997。",
        alt: "8 点正反向稳态电流电压拟合图，过零处可见死区截距",
      },
      {
        src: "assets/images/foc/m3_step_sat035v.svg",
        title: "电压圆限幅与条件抗饱和",
        caption: "0.35 V 低压限幅下给 1.4 A 指令，连续 223 拍稳定钳位，退饱和无超调。",
        alt: "电压限幅与抗饱和测试波形，输出电压平台贴合 0.35 V",
      },
      {
        src: "assets/images/foc/m1_pwm_6ch_adc_sync.png",
        title: "互补 PWM 与双 ADC 同步采样",
        caption: "24 MHz 逻辑分析仪实测 6 路中心对齐互补 PWM、MCU 侧 500 ns 死区与波峰触发脉冲。",
        alt: "逻辑分析仪显示六路互补 PWM 与采样触发脉冲对齐",
      },
      {
        src: "assets/images/foc/m2_4_vf_openloop_watch.png",
        title: "开环 VF 带电机运行监测",
        caption: "24 V 带 42EM64 开环旋转，核对三相相序与采样极性，三相电流之和 KCL 误差 0.045 A。",
        alt: "Keil Watch 窗口中的 VF 开环运行状态和三相电流读数",
      },
    ],
    boundaries: [
      "当前位置、速度与 CAN 运动实测均为 24 V 裸轴空载工况；带载惯量、再生制动吸能及 v2.0 摆臂双法 Kt 标定与 MIT 阻抗控制尚未实测。",
      "0.008～0.010 rad 为驱动器自持 KTH7823 编码器闭环读数，代表传感器意义下的闭环重复性，非外部光学仪器绝对精度；F405 步进 20 mm 测试中 10 步差值亦为输出脉冲与编码器折算值之差。",
      "500 ns 为逻辑分析仪核对的 MCU 侧数字死区，非示波器实测功率管栅极死区；COMP1 硬件过流覆盖 W 相单向，软件过流覆盖三相双向；双 ADC 并行采样存在重叠窗口（ST ES0431 §2.5.11），空载底噪约 ±0.05 A。",
      "can-motion-hub 的 39 万帧通信与 30 轮高负载急停实测范围仅为 G0B1 ↔ G431 双板通电（F405 未插电仅作无源 120 Ω 端接）；急停延迟采用 G0B1 PA15 入槽到 G431 PA15 封波作为严格上界，高负载切态累计跳号 gap +28 已如实记录。",
      "F405 按新协议接入三板通电联调、100～1000 轮双轴压测、六路硬限位逐路破坏性测试及限能夹具受控 Bus-Off 物理注入尚未完成。",
      "CAN 0x000 急停广播属于功能级停机，不宣称具备功能安全等级（SIL / PL STO）；页面中的 3D 交互页仅用于装配与台架方案评审，不作为实测验收结论。",
    ],
  },
  // 工业研发背景（不含公司全称/姓名/邮箱）与能力清单
  background: {
    experience: {
      heading: "3 年伺服与步进驱动器研发经历",
      period: "2023.11 至 2026.11 · 嵌入式软件工程师（电机驱动与调试）",
      bullets: [
        "在 STM32 与 FreeRTOS 平台上使用 C 语言开发伺服和步进驱动器新功能、维护既有固件并定位修复缺陷，通过 GitLab 协作维护版本。",
        "独立负责故障保护与报警状态机、磁编码器接口与零位校准、串口和总线状态字映射模块的开发维护，梳理过流、过欠压、编码器异常与限位联锁的触发、锁存及复位逻辑。",
        "核对互补 PWM 与死区时序，校准相电流与母线电压 ADC 采样，配合硬件工程师完成功率级软硬件封波与限位联锁台架验证。",
        "使用逻辑分析仪、可调限流电源和上位机录波工具开展空载/带载调试与参数整定，实际排查解决开波瞬间开关毛刺误触发保护、高速加减速失步、驱动供电异常与限位信号极性反接等问题。",
        "参与驱动器在 CANopen 与 EtherCAT 工业总线环境下的主从站联调，协助排查丢帧与使能响应慢问题；配合试产与量产导入，维护出厂烧录与产测自检流程并闭环整改产线偶发异常。",
      ],
    },
    skills: [
      { label: "电机控制", value: "手写表贴式 PMSM 有感三环 FOC（20 kHz 电流环、1 kHz 速度与位置环）；具备电阻电感与死区参数辨识、指令前馈补偿、电压圆限幅抗饱和、片内扫频建模、低速与位置振荡排查，以及步进加减速和编码器闭环经验。" },
      { label: "MCU 与实时", value: "熟悉 STM32G4 / F4 / G0 / F1，熟练配置互补 PWM、死区、双 ADC 注入同步采样、片内运放与比较器硬件封波及 FreeRTOS 多任务调度；能通过 .map 与反汇编定位热路径，利用 CCMRAM 压缩中断耗时并核验栈水位。" },
      { label: "硬件与编码器", value: "能读懂驱动板原理图与英文芯片手册，调过三相逆变桥、下桥电阻采样、TMC2209 步进驱动与硬件限位链路；熟悉 KTH7823（SPI + ABZ）和 MT6701 磁编码器配置、零位校准与排障。" },
      { label: "总线与通信", value: "熟悉 Classic CAN 500 kbps 协议开发与排障（TX Queue 槽位管理、急停抢占、超时锁存、顺序戳与故障代次防 ABA），验证过隔离 CAN 双板通信；具备 CANopen / EtherCAT 工业总线主从站联调经验，熟悉 SPI、I²C 与 UART。" },
      { label: "工程与测试", value: "熟练使用 C11，将算法、状态机和协议与芯片 HAL 解耦以便在 PC 端执行 GCC 单元测试和 Cppcheck 静态分析；常用 Keil MDK、STM32CubeMX、GitLab、Python 数据复算脚本、24 MHz 逻辑分析仪、PCAN-USB 与 VOFA+。" },
    ],
  },
};
