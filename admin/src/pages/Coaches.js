import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, InputNumber, Space, Popconfirm, message, Tag, Avatar, Rate, Slider, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, StarOutlined, UserOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getCoaches, getCoach, createCoach, updateCoach, adjustCoachPriority, deleteCoach } from '../api';

const { Option } = Select;
const { TextArea } = Input;

const specialties = [
  '瑜伽', '动感单车', '私教', '健身', '舞蹈', '普拉提', '拳击', '游泳', '康复训练', '营养指导'
];

function Coaches() {
  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [priorityModalVisible, setPriorityModalVisible] = useState(false);
  const [editingCoach, setEditingCoach] = useState(null);
  const [selectedCoach, setSelectedCoach] = useState(null);
  const [form] = Form.useForm();
  const [priorityForm] = Form.useForm();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });

  useEffect(() => {
    loadCoaches();
  }, [pagination.current, pagination.pageSize]);

  const loadCoaches = async () => {
    try {
      setLoading(true);
      const res = await getCoaches({
        page: pagination.current,
        limit: pagination.pageSize
      });
      setCoaches(res.data);
      setPagination(prev => ({ ...prev, total: res.pagination.total }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingCoach(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingCoach(record);
    form.setFieldsValue({
      ...record,
      specialties: record.coachProfile?.specialties || [],
      introduction: record.coachProfile?.introduction || '',
      certification: record.coachProfile?.certification || '',
    });
    setModalVisible(true);
  };

  const handleAdjustPriority = (record) => {
    setSelectedCoach(record);
    priorityForm.setFieldsValue({
      priority: record.coachProfile?.priority || 10
    });
    setPriorityModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteCoach(id);
      message.success('操作成功');
      loadCoaches();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (values) => {
    try {
      const data = {
        ...values,
        coachProfile: {
          specialties: values.specialties,
          introduction: values.introduction,
          certification: values.certification,
        }
      };
      
      if (editingCoach) {
        await updateCoach(editingCoach._id, data);
        message.success('更新成功');
      } else {
        await createCoach({
          ...data,
          password: '123456',
        });
        message.success('创建成功，初始密码123456');
      }
      setModalVisible(false);
      loadCoaches();
    } catch (err) {
      console.error(err);
    }
  };

  const handlePrioritySubmit = async (values) => {
    try {
      await adjustCoachPriority(selectedCoach._id, values);
      message.success('优先级调整成功');
      setPriorityModalVisible(false);
      loadCoaches();
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusTag = (status) => {
    const map = {
      active: { text: '在职', color: 'green' },
      inactive: { text: '离职', color: 'default' },
      suspended: { text: '停职', color: 'red' },
    };
    return <Tag color={map[status]?.color}>{map[status]?.text}</Tag>;
  };

  const columns = [
    {
      title: '教练',
      key: 'coach',
      render: (_, record) => (
        <Space>
          <Avatar size="small" src={record.avatar} icon={<UserOutlined />} />
          <span>{record.realName || record.username}</span>
        </Space>
      ),
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '专长',
      key: 'specialties',
      render: (_, record) => (
        <Space wrap>
          {record.coachProfile?.specialties?.map((s, i) => (
            <Tag key={i}>{s}</Tag>
          ))}
        </Space>
      ),
    },
    {
      title: '评分',
      key: 'rating',
      render: (_, record) => (
        <Space>
          <Rate disabled value={record.coachProfile?.rating || 0} allowHalf />
          <span>{record.coachProfile?.rating?.toFixed(1)}</span>
        </Space>
      ),
    },
    {
      title: '优先级',
      key: 'priority',
      render: (_, record) => (
        <Space>
          <span>{record.coachProfile?.priority || 0}</span>
          {record.coachProfile?.badReviewCount > 0 && (
            <Tag color="red">差评:{record.coachProfile.badReviewCount}</Tag>
          )}
        </Space>
      ),
    },
    {
      title: '评价数',
      key: 'reviews',
      dataIndex: ['coachProfile', 'reviewCount'],
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (s) => getStatusTag(s),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Button type="link" size="small" icon={<StarOutlined />} onClick={() => handleAdjustPriority(record)}>
            优先级
          </Button>
          <Popconfirm
            title="确定禁用该教练?"
            onConfirm={() => handleDelete(record._id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              禁用
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>教练管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          新增教练
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={coaches}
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

      <Modal
        title={editingCoach ? '编辑教练' : '新增教练'}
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
          {!editingCoach && (
            <>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="username"
                    label="用户名"
                    rules={[{ required: true, message: '请输入用户名' }]}
                  >
                    <Input placeholder="请输入用户名" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="phone"
                    label="手机号"
                    rules={[{ required: true, message: '请输入手机号' }]}
                  >
                    <Input placeholder="请输入手机号" />
                  </Form.Item>
                </Col>
              </Row>
            </>
          )}
          <Form.Item
            name="realName"
            label="真实姓名"
            rules={[{ required: true, message: '请输入真实姓名' }]}
          >
            <Input placeholder="请输入真实姓名" />
          </Form.Item>
          <Form.Item
            name="specialties"
            label="专长"
            rules={[{ required: true, message: '请选择专长' }]}
          >
            <Select mode="multiple" placeholder="请选择专长">
              {specialties.map(s => (
                <Option key={s} value={s}>{s}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="certification"
            label="资质证书"
          >
            <Input placeholder="请输入资质证书" />
          </Form.Item>
          <Form.Item
            name="introduction"
            label="个人简介"
          >
            <TextArea rows={3} placeholder="请输入个人简介" />
          </Form.Item>
          {editingCoach && (
            <Form.Item
              name="status"
              label="状态"
              rules={[{ required: true, message: '请选择状态' }]}
            >
              <Select>
                <Option value="active">在职</Option>
                <Option value="inactive">离职</Option>
                <Option value="suspended">停职</Option>
              </Select>
            </Form.Item>
          )}
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingCoach ? '更新' : '创建'}
              </Button>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="调整教练排课优先级"
        open={priorityModalVisible}
        onCancel={() => setPriorityModalVisible(false)}
        footer={null}
        width={500}
      >
        <p style={{ marginBottom: 16 }}>
          优先级越高，排课越靠前。差评经核实后会降低优先级。
        </p>
        <Form
          form={priorityForm}
          layout="vertical"
          onFinish={handlePrioritySubmit}
        >
          <Form.Item
            name="priority"
            label="优先级 (0-10)"
            rules={[{ required: true, message: '请设置优先级' }]}
          >
            <Slider
              min={0}
              max={10}
              marks={{
                0: '0',
                5: '5',
                10: '10'
              }}
            />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">确认</Button>
              <Button onClick={() => setPriorityModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default Coaches;
