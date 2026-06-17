import React, { useState, useEffect } from 'react';
import { Card, Table, Button, DatePicker, Space, Select, Tag, Progress, Rate } from 'antd';
import ReactECharts from 'echarts-for-react';
import dayjs from 'dayjs';
import { getCourseAttendance, getCoachPerformance, getRevenueTrend, getBookingTrend } from '../api';

const { RangePicker } = DatePicker;
const { Option } = Select;

function Stats() {
  const [courseAttendance, setCourseAttendance] = useState([]);
  const [coachPerformance, setCoachPerformance] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [bookingData, setBookingData] = useState([]);
  const [dateRange, setDateRange] = useState(null);
  const [trendType, setTrendType] = useState('month');
  const [loading, setLoading] = useState({
    attendance: false,
    coach: false,
    revenue: false,
    booking: false
  });

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    await Promise.all([
      loadCourseAttendance(),
      loadCoachPerformance(),
      loadRevenueTrend(),
      loadBookingTrend()
    ]);
  };

  const loadCourseAttendance = async () => {
    try {
      setLoading(prev => ({ ...prev, attendance: true }));
      const params = {};
      if (dateRange && dateRange.length === 2) {
        params.startDate = dateRange[0].format('YYYY-MM-DD');
        params.endDate = dateRange[1].format('YYYY-MM-DD');
      }
      const res = await getCourseAttendance(params);
      setCourseAttendance(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(prev => ({ ...prev, attendance: false }));
    }
  };

  const loadCoachPerformance = async () => {
    try {
      setLoading(prev => ({ ...prev, coach: true }));
      const params = {};
      if (dateRange && dateRange.length === 2) {
        params.startDate = dateRange[0].format('YYYY-MM-DD');
        params.endDate = dateRange[1].format('YYYY-MM-DD');
      }
      const res = await getCoachPerformance(params);
      setCoachPerformance(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(prev => ({ ...prev, coach: false }));
    }
  };

  const loadRevenueTrend = async () => {
    try {
      setLoading(prev => ({ ...prev, revenue: true }));
      const res = await getRevenueTrend({ type: trendType });
      setRevenueData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(prev => ({ ...prev, revenue: false }));
    }
  };

  const loadBookingTrend = async () => {
    try {
      setLoading(prev => ({ ...prev, booking: true }));
      const res = await getBookingTrend({ type: 'day', days: 30 });
      setBookingData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(prev => ({ ...prev, booking: false }));
    }
  };

  const handleDateChange = (dates) => {
    setDateRange(dates);
  };

  const handleApplyFilter = () => {
    loadCourseAttendance();
    loadCoachPerformance();
  };

  const courseTypeLabels = {
    yoga: { text: '瑜伽', color: 'green' },
    spinning: { text: '动感单车', color: 'orange' },
    personal: { text: '私教课', color: 'blue' },
    group: { text: '团体课', color: 'purple' },
    dance: { text: '舞蹈', color: 'pink' },
    fitness: { text: '健身', color: 'cyan' },
    other: { text: '其他', color: 'default' },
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
        stack: 'total',
        data: revenueData.map(d => d.membershipAmount),
        itemStyle: { color: '#5470c6' }
      },
      {
        name: '课时包收入',
        type: 'bar',
        stack: 'total',
        data: revenueData.map(d => d.sessionAmount),
        itemStyle: { color: '#91cc75' }
      },
      {
        name: '总收入',
        type: 'line',
        data: revenueData.map(d => d.totalAmount),
        itemStyle: { color: '#fac858' },
        smooth: true
      }
    ]
  };

  const bookingChart = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['预约数', '出勤数', '取消数', '缺勤数'] },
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
      },
      {
        name: '缺勤数',
        type: 'line',
        data: bookingData.map(d => d.absent),
        smooth: true,
        itemStyle: { color: '#fac858' }
      }
    ]
  };

  const attendanceChart = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value' },
    yAxis: {
      type: 'category',
      data: courseAttendance.slice(0, 10).map(d => d.courseName)
    },
    series: [
      {
        name: '平均上座率',
        type: 'bar',
        data: courseAttendance.slice(0, 10).map(d => d.avgAttendanceRate),
        itemStyle: {
          color: (params) => {
            const value = params.value;
            if (value >= 80) return '#52c41a';
            if (value >= 60) return '#faad14';
            return '#ff4d4f';
          }
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c}%'
        }
      }
    ]
  };

  const courseColumns = [
    {
      title: '课程名称',
      dataIndex: 'courseName',
      key: 'courseName',
    },
    {
      title: '类型',
      dataIndex: 'courseType',
      key: 'courseType',
      render: (type) => {
        const info = courseTypeLabels[type];
        return <Tag color={info?.color}>{info?.text || type}</Tag>;
      }
    },
    {
      title: '开课次数',
      dataIndex: 'totalSessions',
      key: 'totalSessions',
      sorter: (a, b) => a.totalSessions - b.totalSessions,
    },
    {
      title: '总预约人次',
      dataIndex: 'totalBooked',
      key: 'totalBooked',
      sorter: (a, b) => a.totalBooked - b.totalBooked,
    },
    {
      title: '总出勤人次',
      dataIndex: 'totalAttended',
      key: 'totalAttended',
      sorter: (a, b) => a.totalAttended - b.totalAttended,
    },
    {
      title: '平均上座率',
      key: 'avgAttendanceRate',
      render: (_, record) => (
        <Progress
          percent={record.avgAttendanceRate}
          size="small"
          status={record.avgAttendanceRate >= 80 ? 'success' : record.avgAttendanceRate >= 60 ? 'normal' : 'exception'}
        />
      ),
      sorter: (a, b) => a.avgAttendanceRate - b.avgAttendanceRate,
    },
    {
      title: '平均预约率',
      key: 'avgBookingRate',
      render: (_, record) => (
        <Progress
          percent={record.avgBookingRate}
          size="small"
          status={record.avgBookingRate >= 80 ? 'success' : record.avgBookingRate >= 60 ? 'normal' : 'exception'}
        />
      ),
      sorter: (a, b) => a.avgBookingRate - b.avgBookingRate,
    },
  ];

  const coachColumns = [
    {
      title: '教练',
      key: 'coach',
      render: (_, record) => (
        <Space>
          {record.avatar ? (
            <img src={record.avatar} alt="" style={{ width: 32, height: 32, borderRadius: '50%' }} />
          ) : (
            <span style={{ width: 32, height: 32, borderRadius: '50%', background: '#ccc', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
              {record.coachName?.charAt(0)}
            </span>
          )}
          <span>{record.coachName}</span>
        </Space>
      ),
    },
    {
      title: '专长',
      dataIndex: 'specialties',
      key: 'specialties',
      render: (s) => s?.map((tag, i) => <Tag key={i}>{tag}</Tag>)
    },
    {
      title: '评分',
      key: 'rating',
      render: (_, record) => (
        <Space>
          <Rate disabled value={record.rating} allowHalf />
          <span>{record.rating?.toFixed(1)}</span>
        </Space>
      ),
      sorter: (a, b) => a.rating - b.rating,
    },
    {
      title: '排课优先级',
      dataIndex: 'priority',
      key: 'priority',
      sorter: (a, b) => a.priority - b.priority,
    },
    {
      title: '上课次数',
      dataIndex: 'totalSessions',
      key: 'totalSessions',
      sorter: (a, b) => a.totalSessions - b.totalSessions,
    },
    {
      title: '服务人次',
      dataIndex: 'totalBooked',
      key: 'totalBooked',
      sorter: (a, b) => a.totalBooked - b.totalBooked,
    },
    {
      title: '平均出勤率',
      key: 'avgAttendanceRate',
      render: (_, record) => `${record.avgAttendanceRate}%`,
      sorter: (a, b) => a.avgAttendanceRate - b.avgAttendanceRate,
    },
    {
      title: '差评数',
      dataIndex: 'badReviewCount',
      key: 'badReviewCount',
      render: (c) => c > 0 ? <Tag color="red">{c}</Tag> : '0',
      sorter: (a, b) => a.badReviewCount - b.badReviewCount,
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>统计分析</h2>
        <Space>
          <RangePicker
            value={dateRange}
            onChange={handleDateChange}
            format="YYYY-MM-DD"
          />
          <Button type="primary" onClick={handleApplyFilter}>
            应用筛选
          </Button>
          <Select
            value={trendType}
            onChange={(v) => { setTrendType(v); loadRevenueTrend(); }}
            style={{ width: 120 }}
          >
            <Option value="day">按日</Option>
            <Option value="week">按周</Option>
            <Option value="month">按月</Option>
          </Select>
        </Space>
      </div>

      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Card title="收入趋势" size="small">
          <ReactECharts option={revenueChart} style={{ height: 350 }} />
        </Card>

        <Card title="近30天预约趋势" size="small">
          <ReactECharts option={bookingChart} style={{ height: 350 }} />
        </Card>

        <Card title="课程上座率排行" size="small">
          <Row gutter={16}>
            <Col span={8}>
              <ReactECharts option={attendanceChart} style={{ height: 400 }} />
            </Col>
            <Col span={16}>
              <Table
                columns={courseColumns}
                dataSource={courseAttendance}
                rowKey="courseId"
                loading={loading.attendance}
                pagination={false}
                size="small"
              />
            </Col>
          </Row>
        </Card>

        <Card title="教练绩效排行" size="small">
          <Table
            columns={coachColumns}
            dataSource={coachPerformance}
            rowKey="coachId"
            loading={loading.coach}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条记录`
            }}
            size="small"
          />
        </Card>
      </Space>
    </div>
  );
}

export default Stats;
