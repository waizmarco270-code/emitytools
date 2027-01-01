'use client';

import React from 'react';
import { EmityAuthView } from './EmityAuthView';

export const SignupPage: React.FC = () => {
  return <EmityAuthView initialMode="signup" />;
};
