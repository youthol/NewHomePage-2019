# WebPlus 静态资源清理说明

本次在保留全部 39 个模板页面的前提下，移除未被现有页面依赖链使用的静态资源。原始模板目录和原始 ZIP 不作修改。

## 体积变化

| 项目 | 清理前 | 清理后 |
| --- | ---: | ---: |
| 文件数 | 401 | 265 |
| 模板文件总大小（未压缩） | 82.30 MiB | 26.93 MiB |

共移除 136 个文件、55.37 MiB，减少 67.3%。主要来自旧首页背景和宣传图，以及 `statics_4887/img/1.jpg` 至 `6.jpg` 等未被页面使用的图片。这里统计模板文件的未压缩大小，ZIP 和 Git 下载体积会不同。

## 判定与验证

- 将全部 39 个 `.htm` 作为入口，保留 `summary.jpg` 模板预览图，不根据文件名判断专题页是否过时。
- 递归检查 HTML、CSS、JavaScript 和数据文件中的本地资源引用，包括 CSS 的背景和导入、脚本注入、模板上传目录的绝对路径、查询参数，以及文件名匹配回退。注释里的引用也作保守保留。
- 人工检查动态加载：保留 AI 辅导员脚本及图片、关于我们页面动态请求的 `js/team-data.txt`、`extends.js` 注入的 jQuery 和配套资源。
- 完整保留 `dxxswzxStatic_5960/` 平台配套目录，以及 `statics_4887/js/jquery.sudyfocus.min.js` 和 `jquery.sudy.wp.visitcount.js`，避免仅凭模板源码推断后台组件依赖。
- 对删除清单检查：保留文件不存在指向删除文件的已识别本地资源引用。对全部保留文件与原始模板逐字节核对，内容一致；39 个页面内容均未修改。
- 本次为源码静态核对，未登录 WebPlus 核实后台窗口登记、栏目绑定或已发布文章中的手工资源链接；正式导入前仍需在后台预览。

## 删除清单

以下路径均相对于 `webplus/`；删除理由均为未被当前 39 个页面及其依赖链引用。部分资源仅被同样未加载的旧样式或脚本引用，因此与其一并清理。

