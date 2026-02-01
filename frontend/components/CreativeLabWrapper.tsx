// CreativeLabWrapper.tsx - Optional wrapper with Suspense
import React, { Suspense, lazy } from 'react';
import CreativeLab from './CreativeLabSection';

// Dynamically import to avoid SSR issues
const CreativeLabSection = lazy(() => import('./CreativeLabSection'));

const CreativeLabWrapper: React.FC = () => {
  return (
    <Suspense 
      fallback={
        <div style={{ 
          height: '100vh', 
          background: '#fafafa',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            fontSize: '1.2rem',
            color: '#888',
            fontFamily: 'Inter, sans-serif'
          }}>
            Loading Creative Lab...
          </div>
        </div>
      }
    >
      <CreativeLab />
    </Suspense>
  );
};

export default CreativeLabWrapper;