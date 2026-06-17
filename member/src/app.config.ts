export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/bookings/index',
    'pages/lessons/index',
    'pages/mine/index',
    'pages/course-detail/index',
    'pages/review/index',
    'pages/renewal/index',
    'pages/buy-lesson/index',
    'pages/notifications/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#FF6B35',
    navigationBarTitleText: '健身会员',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F7F8FA'
  },
  tabBar: {
    color: '#86909C',
    selectedColor: '#FF6B35',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '课程表'
      },
      {
        pagePath: 'pages/bookings/index',
        text: '我的预约'
      },
      {
        pagePath: 'pages/lessons/index',
        text: '我的课时'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      }
    ]
  }
})