| 文件 | 大小（KiB） |
| --- | ---: |
| `2023_6_4_demo1/css/banner.css` | 0.35 |
| `2023_6_4_demo1/images/angle.png` | 12.89 |
| `2023_6_4_demo1/images/rectangle.png` | 7.09 |
| `2023_6_4_demo1/images/triangle1.png` | 3.38 |
| `2023_6_4_demo1/images/triangle2.png` | 3.33 |
| `2023_6_4_demo1/js/bootstrap_min.js` | 64.38 |
| `2023_6_4_demo1/js/jquery_min.js` | 102.14 |
| `2023_6_4_demo1/js/popper_min.js` | 24.66 |
| `css/DCshow.css` | 3.21 |
| `css/aboutUsCommon.css` | 5.36 |
| `css/aboutUsFooter.css` | 0.87 |
| `css/aboutUsModern.css` | 3.43 |
| `css/animate.css` | 79.62 |
| `css/article-content.css` | 1.82 |
| `css/common.css` | 4.91 |
| `css/img-list.css` | 2.49 |
| `css/jianshe.css` | 1.08 |
| `css/jieshao.css` | 4.96 |
| `css/join.css` | 1.13 |
| `css/nav.old.css` | 5.23 |
| `css/single-column-show.css` | 2.31 |
| `css/title-list.css` | 2.18 |
| `css/us.css` | 13.99 |
| `font/FZDaHei-B02.ttf` | 1.51 |
| `images/1.png` | 96.91 |
| `images/200150.png` | 8.02 |
| `images/Cartoon.jpg` | 120.62 |
| `images/Comingsoon.jpg` | 76.08 |
| `images/DCshow-banner.png` | 229.07 |
| `images/FM.jpg` | 74.52 |
| `images/Instructor.jpg` | 72.54 |
| `images/banner-main.png` | 586.87 |
| `images/birthday.png` | 1258.75 |
| `images/birthdayword.png` | 427.95 |
| `images/cake.png` | 116.51 |
| `images/career.png` | 1848.87 |
| `images/carton.jpg` | 70.84 |
| `images/czdh.jpg` | 36.61 |
| `images/debut.jpg` | 103.04 |
| `images/dian.png` | 0.11 |
| `images/dian2.png` | 0.12 |
| `images/dxzp.jpg` | 48.39 |
| `images/dyivk.jpg` | 78.61 |
| `images/fresh2020.jpg` | 959.76 |
| `images/fxrj.jpg` | 78.66 |
| `images/heart.jpg` | 18.23 |
| `images/home-banner-long.png` | 355.21 |
| `images/home-banner-small.png` | 155.37 |
| `images/home-bnner-long2.jpg` | 183.30 |
| `images/home-youth-banner.png` | 109.52 |
| `images/home-youth-huishou.png` | 316.09 |
| `images/home-youth-jiu.png` | 199.32 |
| `images/home-youth-pa.png` | 238.02 |
| `images/home-youth-ren.png` | 201.00 |
| `images/home-youth-xin.png` | 608.00 |
| `images/img-list-banner.png` | 4246.05 |
| `images/imgvideo1.png` | 665.88 |
| `images/index-left-arrow.png` | 1.23 |
| `images/index-right-arrow.png` | 1.34 |
| `images/index_background1.png` | 2110.32 |
| `images/index_background2.png` | 2666.86 |
| `images/index_background3.png` | 964.52 |
| `images/index_background4.png` | 2572.05 |
| `images/initialheart.jpg` | 82.83 |
| `images/mojin.png` | 2173.50 |
| `images/more.png` | 3.28 |
| `images/p9_bg.png` | 273.26 |
| `images/qingchun.png` | 2118.99 |
| `images/qzzfh.png` | 80.78 |
| `images/school.jpg` | 15.79 |
| `images/school_badge.png` | 535.03 |
| `images/setting-gray.png` | 3.53 |
| `images/setting-white.png` | 3.97 |
| `images/shine.png` | 1996.05 |
| `images/single-column-show-banner.png` | 817.61 |
| `images/sizheng-banner.png` | 1130.19 |
| `images/story.png` | 2391.23 |
| `images/sxldy.jpg` | 90.14 |
| `images/top-ten.jpg` | 79.29 |
| `images/tsxy.jpg` | 1312.54 |
| `images/video.jpg` | 184.47 |
| `images/wxcode.png` | 12.03 |
| `images/xgsc.jpg` | 29.88 |
| `images/zgz.jpg` | 76.46 |
| `images/鍥剧墖涓撻敓鏂ゆ嫹.jpg` | 92.83 |
| `js/aboutUsMain.js` | 17.50 |
| `js/bootstrap.bundle.min.js` | 66.15 |
| `js/confetti.js` | 3.45 |
| `js/school_badge.js` | 0.39 |
| `static_5067/css/default_blue.css` | 29.49 |
| `static_5067/img/thumb_310_260_20181227065540546.png` | 127.46 |
| `static_5067/img/thumb_310_260_20181227065836265.png` | 127.57 |
| `static_5067/js/analytics.js` | 43.43 |
| `static_5067/js/jquery.min.js` | 90.39 |
| `static_5067/js/jquery.sgallery.js` | 5.27 |
| `statics_4885/css/second_bodyRight.css` | 3.71 |
| `statics_4885/css/stylish.css` | 4.84 |
| `statics_4885/img/hand.jpg` | 4.20 |
| `statics_4885/img/hello.jpg` | 4.42 |
| `statics_4885/img/house.png` | 4.62 |
| `statics_4885/img/img_5.png` | 13.91 |
| `statics_4885/img/img_6.png` | 5.89 |
| `statics_4885/img/library.jpg` | 29.21 |
| `statics_4885/img/liuyanban.gif` | 4.71 |
| `statics_4885/img/paper.jpg` | 3.55 |
| `statics_4885/img/top_title.jpg` | 5.62 |
| `statics_4885/img/xinwen1.jpg` | 153.00 |
| `statics_4885/img/xinwen2.jpg` | 149.89 |
| `statics_4885/img/xinwen3.jpg` | 137.38 |
| `statics_4887/css/DCshow.css` | 3.21 |
| `statics_4887/css/animate.css` | 79.62 |
| `statics_4887/css/article-content.css` | 1.65 |
| `statics_4887/css/article-list.css` | 2.23 |
| `statics_4887/css/calendar_news.css` | 1.54 |
| `statics_4887/css/footer.css` | 2.73 |
| `statics_4887/css/img-list.css` | 2.49 |
| `statics_4887/css/main.css` | 12.50 |
| `statics_4887/css/nav.css` | 4.56 |
| `statics_4887/css/nav.old.css` | 5.23 |
| `statics_4887/css/single-column-show.css` | 2.31 |
| `statics_4887/css/style-new.css` | 7.34 |
| `statics_4887/css/style_new.css` | 7.40 |
| `statics_4887/css/swiper.min.css` | 19.31 |
| `statics_4887/css/title-list.css` | 2.18 |
| `statics_4887/img/1.jpg` | 105.03 |
| `statics_4887/img/2.jpg` | 436.88 |
| `statics_4887/img/3.jpg` | 5489.96 |
| `statics_4887/img/4.jpg` | 6441.74 |
| `statics_4887/img/5.jpg` | 100.78 |
| `statics_4887/img/6.jpg` | 6805.19 |
| `statics_4887/js/bootstrap.bundle.min.js` | 66.15 |
| `statics_4887/js/jquery-3.0.0.min.js` | 84.32 |
| `statics_4887/js/jquery.min.js` | 91.67 |
| `statics_4887/js/main.js` | 2.33 |
| `statics_4887/js/nav.js` | 0.56 |
| `statics_4887/js/swiper.min.js` | 124.94 |
