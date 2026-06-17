import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, TextArea, Switch, Space, Popconfirm, message, Tag, Avatar, Rate, Descriptions } from 'antd';
import { CheckOutlined, CloseOutlined, UserOutlined, StarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getReviews, verifyReview, replyReview, deleteReview } from '../api';

function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [verifyModalVisible, setVerifyModalVisible] = useState(false);
  const [replyModalVisible, setReplyModalVisible] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [verifyForm] = Form.useForm();
  const [replyForm] = Form.useForm();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    loadReviews();
  }, [pagination.current, pagination.pageSize, filterType]);

  const loadReviews = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.current,
        limit: pagination.pageSize
      };
      if (filterType === 'pending') {
        params.isBadReview = true;
        params.isVerified = false;
      } else if (filterType === 'verified') {
        params.isVerified = true;
      } else if (filterType === 'bad') {
        params.isBadReview = true;
      }
      
      const res = await getReviews(params);
      setReviews(res.data);
      setPagination(prev => ({ ...prev, total: res.pagination.total }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (record) => {
    setSelectedReview(record);
    setDetailModalVisible(true);
  };

  const handleVerify = (record) => {
    setSelectedReview(record);
    verifyForm.resetFields();
    verifyForm.setFieldsValue({
      isVerified: true,
      affectsCoachPriority: record.isBadReview
    });
    setVerifyModalVisible(true);
  };

  const handleReply = (record) => {
    setSelectedReview(record);
    replyForm.resetFields();
    replyForm.setFieldsValue({
      reply: record.reply || ''
    });
    setReplyModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteReview(id);
      message.success('删除成功');
      loadReviews();
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerifySubmit = async (values) => {
    try {
      await verifyReview(selectedReview._id, values);
      message.success('审核完成');
      setVerifyModalVisible(false);
      loadReviews();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReplySubmit = async (values) => {
    try {
      await replyReview(selectedReview._id, values);
      message.success('回复成功');
      setReplyModalVisible(false);
      loadReviews();
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    {
      title: '会员',
      key: 'member',
      render: (_, record) => (
        <Space>
          <Avatar size="small" src={record.member?.avatar} icon={<UserOutlined />} />
          <span>{record.member?.realName}</span>
        </Space>
      ),
    },
    {
      title: '教练',
      key: 'coach',
      render: (_, record) => (
        <Space>
          <Avatar size="small" src={record.coach?.avatar} icon={<UserOutlined />} />
          <span>{record.coach?.realName}</span>
        </Space>
      ),
    },
    {
      title: '课程',
      key: 'course',
      render: (_, record) => record.course?.name || '-',
    },
    {
      title: '评分',
      key: 'rating',
      render: (_, record) => (
        <Space>
          <Rate disabled value={record.rating} allowHalf />
          {record.isBadReview && <Tag color="red">差评</Tag>}
        </Space>
      ),
    },
    {
      title: '评价内容',
      dataIndex: 'content',
      key: 'content',
      ellipsis: true,
    },
    {
      title: '审核状态',
      key: 'verifyStatus',
      render: (_, record) => {
        if (!record.isBadReview) return <Tag color="default">无需审核</Tag>;
        return record.isVerified 
          ? <Tag color="green">已审核</Tag> 
          : <Tag color="orange">待审核</Tag>;
      },
    },
    {
      title: '是否影响排课',
      key: 'affectsPriority',
      render: (_, record) => {
        if (!record.isBadReview || !record.isVerified) return '-';
        return record.affectsCoachPriority 
          ? <Tag color="red">是</Tag> 
          : <Tag color="green">否</Tag>;
      },
    },
    {
      title: '评价时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (t) => dayjs(t).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          {record.isBadReview && !record.isVerified && (
            <Button type="link" size="small" icon={<CheckOutlined />} onClick={() => handleVerify(record)}>
              审核
            </Button>
          )}
          <Button type="link" size="small" onClick={() => handleReply(record)}>
            {record.reply ? '编辑回复' : '回复'}
          </Button>
          <Popconfirm
            title="确定删除该评价?"
            onConfirm={() => handleDelete(record._id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const filterOptions = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待审核差评' },
    { key: 'verified', label: '已审核' },
    { key: 'bad', label: '所有差评' },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>评价管理</h2>
        <Space>
          <Button.Group>
            {filterOptions.map(opt => (
              <Button
                key={opt.key}
                type={filterType === opt.key ? 'primary' : 'default'}
                onClick={() => setFilterType(opt.key)}
              >
                {opt.label}
              </Button>
            ))}
          </Button.Group>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={reviews}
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
        title="评价详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width={600}
      >
        {selectedReview && (
          <div>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="会员" span={2}>
                <Space>
                  <Avatar size="small" src={selectedReview.member?.avatar} icon={<UserOutlined />} />
                  <span>{selectedReview.member?.realName}</span>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="教练">
                <Space>
                  <Avatar size="small" src={selectedReview.coach?.avatar} icon={<UserOutlined />} />
                  <span>{selectedReview.coach?.realName}</span>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="课程">
                {selectedReview.course?.name}
              </Descriptions.Item>
              <Descriptions.Item label="上课时间">
                {selectedReview.schedule && `${dayjs(selectedReview.schedule.date).format('YYYY-MM-DD')} ${selectedReview.schedule.startTime}`}
              </Descriptions.Item>
              <Descriptions.Item label="评分" span={2}>
                <Rate disabled value={selectedReview.rating} allowHalf />
                <span style={{ marginLeft: 8 }}>{selectedReview.rating}分</span>
                {selectedReview.isBadReview && <Tag color="red">差评</Tag>}
              </Descriptions.Item>
              <Descriptions.Item label="评价内容" span={2}>
                {selectedReview.content}
              </Descriptions.Item>
              {selectedReview.tags?.length > 0 && (
                <Descriptions.Item label="标签" span={2}>
                  {selectedReview.tags.map((tag, i) => (
                    <Tag key={i}>{tag}</Tag>
                  ))}
                </Descriptions.Item>
              )}
              {selectedReview.reply && (
                <Descriptions.Item label="商家回复" span={2}>
                  {selectedReview.reply}
                  <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                    {dayjs(selectedReview.replyAt).format('YYYY-MM-DD HH:mm')}
                  </div>
                </Descriptions.Item>
              )}
              <Descriptions.Item label="评价时间" span={2}>
                {dayjs(selectedReview.createdAt).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>

      <Modal
        title="审核评价"
        open={verifyModalVisible}
        onCancel={() => setVerifyModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form
          form={verifyForm}
          layout="vertical"
          onFinish={handleVerifySubmit}
        >
          <Form.Item
            name="isVerified"
            label="审核通过"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          <Form.Item
            name="affectsCoachPriority"
            label="是否影响教练排课优先级"
            valuePropName="checked"
            extra="差评核实后将降低教练排课优先级"
          >
            <Switch />
          </Form.Item>
          <Form.Item
            name="verificationNotes"
            label="审核备注"
          >
            <TextArea rows={3} placeholder="请输入审核备注" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">确认</Button>
              <Button onClick={() => setVerifyModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="回复评价"
        open={replyModalVisible}
        onCancel={() => setReplyModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form
          form={replyForm}
          layout="vertical"
          onFinish={handleReplySubmit}
        >
          <Form.Item
            name="reply"
            label="回复内容"
            rules={[{ required: true, message: '请输入回复内容' }]}
          >
            <TextArea rows={4} placeholder="请输入回复内容" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">确认</Button>
              <Button onClick={() => setReplyModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default Reviews;
