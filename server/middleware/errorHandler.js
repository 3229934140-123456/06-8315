const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);
  
  let error = { ...err };
  error.message = err.message;
  
  if (err.name === 'CastError') {
    const message = `资源不存在，ID: ${err.value}`;
    return res.status(404).json({ error: message });
  }
  
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    const message = `字段 '${field}' 的值已存在，请使用其他值`;
    return res.status(400).json({ error: message });
  }
  
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({ error: messages.join(', ') });
  }
  
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: '无效的token，请重新登录' });
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'token已过期，请重新登录' });
  }
  
  res.status(error.statusCode || 500).json({
    error: error.message || '服务器内部错误'
  });
};

module.exports = errorHandler;
