import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, InputNumber, Switch, Space, Popconfirm, message, Tag, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { getCourses, createCourse, updateCourse, deleteCourse } from '../api';

const { Option } = Select;
const { TextArea } = Input;

const courseTypes = [
  { value: 'yoga', label: '瑜伽', color: 'green' },
  { value: 'spinning', label: '动感单车', color: 'orange' },
  { value: 'personal', label: '私教课', color: 'blue' },
  { value: 'group', label: '团体课', color: 'purple' },
  { value: 'dance', label: '舞蹈', color: 'pink' },
  { value: 'fitness', label: '健身', color: 'cyan' },
  { value: 'other', label: '其他', color: 'default' },
];

const difficulties = [
  { value: 'beginner', label: '初级' },
  { value: 'intermediate', label: '中级' },
  { value: 'advanced', label: '高级' },
  { value: 'all', label: '所有级别' },
];

function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });

  useEffect(() => {
    loadCourses();
  }, [pagination.current, pagination.pageSize]);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const res = await getCourses({
        page: pagination.current,
        limit: pagination.pageSize
      });
      setCourses(res.data);
      setPagination(prev => ({ ...prev, total: res.pagination.total }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingCourse(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingCourse(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteCourse(id);
      message.success('删除成功');
      loadCourses();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingCourse) {
        await updateCourse(editingCourse._id, values);
        message.success('更新成功');
      } else {
        await createCourse(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      loadCourses();
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    {
      title: '课程名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type) => {
        const typeInfo = courseTypes.find(t => t.value === type);
        return <Tag color={typeInfo?.color}>{typeInfo?.label || type}</Tag>;
      }
    },
    {
      title: '难度',
      dataIndex: 'difficulty',
      key: 'difficulty',
      render: (d) => difficulties.find(item => item.value === d)?.label || d
    },
    {
      title: '时长(分钟)',
      dataIndex: 'duration',
      key: 'duration',
    },
    {
      title: '容量',
      dataIndex: 'capacity',
      key: 'capacity',
      render: (c, record) => `${c}人 (${record.minCapacity || 1}人起)`
    },
    {
      title: '是否私教',
      dataIndex: 'isPrivate',
      key: 'isPrivate',
      render: (v) => v ? '是' : '否'
    },
    {
      title: '平均上座率',
      dataIndex: 'avgAttendanceRate',
      key: 'avgAttendanceRate',
      render: (v) => `${v || 0}%`
    },
    {
      title: '状态',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (v) => <Tag color={v ? 'green' : 'red'}>{v ? '启用' : '禁用'}</Tag>
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确定删除该课程?"
            onConfirm={() => handleDelete(record._id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>课程管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          新增课程
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={courses}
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
        title={editingCourse ? '编辑课程' : '新增课程'}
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
            name="name"
            label="课程名称"
            rules={[{ required: true, message: '请输入课程名称' }]}
          >
            <Input placeholder="请输入课程名称" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="type"
                label="课程类型"
                rules={[{ required: true, message: '请选择课程类型' }]}
              >
                <Select placeholder="请选择课程类型">
                  {courseTypes.map(type => (
                    <Option key={type.value} value={type.value}>{type.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="difficulty"
                label="难度级别"
                rules={[{ required: true, message: '请选择难度级别' }]}
              >
                <Select placeholder="请选择难度级别">
                  {difficulties.map(d => (
                    <Option key={d.value} value={d.value}>{d.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="duration"
                label="时长(分钟)"
                rules={[{ required: true, message: '请输入课程时长' }]}
              >
                <InputNumber min={15} step={5} style={{ width: '100%' }} placeholder="请输入时长" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="capacity"
                label="课程容量"
                rules={[{ required: true, message: '请输入课程容量' }]}
              >
                <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入容量" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="minCapacity"
                label="最小开课人数"
                initialValue={1}
              >
                <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入最小人数" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="color"
                label="日历颜色"
                initialValue="#1890ff"
              >
                <Input type="color" style={{ width: '100%', height: 32 }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="location"
            label="上课地点"
          >
            <Input placeholder="请输入上课地点" />
          </Form.Item>
          <Form.Item
            name="description"
            label="课程描述"
          >
            <TextArea rows={3} placeholder="请输入课程描述" />
          </Form.Item>
          <Form.Item
            name="isPrivate"
            label="是否私教课"
            valuePropName="checked"
            initialValue={false}
          >
            <Switch />
          </Form.Item>
          <Form.Item
            name="isActive"
            label="是否启用"
            valuePropName="checked"
            initialValue={true}
          >
            <Switch />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingCourse ? '更新' : '创建'}
              </Button>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default Courses;
