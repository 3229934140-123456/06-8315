import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Select, InputNumber, DatePicker, TimePicker, Space, Popconfirm, message, Tag, Calendar, Badge, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, QrcodeOutlined, UserOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getSchedules, getCourses, getCoaches, createSchedule, updateSchedule, deleteSchedule, generateQRCode, getScheduleBookings } from '../api';

const { Option } = Select;
const { RangePicker } = DatePicker;

const statusMap = {
  scheduled: { text: '待开始', color: 'blue' },
  in_progress: { text: '进行中', color: 'processing' },
  completed: { text: '已完成', color: 'success' },
  cancelled: { text: '已取消', color: 'red' },
};

function Schedules() {
  const [schedules, setSchedules] = useState([]);
  const [courses, setCourses] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [qrModalVisible, setQrModalVisible] = useState(false);
  const [bookingModalVisible, setBookingModalVisible] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [qrCodeData, setQrCodeData] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [form] = Form.useForm();
  const [viewMode, setViewMode] = useState('table');
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });

  useEffect(() => {
    loadData();
  }, [pagination.current, pagination.pageSize]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [schedulesRes, coursesRes, coachesRes] = await Promise.all([
        getSchedules({ page: pagination.current, limit: pagination.pageSize }),
        getCourses({ isActive: true }),
        getCoaches(),
      ]);
      setSchedules(schedulesRes.data);
      setCourses(coursesRes.data);
      setCoaches(coachesRes.data);
      setPagination(prev => ({ ...prev, total: schedulesRes.pagination.total }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingSchedule(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingSchedule(record);
    form.setFieldsValue({
      ...record,
      date: dayjs(record.date),
      startTime: dayjs(record.startTime, 'HH:mm'),
      endTime: dayjs(record.endTime, 'HH:mm'),
    });
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteSchedule(id);
      message.success('删除成功');
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (values) => {
    try {
      const data = {
        ...values,
        date: values.date.format('YYYY-MM-DD'),
        startTime: values.startTime.format('HH:mm'),
        endTime: values.endTime.format('HH:mm'),
      };
      
      if (editingSchedule) {
        await updateSchedule(editingSchedule._id, data);
        message.success('更新成功');
      } else {
        await createSchedule(data);
        message.success('创建成功');
      }
      setModalVisible(false);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateQR = async (scheduleId) => {
    try {
      const res = await generateQRCode(scheduleId);
      setQrCodeData(res.data);
      setQrModalVisible(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleViewBookings = async (scheduleId) => {
    try {
      const res = await getScheduleBookings(scheduleId);
      setBookings(res.data);
      setBookingModalVisible(true);
    } catch (err) {
      console.error(err);
    }
  };

  const getListData = (value) => {
    const dateStr = value.format('YYYY-MM-DD');
    const daySchedules = schedules.filter(s => 
      dayjs(s.date).format('YYYY-MM-DD') === dateStr
    );
    
    return daySchedules.map(s => ({
      type: s.status === 'scheduled' ? 'success' : s.status === 'cancelled' ? 'error' : 'default',
      content: `${s.startTime} ${s.course?.name || ''}`,
      schedule: s
    }));
  };

  const dateCellRender = (value) => {
    const listData = getListData(value);
    return (
      <ul className="events">
        {listData.map((item, index) => (
          <li key={index}>
            <Badge status={item.type} text={item.content} />
          </li>
        ))}
      </ul>
    );
  };

  const columns = [
    {
      title: '日期',
      dataIndex: 'date',
      key: 'date',
      render: (d) => dayjs(d).format('YYYY-MM-DD'),
    },
    {
      title: '时间',
      key: 'time',
      render: (_, record) => `${record.startTime} - ${record.endTime}`,
    },
    {
      title: '课程',
      dataIndex: 'course',
      key: 'course',
      render: (c) => c?.name || '-',
    },
    {
      title: '教练',
      dataIndex: 'coach',
      key: 'coach',
      render: (c) => c?.realName || '-',
    },
    {
      title: '容量',
      key: 'capacity',
      render: (_, record) => `${record.bookedCount}/${record.capacity}`,
    },
    {
      title: '出勤',
      dataIndex: 'attendedCount',
      key: 'attendedCount',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (s) => <Tag color={statusMap[s]?.color}>{statusMap[s]?.text}</Tag>,
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => handleViewBookings(record._id)}>
            预约名单
          </Button>
          {record.status === 'scheduled' && (
            <>
              <Button type="link" size="small" icon={<QrcodeOutlined />} onClick={() => handleGenerateQR(record._id)}>
                二维码
              </Button>
              <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
                编辑
              </Button>
              <Popconfirm
                title="确定删除该排课?"
                onConfirm={() => handleDelete(record._id)}
                okText="确定"
                cancelText="取消"
              >
                <Button type="link" size="small" danger icon={<DeleteOutlined />}>
                  删除
                </Button>
              </Popconfirm>
            </>
          )}
        </Space>
      ),
    },
  ];

  const bookingColumns = [
    {
      title: '会员',
      key: 'member',
      render: (_, record) => (
        <Space>
          {record.member?.avatar ? (
            <img src={record.member.avatar} alt="" style={{ width: 32, height: 32, borderRadius: '50%' }} />
          ) : (
            <UserOutlined style={{ fontSize: 20 }} />
          )}
          <span>{record.member?.realName}</span>
        </Space>
      ),
    },
    {
      title: '手机号',
      dataIndex: ['member', 'phone'],
      key: 'phone',
    },
    {
      title: '预约时间',
      dataIndex: 'bookingTime',
      key: 'bookingTime',
      render: (t) => dayjs(t).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (s) => {
        const map = {
          booked: { text: '已预约', color: 'blue' },
          cancelled: { text: '已取消', color: 'red' },
          attended: { text: '已出勤', color: 'green' },
          absent: { text: '缺勤', color: 'orange' },
        };
        return <Tag color={map[s]?.color}>{map[s]?.text}</Tag>;
      },
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>排课管理</h2>
        <Space>
          <Button.Group>
            <Button type={viewMode === 'table' ? 'primary' : 'default'} onClick={() => setViewMode('table')}>
              列表视图
            </Button>
            <Button type={viewMode === 'calendar' ? 'primary' : 'default'} onClick={() => setViewMode('calendar')}>
              日历视图
            </Button>
          </Button.Group>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增排课
          </Button>
        </Space>
      </div>

      {viewMode === 'table' ? (
        <Table
          columns={columns}
          dataSource={schedules}
          rowKey="_id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            onChange: (page, pageSize) => setPagination(prev => ({ ...prev, current: page, pageSize }))
          }}
        />
      ) : (
        <Calendar cellRender={dateCellRender} />
      )}

      <Modal
        title={editingSchedule ? '编辑排课' : '新增排课'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="course"
            label="课程"
            rules={[{ required: true, message: '请选择课程' }]}
          >
            <Select placeholder="请选择课程">
              {courses.map(c => (
                <Option key={c._id} value={c._id}>{c.name} ({c.duration}分钟)</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="coach"
            label="教练"
            rules={[{ required: true, message: '请选择教练' }]}
          >
            <Select placeholder="请选择教练">
              {coaches.map(c => (
                <Option key={c._id} value={c._id}>{c.realName}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="date"
            label="日期"
            rules={[{ required: true, message: '请选择日期' }]}
          >
            <DatePicker style={{ width: '100%' }} minDate={dayjs()} />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="startTime"
                label="开始时间"
                rules={[{ required: true, message: '请选择开始时间' }]}
              >
                <TimePicker format="HH:mm" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="endTime"
                label="结束时间"
                rules={[{ required: true, message: '请选择结束时间' }]}
              >
                <TimePicker format="HH:mm" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="capacity"
            label="课程容量"
            rules={[{ required: true, message: '请输入课程容量' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入容量" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingSchedule ? '更新' : '创建'}
              </Button>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="签到二维码"
        open={qrModalVisible}
        onCancel={() => setQrModalVisible(false)}
        footer={null}
        width={400}
      >
        {qrCodeData && (
          <div style={{ textAlign: 'center' }}>
            <p><strong>{qrCodeData.schedule.courseName}</strong></p>
            <p>{dayjs(qrCodeData.schedule.date).format('YYYY-MM-DD')} {qrCodeData.schedule.startTime} - {qrCodeData.schedule.endTime}</p>
            <p>教练: {qrCodeData.schedule.coachName}</p>
            <p>已预约: {qrCodeData.schedule.bookedCount}人</p>
            <img src={qrCodeData.qrCode} alt="签到二维码" style={{ width: 250, height: 250 }} />
            <p style={{ marginTop: 16, color: '#999' }}>请让会员扫描此二维码进行签到</p>
          </div>
        )}
      </Modal>

      <Modal
        title="预约名单"
        open={bookingModalVisible}
        onCancel={() => setBookingModalVisible(false)}
        footer={null}
        width={800}
      >
        <Table
          columns={bookingColumns}
          dataSource={bookings}
          rowKey="_id"
          pagination={false}
          size="small"
        />
      </Modal>
    </div>
  );
}

export default Schedules;
