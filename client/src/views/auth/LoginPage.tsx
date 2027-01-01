'use client';

import React from 'react';
import { EmityAuthView } from './EmityAuthView';

export const LoginPage: React.FC = () => {
  return <EmityAuthView initialMode="signin" />;
};
