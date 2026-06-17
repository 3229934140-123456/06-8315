import React, { useEffect } from 'react';
import { useDidShow, useDidHide } from '@tarojs/taro';
import { UserProvider } from './store/user';
import './app.scss';

function App(props) {
  useEffect(() => {
    console.log('[App] Gym Member MiniApp initialized');
  }, []);

  useDidShow(() => {
    console.log('[App] App showed');
  });

  useDidHide(() => {
    console.log('[App] App hidden');
  });

  return (
    <UserProvider>
      {props.children}
    </UserProvider>
  );
}

export default App;
