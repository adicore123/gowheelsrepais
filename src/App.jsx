import React, { useState, useEffect } from 'react';
import DataTable from './components/DataTable';
import rawData from './data.json';
import { Wrench, Upload, RefreshCw } from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import confetti from 'canvas-confetti';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

function App() {
  const [logo, setLogo] = useState(null);

  useEffect(() => {
    const savedLogo = localStorage.getItem('gowheels_logo');
    if (savedLogo) {
      setLogo(savedLogo);
    }
  }, []);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;
        setLogo(base64String);
        localStorage.setItem('gowheels_logo', base64String);
        
        // Success feedback
        toast.success('הלוגו הועלה ונשמר בהצלחה! 🎉', {
          position: "top-left",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: "light",
        });

        // Trigger confetti celebration
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetLogo = () => {
    setLogo(null);
    localStorage.removeItem('gowheels_logo');
    toast.info('הלוגו אופס לברירת המחדל', {
      position: "top-left",
      autoClose: 2000,
      theme: "light",
    });
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand">
          <div className="logo-container">
            <input 
              type="file" 
              id="logo-upload" 
              accept="image/*" 
              onChange={handleLogoChange} 
              style={{ display: 'none' }}
            />
            <label htmlFor="logo-upload" className="logo-label">
              {logo ? (
                <div className="logo-uploaded-wrapper" title="לחץ להחלפת לוגו">
                  <img src={logo} alt="Logo" className="uploaded-logo" />
                  <div className="upload-overlay">
                    <Upload size={16} color="white" />
                  </div>
                </div>
              ) : (
                <div className="logo-placeholder" title="לחץ להעלאת לוגו">
                  <Wrench size={28} color="white" />
                  <div className="upload-overlay">
                    <Upload size={16} color="white" />
                  </div>
                </div>
              )}
            </label>
          </div>
          <div>
            <h1 className="app-title">Gowheels Repairs</h1>
            <p className="app-subtitle">מערכת תצוגת דוחות מתקדמת</p>
          </div>
        </div>
        
        <div className="header-actions">
          {logo && (
            <button className="reset-logo-btn" onClick={handleResetLogo} title="איפוס לוגו לברירת מחדל">
              <RefreshCw size={14} style={{ marginLeft: '4px' }} />
              איפוס לוגו
            </button>
          )}
        </div>
      </header>

      <main>
        <DataTable data={rawData} />
      </main>

      {/* React Toastify container for styling feedback */}
      <ToastContainer limit={3} />
    </div>
  );
}

export default App;
