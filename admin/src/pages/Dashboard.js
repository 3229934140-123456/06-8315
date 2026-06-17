import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, List, Tag, Progress, Space } from 'antd';
import { 
  UserOutlined, 
  TeamOutlined, 
  BookOutlined, 
  CalendarOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  DollarOutlined,
  WarningOutlined
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { getOverview, getRevenueTrend, getBookingTrend } from '../api';

function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [bookingData, setBookingData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [overviewRes, revenueRes, bookingRes] = await Promise.all([
        getOverview(),
        getRevenueTrend({ type: 'month' }),
        getBookingTrend({ type: 'day', days: 7 })
      ]);
      setOverview(overviewRes.data);
      setRevenueData(revenueRes.data);
      setBookingData(bookingRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const revenueChart = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['会费收入', '课时包收入', '总收入'] },
    xAxis: { type: 'category', data: revenueData.map(d => d._id) },
    yAxis: { type: 'value' },
    series: [
      {
        name: '会费收入',
        type: 'bar',
        data: revenueData.map(d => d.membershipAmount),
        itemStyle: { color: '#5470c6' }
      },
      {
        name: '课时包收入',
        type: 'bar',
        data: revenueData.map(d => d.sessionAmount),
        itemStyle: { color: '#91cc75' }
      },
      {
        name: '总收入',
        type: 'line',
        data: revenueData.map(d => d.totalAmount),
        itemStyle: { color: '#fac858' }
      }
    ]
  };

  const bookingChart = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['预约数', '出勤数', '取消数'] },
    xAxis: { type: 'category', data: bookingData.map(d => d._id) },
    yAxis: { type: 'value' },
    series: [
      {
        name: '预约数',
        type: 'line',
        data: bookingData.map(d => d.totalBookings),
        smooth: true,
        itemStyle: { color: '#5470c6' }
      },
      {
        name: '出勤数',
        type: 'line',
        data: bookingData.map(d => d.attended),
        smooth: true,
        itemStyle: { color: '#91cc75' }
      },
      {
        name: '取消数',
        type: 'line',
        data: bookingData.map(d => d.cancelled),
        smooth: true,
        itemStyle: { color: '#ee6666' }
      }
    ]
  };

  const getMembershipTypeLabel = (type) => {
    const labels = {
      monthly: '月卡',
      quarterly: '季卡',
      yearly: '年卡',
      none: '未开通'
    };
    return labels[type] || type;
  };

  if (loading || !overview) {
    return <div>加载中...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>数据概览</h2>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card>
            <Statistic
              title="会员总数"
              value={overview.members.total}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
              <Space>
                <span>今日新增: {overview.members.newToday}</span>
                <span>本周新增: {overview.members.newWeek}</span>
              </Space>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card>
            <Statistic
              title="教练总数"
              value={overview.coaches.total}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
              在职: {overview.coaches.active} 人
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card>
            <Statistic
              title="课程总数"
              value={overview.courses.total}
              prefix={<BookOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
              启用中: {overview.courses.active} 个
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card>
            <Statistic
              title="今日课程"
              value={overview.schedules.today}
              prefix={<CalendarOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
              <Space>
                <span>预约: {overview.bookings.today}</span>
                <span>出勤: {overview.attendance.today}</span>
              </Space>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card>
            <Statistic
              title="累计收入"
              value={overview.revenue.total}
              precision={2}
              prefix={<DollarOutlined />}
              suffix="元"
              valueStyle={{ color: '#52c41a' }}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
              本月收入: ¥{overview.revenue.month}
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card>
            <Statistic
              title="今日出勤率"
              value={overview.attendance.todayRate}
              suffix="%"
              prefix={overview.attendance.todayRate >= 80 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
              valueStyle={{ color: overview.attendance.todayRate >= 80 ? '#3f8600' : '#cf1322' }}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
              本周出勤率: {overview.attendance.weekRate}%
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card>
            <Statistic
              title="即将到期会员"
              value={overview.members.expiring}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
              7天内到期
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card>
            <Statistic
              title="课时不足会员"
              value={overview.members.lowSessions}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#fa541c' }}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
              剩余≤5节
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card title="收入趋势" size="small">
            <ReactECharts option={revenueChart} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="会员类型分布" size="small">
            <List
              size="small"
              dataSource={overview.members.byType}
              renderItem={(item) => (
                <List.Item>
                  <span>{getMembershipTypeLabel(item._id)}</span>
                  <Progress 
                    percent={Math.round((item.count / overview.members.total) * 100)} 
                    size="small"
                    style={{ width: 150, marginLeft: 16 }}
                  />
                  <span style={{ marginLeft: 8 }}>{item.count}人</span>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card title="近7天预约趋势" size="small">
            <ReactECharts option={bookingChart} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="待处理事项" size="small">
            <List
              size="small"
              dataSource={[
                { title: '待审核差评', count: overview.reviews.pendingBad, color: 'red' },
                { title: '即将到期会员', count: overview.members.expiring, color: 'orange' },
                { title: '课时不足会员', count: overview.members.lowSessions, color: 'warning' },
              ]}
              renderItem={(item) => (
                <List.Item>
                  <span>{item.title}</span>
                  <Tag color={item.color}>{item.count}</Tag>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default Dashboard;
