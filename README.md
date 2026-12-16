# liucoder317 工程作品集

[在线查看](https://liucoder317.github.io/) · [GitHub 个人主页](https://github.com/liucoder317) · [FOC 工程](https://github.com/liucoder317/foc-joint-servo)

静态 HTML、CSS 和 JavaScript，无需构建。直接打开 `index.html` 即可离线浏览。右上角可切换浅色和深色主题，点击曲线查看完整波形。外部项目链接需要联网。

## 实测数据来源

速度阶跃图取自 [M4.3 测试记录](https://github.com/liucoder317/foc-joint-servo/blob/317c30bc980189ee43014dbfe0898d4a25c7d6c1/docs/test-log.md)。首屏简图取自[原始 CSV](https://github.com/liucoder317/foc-joint-servo/blob/317c30bc980189ee43014dbfe0898d4a25c7d6c1/docs/assets/m4_speed_step_500rpm.csv) 的 256 帧，按该版本分析脚本把 `id_ref` 和 `id_meas` 分别解读为速度斜坡和实测转速。完整图保留转速、电流和母线电压三组波形。

在对应版本的 FOC 工程根目录复核数据。

```sh
python tools/plot_m4_speed.py --csv docs/assets/m4_speed_step_500rpm.csv --strict --target-rpm 500 --decim 40 --require-step
```

## 更新与发布

1. 在 `assets/js/profile-data.js` 维护项目、案例、实测工况和里程碑。调整图库顺序时同步检查 `galleryIndex` 和首屏 `preview`。
2. 更新 `index.html` 中的摘要、无脚本内容和资源版本号。实测记录与规划功能分开描述。
3. 检查浅色、深色、路线图筛选和大图切换。在 375 px 宽度下确认“放大”按钮没有遮住时间刻度，实测表格按卡片排列。在 1440 px 下确认结果列比证据列宽。同步核对个人主页的文字与两套 SVG。
4. 发布到 `main` 后，在 GitHub Pages 核对在线页面及图片。
