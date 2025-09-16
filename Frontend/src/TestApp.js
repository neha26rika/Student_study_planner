import React from 'react';

function TestApp() {
  return React.createElement('div', {
    style: {
      padding: '50px',
      textAlign: 'center',
      backgroundColor: 'red',
      color: 'white',
      fontSize: '2rem',
      minHeight: '100vh'
    }
  }, 'TEST APP WORKING!!!');
}

export default TestApp;