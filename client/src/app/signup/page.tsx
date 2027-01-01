import { SignUp } from '@clerk/nextjs';
import { Suspense } from 'react';

export default function Page() {
  return (
    <div className="flex min-h-[calc(100vh-80px)] items-center justify-center px-4 py-12">
      <Suspense>
        <SignUp routing="hash" />
      </Suspense>
    </div>
  );
}
