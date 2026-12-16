'use client';

import dynamic from 'next/dynamic';

const RealAuthScreen = dynamic(() => import('./real-auth-app'));

export { RealAuthScreen };
