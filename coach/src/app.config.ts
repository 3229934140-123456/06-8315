export default defineAppConfig({
  pages: [
    'pages/schedule/index',
    'pages/scan/index',
    'pages/mine/index',
    'pages/course-detail/index',
    'pages/reviews/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTitleText: 'FitHub教练端',
    navigationBarTextStyle: 'black'
  },
  tabBar: {
    custom: false,
    color: '#86909C',
    selectedColor: '#165DFF',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/schedule/index',
        text: '排课表'
      },
      {
        pagePath: 'pages/scan/index',
        text: '扫码核销'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      }
    ]
  }
})
