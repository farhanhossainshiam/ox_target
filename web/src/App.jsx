import React, { useState, useEffect } from 'react';
import './App.css';
import { fetchNui } from './utils/fetchNui';

function App() {
  const [visible, setVisible] = useState(false);
  const [options, setOptions] = useState([]);
  const [isEyeHover, setIsEyeHover] = useState(false);

  useEffect(() => {
    const handleMessage = (event) => {
      const data = event.data;
      if (data.event === 'visible') {
        setOptions([]);
        setVisible(data.state);
        setIsEyeHover(false);
      } else if (data.event === 'leftTarget') {
        setOptions([]);
        setIsEyeHover(false);
      } else if (data.event === 'setTarget') {
        setIsEyeHover(true);
        let parsedOptions = [];
        
        if (data.options) {
          for (const type in data.options) {
            const opts = data.options[type];
            if (!opts) continue;
            const isArray = Array.isArray(opts);
            const keys = Object.keys(opts);
            
            keys.forEach((key) => {
              const optData = opts[key];
              if (typeof optData !== 'object' || optData === null) return;
              if (!optData.hide) {
                parsedOptions.push({
                  ...optData,
                  targetType: type,
                  targetId: isArray ? parseInt(key, 10) + 1 : (parseInt(key, 10) || key),
                  zoneId: undefined,
                });
              }
            });
          }
        }
        
        if (data.zones) {
          const zones = Array.isArray(data.zones) ? data.zones : Object.values(data.zones);
          zones.forEach((zoneOpts, i) => {
            const isArray = Array.isArray(zoneOpts);
            const keys = Object.keys(zoneOpts || {});
            
            keys.forEach((key) => {
              const optData = zoneOpts[key];
              if (typeof optData !== 'object' || optData === null) return;
              if (!optData.hide) {
                parsedOptions.push({
                  ...optData,
                  targetType: 'zones',
                  targetId: isArray ? parseInt(key, 10) + 1 : (parseInt(key, 10) || key),
                  zoneId: i + 1,
                });
              }
            });
          });
        }
        setOptions(parsedOptions);
      } else if (data.event === 'updateIcons') {
        const container = document.getElementById('floating-icons-container');
        if (!container) return;
        
        const pool = container.children;
        for (let i = 0; i < data.icons.length; i++) {
            const icon = data.icons[i];
            let el = pool[i];
            if (!el) {
                el = document.createElement('div');
                el.className = 'decorative-diamond floating-icon';
                container.appendChild(el);
            }
            el.style.display = 'flex';
            el.style.left = `calc(${icon.x}% - 7px)`;
            el.style.top = `calc(${icon.y}% - 7px)`;
            if (icon.hovered) {
                el.classList.add('hovered');
            } else {
                el.classList.remove('hovered');
            }
        }
        for (let i = data.icons.length; i < pool.length; i++) {
            pool[i].style.display = 'none';
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleSelect = (option) => {
    fetchNui('select', [option.targetType, option.targetId, option.zoneId]);
  };

  return (
    <>
      <div id="floating-icons-container" className="floating-icons-container" />
      
      {visible && (
        <div className="container">
          {/* Center Eye Icon */}
          <i className={`fa-solid fa-hand-middle-finger center-eye ${isEyeHover ? 'active' : ''}`} />
          
          {/* Options Stack */}
          {options.length > 0 && (
            <div className="menu-stack-container">
              <div className="menu-list">
                {options.map((opt, index) => (
                  <div 
                    key={`${opt.targetType}-${opt.targetId}-${opt.zoneId}-${index}`}
                    className="menu-item"
                    onClick={() => handleSelect(opt)}
                  >
                    {opt.icon && (
                      <i 
                        className={`fa-fw ${opt.icon} option-icon`} 
                        style={{ color: opt.iconColor || 'inherit' }}
                      />
                    )}
                    <span className="option-label">{opt.label || 'Unknown Option'}</span>
                  </div>
                ))}
              </div>
              
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default App;
