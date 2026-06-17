import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, DatePicker, InputNumber, Space, Popconfirm, message, Tag, Avatar, Descriptions } from 'antd';
import { PlusOutlined, UserOutlined, EditOutlined, DeleteOutlined, DollarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getMembers, getMember, addMembership } from '../api';

const { Option } = Select;

const membershipTypes = [
  { value: 'monthly', label: '月卡', months: 1 },
  { value: 'quarterly', label: '季卡', months: 3 },
  { value: 'yearly', label: '年卡', months: 12 },
];

const paymentMethods = [
  { value: 'wechat', label: '微信支付' },
  { value: 'alipay', label: '支付宝' },
  { value: 'card', label: '银行卡' },
  { value: 'cash', label: '现金' },
  { value: 'transfer', label: '转账' },
];

function Members() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [membershipModalVisible, setMembershipModalVisible] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [form] = Form.useForm();
  const [membershipForm] = Form.useForm();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    loadMembers();
  }, [pagination.current, pagination.pageSize, searchText]);

  const loadMembers = async () => {
    try {
      setLoading(true);
      const res = await getMembers({
        keyword: searchText,
        page: pagination.current,
        limit: pagination.pageSize
      });
      setMembers(res.data);
      setPagination(prev => ({ ...prev, total: res.pagination.total }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = async (record) => {
    try {
      const res = await getMember(record._id);
      setSelectedMember(res.data);
      setDetailModalVisible(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMembership = (record) => {
    setSelectedMember(record);
    membershipForm.resetFields();
    setMembershipModalVisible(true);
  };

  const handleMembershipSubmit = async (values) => {
    try {
      let type, packageName, duration, durationUnit, sessions, amount;
      
      if (values.purchaseType === 'membership') {
        const mt = membershipTypes.find(m => m.value === values.membershipType);
        type = 'membership';
        packageName = mt?.label || '会员';
        duration = mt?.months || 1;
        durationUnit = 'month';
        sessions = 0;
        amount = values.amount;
      } else {
        type = 'session_package';
        packageName = `${values.sessions}节私教课`;
        duration = 0;
        durationUnit = 'session';
        sessions = values.sessions;
        amount = values.amount;
      }
      
      await addMembership(selectedMember._id, {
        type,
        packageName,
        amount,
        duration,
        durationUnit,
        sessions,
        paymentMethod: values.paymentMethod
      });
      
      message.success('添加成功');
      setMembershipModalVisible(false);
      loadMembers();
    } catch (err) {
      console.error(err);
    }
  };

  const getMembershipTag = (type) => {
    const map = {
      monthly: { text: '月卡', color: 'blue' },
      quarterly: { text: '季卡', color: 'green' },
      yearly: { text: '年卡', color: 'purple' },
      none: { text: '未开通', color: 'default' },
    };
    return <Tag color={map[type]?.color}>{map[type]?.text}</Tag>;
  };

  const getStatusTag = (status) => {
    const map = {
      active: { text: '正常', color: 'green' },
      inactive: { text: '未激活', color: 'default' },
      suspended: { text: '已停用', color: 'red' },
    };
    return <Tag color={map[status]?.color}>{map[status]?.text}</Tag>;
  };

  const columns = [
    {
      title: '会员',
      key: 'member',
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
      title: '会员类型',
      key: 'membershipType',
      render: (_, record) => getMembershipTag(record.memberProfile?.membershipType),
    },
    {
      title: '剩余天数',
      key: 'remainingDays',
      render: (_, record) => record.memberProfile?.remainingDays || 0,
    },
    {
      title: '私教课时',
      key: 'sessions',
      render: (_, record) => `${record.memberProfile?.remainingPrivateSessions || 0}/${record.memberProfile?.totalPrivateSessions || 0}`,
    },
    {
      title: '到期时间',
      key: 'expiryDate',
      render: (_, record) => record.memberProfile?.membershipExpiryDate 
        ? dayjs(record.memberProfile.membershipExpiryDate).format('YYYY-MM-DD')
        : '-',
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
          <Button type="link" size="small" onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          <Button type="link" size="small" icon={<DollarOutlined />} onClick={() => handleAddMembership(record)}>
            续费/购课
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>会员管理</h2>
        <Space>
          <Input.Search
            placeholder="搜索会员姓名/手机号"
            allowClear
            onSearch={(value) => setSearchText(value)}
            style={{ width: 250 }}
          />
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={members}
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
        title="会员详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width={600}
      >
        {selectedMember && (
          <div>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="姓名" span={2}>
                {selectedMember.realName || selectedMember.username}
              </Descriptions.Item>
              <Descriptions.Item label="手机号">{selectedMember.phone}</Descriptions.Item>
              <Descriptions.Item label="会员类型">
                {getMembershipTag(selectedMember.memberProfile?.membershipType)}
              </Descriptions.Item>
              <Descriptions.Item label="剩余天数">
                {selectedMember.memberProfile?.remainingDays || 0}天
              </Descriptions.Item>
              <Descriptions.Item label="到期时间">
                {selectedMember.memberProfile?.membershipExpiryDate
                  ? dayjs(selectedMember.memberProfile.membershipExpiryDate).format('YYYY-MM-DD')
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="私教课总数">
                {selectedMember.memberProfile?.totalPrivateSessions || 0}节
              </Descriptions.Item>
              <Descriptions.Item label="已用课时">
                {selectedMember.memberProfile?.usedPrivateSessions || 0}节
              </Descriptions.Item>
              <Descriptions.Item label="剩余课时">
                {selectedMember.memberProfile?.remainingPrivateSessions || 0}节
              </Descriptions.Item>
              <Descriptions.Item label="注册时间" span={2}>
                {dayjs(selectedMember.createdAt).format('YYYY-MM-DD HH:mm')}
              </Descriptions.Item>
            </Descriptions>
            
            {selectedMember.memberProfile?.sessionPackages?.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <h4>课时包记录</h4>
                <Table
                  size="small"
                  dataSource={selectedMember.memberProfile.sessionPackages}
                  rowKey="_id"
                  pagination={false}
                  columns={[
                    { title: '名称', dataIndex: 'name', key: 'name' },
                    { title: '总课时', dataIndex: 'totalSessions', key: 'totalSessions' },
                    { title: '已用', dataIndex: 'usedSessions', key: 'usedSessions' },
                    { title: '购买时间', dataIndex: 'purchaseDate', key: 'purchaseDate', render: d => dayjs(d).format('YYYY-MM-DD') },
                    { title: '状态', key: 'status', render: r => r.isActive ? <Tag color="green">有效</Tag> : <Tag>已过期</Tag> },
                  ]}
                />
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        title="续费/购课"
        open={membershipModalVisible}
        onCancel={() => setMembershipModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form
          form={membershipForm}
          layout="vertical"
          onFinish={handleMembershipSubmit}
        >
          <Form.Item
            name="purchaseType"
            label="购买类型"
            rules={[{ required: true, message: '请选择购买类型' }]}
            initialValue="membership"
          >
            <Select>
              <Option value="membership">会员续费</Option>
              <Option value="session">私教课时包</Option>
            </Select>
          </Form.Item>

          <Form.Item noStyle shouldUpdate={(prev, curr) => prev.purchaseType !== curr.purchaseType}>
            {({ getFieldValue }) => {
              const type = getFieldValue('purchaseType');
              if (type === 'membership') {
                return (
                  <Form.Item
                    name="membershipType"
                    label="会员类型"
                    rules={[{ required: true, message: '请选择会员类型' }]}
                  >
                    <Select>
                      {membershipTypes.map(m => (
                        <Option key={m.value} value={m.value}>{m.label}</Option>
                      ))}
                    </Select>
                  </Form.Item>
                );
              } else {
                return (
                  <Form.Item
                    name="sessions"
                    label="课时数量"
                    rules={[{ required: true, message: '请输入课时数量' }]}
                  >
                    <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入课时数量" />
                  </Form.Item>
                );
              }
            }}
          </Form.Item>

          <Form.Item
            name="amount"
            label="金额(元)"
            rules={[{ required: true, message: '请输入金额' }]}
          >
            <InputNumber min={0} style={{ width: '100%' }} placeholder="请输入金额" />
          </Form.Item>

          <Form.Item
            name="paymentMethod"
            label="支付方式"
            rules={[{ required: true, message: '请选择支付方式' }]}
            initialValue="wechat"
          >
            <Select>
              {paymentMethods.map(p => (
                <Option key={p.value} value={p.value}>{p.label}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">确认</Button>
              <Button onClick={() => setMembershipModalVisible(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default Members;
