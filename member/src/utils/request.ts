import Taro from '@tarojs/taro';

interface RequestOptions {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: any;
  header?: Record<string, string>;
}

export const request = async <T>(options: RequestOptions): Promise<T> => {
  const { url, method = 'GET', data, header = {} } = options;
  
  const token = Taro.getStorageSync('token');
  if (token) {
    header.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await Taro.request({
      url: `http://localhost:3000/api${url}`,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        ...header
      }
    });

    if (res.statusCode >= 200 && res.statusCode < 300) {
      console.log(`[Request] ${method} ${url} success`);
      return res.data as T;
    } else {
      console.error(`[Request] ${method} ${url} failed:`, res.statusCode, res.data);
      throw new Error(res.data?.message || '请求失败');
    }
  } catch (error) {
    console.error(`[Request] ${method} ${url} error:`, error);
    throw error;
  }
};

export default request;
