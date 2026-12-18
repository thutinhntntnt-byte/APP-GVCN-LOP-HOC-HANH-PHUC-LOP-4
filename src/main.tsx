import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ParentPortalModal} from './components/ParentPortalModal';
import {getStoredApiUrl} from './utils/sheetsApi';
import './index.css';

// Link phụ huynh (?phuhuynh=1): chỉ mở cổng tra cứu, không vào giao diện giáo viên
const params = new URLSearchParams(window.location.search);
const isParentMode = params.has('phuhuynh');
const parentApiUrl = params.get('api') || getStoredApiUrl();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isParentMode ? (
      parentApiUrl ? (
        <ParentPortalModal
          isOpen
          standalone
          onClose={() => {}}
          students={[]}
          teams={[]}
          apiUrl={parentApiUrl}
          className={params.get('lop') || ''}
          teacherName={params.get('gv') || ''}
        />
      ) : (
        <div style={{padding: 24, fontFamily: 'sans-serif', textAlign: 'center'}}>
          Link tra cứu chưa đúng. Ba Mẹ vui lòng xin lại link từ giáo viên chủ nhiệm.
        </div>
      )
    ) : (
      <App />
    )}
  </StrictMode>,
);
