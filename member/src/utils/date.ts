export const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatDisplayDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const weekDay = weekDays[date.getDay()];
  return `${month}月${day}日 ${weekDay}`;
};

export const getDateRange = (days: number): string[] => {
  const dates: string[] = [];
  const today = new Date();
  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    dates.push(formatDate(date));
  }
  return dates;
};

export const getShortDate = (dateStr: string): { month: string; day: string; weekDay: string } => {
  const date = new Date(dateStr);
  const month = String(date.getMonth() + 1);
  const day = String(date.getDate());
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  const weekDay = weekDays[date.getDay()];
  return { month, day, weekDay };
};

export const isToday = (dateStr: string): boolean => {
  return dateStr === formatDate(new Date());
};

export const getDaysRemaining = (expireDateStr: string): number => {
  const today = new Date();
  const expireDate = new Date(expireDateStr);
  const diffTime = expireDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export const courseTypeLabels: Record<string, string> = {
  yoga: '瑜伽',
  cycling: '动感单车',
  personal: '私教课',
  aerobic: '有氧操'
};

export const difficultyLabels: Record<string, string> = {
  easy: '初级',
  medium: '中级',
  hard: '高级'
};

export const bookingStatusLabels: Record<string, string> = {
  pending: '待确认',
  confirmed: '已预约',
  cancelled: '已取消',
  completed: '已完成',
  no_show: '未出勤'
};
