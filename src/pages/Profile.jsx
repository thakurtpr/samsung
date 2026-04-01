import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { User, Bird, Star, Trophy, LogIn } from 'lucide-react';

const PLANS = [
  {
    id: 'free', icon: Bird, color: '#f8fafc',
    title: 'Free', sub: 'Access to free content · Live Radio', right: 'Free'
  },
  {
    id: 'monthly', icon: Star, color: '#f59e0b',
    title: 'Monthly', sub: 'Full access to the entire catalog · Ad-free', right: '$9.99\n/ month'
  },
  {
    id: 'yearly', icon: Trophy, color: '#f97316',
    title: 'Yearly', sub: 'Everything from the Monthly plan · 2 months free', right: '$95.88\n/ year'
  }
];

const KEYBOARD_LAYOUT = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', '@'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', '_', '-', '.'],
  ['Caps', 'Space', 'Clear', 'Backspace', '.com']
];

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const ProfilePage = ({ navigate, user, setUser }) => {
  const [focusSection, setFocusSection] = useState('form');
  const [formIndex, setFormIndex] = useState(0); // 0: Google, 1: FB, 2: Email, 3: Pass, 4: Log in, 5: Create
  const [planIndex, setPlanIndex] = useState(0);
  const [sidebarIndex, setSidebarIndex] = useState(6);

  // Custom TV Keyboard States
  const [kbRow, setKbRow] = useState(0);
  const [kbCol, setKbCol] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [isCaps, setIsCaps] = useState(false);

  console.log("USER FROM STORAGE in Profile:", user);


  // API & Validation States
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const getInitials = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSignup = async () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (!validateEmail(email)) newErrors.email = "Enter valid email";
    if (password.length < 6) newErrors.password = "Password must be at least 6 characters";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const response = await api.post('/api/admin/signup', {
        name,
        email,
        password,
        role: "admin"
      });

      const data = response.data;
      console.log("API RAW RESPONSE Signup:", data);

      if (data.success || response.status === 201 || response.status === 200) {
        // As per requirement: Extract response.data.data
        const profileData = data.data;

        const token = data.token || profileData.token;
        const userData = {
          id: parseInt(profileData.id),
          name: profileData.name || name,
          email: profileData.email || email,
          role: profileData.role || "admin"
        };

        localStorage.setItem('adminToken', token);
        localStorage.setItem('adminProfile', JSON.stringify(userData));

        if (setUser) setUser(userData);

        // Clear form
        setName('');
        setEmail('');
        setPassword('');

        // flip back to login or just stay logged in
        setIsSignup(false);
        setFormIndex(4);

      } else {
        setErrors({ api: data.message || "Signup failed" });
      }
    } catch (err) {
      console.error("Signup error:", err);
      const msg = err.response?.data?.message || err.message || "Network error";
      setErrors({ api: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    const newErrors = {};
    if (!validateEmail(email)) newErrors.email = "Enter valid email";
    if (password.length < 6) newErrors.password = "Password must be at least 6 characters";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const response = await api.post('/api/admin/login', { email, password });
      const data = response.data;
      console.log("API RAW RESPONSE Login:", data);

      if (data.success || response.status === 200) {
        const profileData = data.data;
        const token = profileData.token || data.token;
        
        const userData = {
          id: parseInt(profileData.id),
          name: profileData.name || "User",
          email: profileData.email || email,
          role: profileData.role || "admin"
        };

        // Storage logic: separate token and profile
        localStorage.setItem('adminToken', token);
        localStorage.setItem('adminProfile', JSON.stringify(userData));
        
        if (setUser) setUser(userData);

        // Clear form
        setEmail('');
        setPassword('');
        setErrors({});
      } else {
        setErrors({ api: data.message || "Invalid credentials" });
      }
    } catch (err) {
      console.error("Login error:", err);
      const msg = err.response?.data?.message || err.message || "Network error";
      setErrors({ api: msg });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && focusSection !== 'sidebar') {
      setFocusSection('back');
      setSidebarIndex(7); // User Card index
    }
  }, [user]);

  useEffect(() => {
    document.body.tabIndex = "0";
    document.body.focus();

    const handleKey = (e) => {
      let key = e.key;
      if (e.keyCode === 37) key = 'ArrowLeft';
      else if (e.keyCode === 38) key = 'ArrowUp';
      else if (e.keyCode === 39) key = 'ArrowRight';
      else if (e.keyCode === 40) key = 'ArrowDown';
      else if (e.keyCode === 13) key = 'Enter';
      else if (e.keyCode === 10009 || e.keyCode === 461 || e.keyCode === 8) key = 'Backspace';

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) {
        e.preventDefault();
      }

      if (key === 'Backspace' || key === 'Escape') {
        if (focusSection === 'keyboard') {
          setFocusSection('form');
        } else {
          navigate('home');
        }
        return;
      }

      if (key === 'Enter') {
        if (loading) return; // Ignore Enter when busy

        if (focusSection === 'sidebar') {
          const menuItemsNavs = user
            ? ['home', 'library', 'live', 'podcast', 'radio', 'search', 'settings']
            : ['home', 'library', 'live', 'podcast', 'radio', 'search', 'profile', 'settings'];
          if (menuItemsNavs[sidebarIndex] !== 'profile') {
            navigate(menuItemsNavs[sidebarIndex]);
          }
        } else if (focusSection === 'back') {
          navigate('home');
        } else if (focusSection === 'logout') {
          handleLogout();
        } else if (focusSection === 'form') {
          if (isSignup) {
            if (formIndex === 0) console.log('Google Auth Triggered (Signup)');
            else if (formIndex === 1) console.log('Facebook Auth Triggered (Signup)');
            else if (formIndex >= 2 && formIndex <= 4) setFocusSection('keyboard');
            else if (formIndex === 5) handleSignup();
            else if (formIndex === 6) {
              setIsSignup(false);
              setFormIndex(0);
              setErrors({});
            }
          } else {
            if (formIndex === 2 || formIndex === 3) setFocusSection('keyboard');
            else if (formIndex === 4) handleLogin();
            else if (formIndex === 5) {
              setIsSignup(true);
              setFormIndex(0);
              setErrors({});
            }
            else if (formIndex === 0) console.log('Google Auth Triggered');
            else if (formIndex === 1) console.log('Facebook Auth Triggered');
          }
        } else if (focusSection === 'plans') {
          console.log('Selected Plan:', PLANS[planIndex].title);
        } else if (focusSection === 'keyboard') {
          const keyChar = KEYBOARD_LAYOUT[kbRow][kbCol];
          const updateField = (val, isBackspace = false, isClear = false) => {
            let setter = null;

            if (isSignup) {
              if (formIndex === 2) { setter = setName; }
              else if (formIndex === 3) { setter = setEmail; }
              else if (formIndex === 4) { setter = setPassword; }
            } else {
              if (formIndex === 2) { setter = setEmail; }
              else if (formIndex === 3) { setter = setPassword; }
            }

            if (!setter) return;
            if (isBackspace) setter(prev => prev.slice(0, -1));
            else if (isClear) setter('');
            else {
              const char = (val.length === 1 && /[a-z]/i.test(val))
                ? (isCaps ? val.toUpperCase() : val.toLowerCase())
                : val;
              setter(prev => prev + char);
            }
          };

          if (keyChar === 'Caps') setIsCaps(prev => !prev);
          else if (keyChar === 'Backspace') updateField(null, true);
          else if (keyChar === 'Clear') updateField(null, false, true);
          else {
            const val = keyChar === 'Space' ? ' ' : keyChar;
            updateField(val);
          }
        }
        return;
      }

      let newSection = focusSection;
      let newForm = formIndex;
      let newPlan = planIndex;
      let newSidebar = sidebarIndex;
      let newKbRow = kbRow;
      let newKbCol = kbCol;

      switch (key) {
        case 'ArrowRight':
          if (focusSection === 'sidebar') {
            if (user) {
              newSection = 'back';
            } else {
              newSection = 'form';
            }
          } else if (focusSection === 'back') {
            if (!user) {
              newSection = 'form';
              newForm = 0;
            }
          } else if (focusSection === 'form') {
            const isKeyboardField = isSignup ? (formIndex >= 2 && formIndex <= 4) : (formIndex === 2 || formIndex === 3);
            if (isKeyboardField) newSection = 'keyboard';
            else newSection = 'plans';
          } else if (focusSection === 'keyboard') {
            if (kbRow === 4) {
              if (kbCol < 4) newKbCol = kbCol + 1;
            } else {
              if (kbCol < KEYBOARD_LAYOUT[kbRow].length - 1) newKbCol = kbCol + 1;
            }
          }
          break;

        case 'ArrowLeft':
          if (focusSection === 'plans') {
            newSection = 'form';
          } else if (focusSection === 'keyboard') {
            if (kbCol > 0) newKbCol = kbCol - 1;
            else newSection = 'form';
          } else if (focusSection === 'form' || focusSection === 'back' || focusSection === 'logout') {
            newSection = 'sidebar';
          }
          break;

        case 'ArrowUp':
          if (focusSection === 'sidebar') {
            newSidebar = Math.max(0, sidebarIndex - 1);
          } else if (focusSection === 'logout') {
            newSection = 'back';
          } else if (focusSection === 'form') {
            if (formIndex > 0) newForm = formIndex - 1;
            else newSection = 'back';
          } else if (focusSection === 'plans') {
            newPlan = Math.max(0, planIndex - 1);
          } else if (focusSection === 'keyboard') {
            if (kbRow > 0) {
              newKbRow = kbRow - 1;
              if (kbRow === 4) {
                // Map 5 cols to 10 cols
                if (kbCol === 0) newKbCol = 0; // Caps -> q
                else if (kbCol === 1) newKbCol = 2; // Space -> e
                else if (kbCol === 2) newKbCol = 5; // Clear -> y
                else if (kbCol === 3) newKbCol = 7; // Backspace -> i
                else if (kbCol === 4) newKbCol = 9; // .com -> p
              }
            } else {
              newSection = 'back';
            }
          }
          break;

        case 'ArrowDown':
          if (focusSection === 'sidebar') {
            newSidebar = Math.min(7, sidebarIndex + 1);
          } else if (focusSection === 'back') {
            if (user) {
              newSection = 'logout';
            } else {
              newSection = 'form';
              newForm = 0;
            }
          } else if (focusSection === 'form') {
            const maxForm = isSignup ? 6 : 5;
            newForm = Math.min(maxForm, formIndex + 1);
          } else if (focusSection === 'plans') {
            newPlan = Math.min(2, planIndex + 1);
          } else if (focusSection === 'keyboard') {
            if (kbRow < 4) {
              newKbRow = kbRow + 1;
              if (newKbRow === 4) {
                // Map 10 cols to 5 cols
                if (kbCol <= 1) newKbCol = 0; // Caps
                else if (kbCol <= 3) newKbCol = 1; // Space
                else if (kbCol <= 5) newKbCol = 2; // Clear
                else if (kbCol <= 7) newKbCol = 3; // Backspace
                else newKbCol = 4; // .com
              }
            }
          }
          break;

        default:
          break;
      }

      setFocusSection(newSection);
      setFormIndex(newForm);
      setPlanIndex(newPlan);
      setSidebarIndex(newSidebar);
      setKbRow(newKbRow);
      setKbCol(newKbCol);
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [focusSection, formIndex, planIndex, sidebarIndex, kbRow, kbCol, email, password, name, isSignup, isCaps, navigate, user]);

  const handleLogout = () => {
    localStorage.removeItem("adminProfile");
    localStorage.removeItem("adminToken");
    if (setUser) setUser(null);
    navigate('home');
  };

  // IF LOGGED IN - RENDER DASHBOARD
  if (user) {
    return (
      <div style={{
        width: '100vw', height: '100vh', backgroundColor: '#020408', color: '#fff',
        display: 'flex', overflow: 'hidden', fontFamily: '"Outfit", sans-serif'
      }}>
        <Sidebar
          focus={{ section: focusSection === 'sidebar' ? 'sidebar' : null, rowIndex: sidebarIndex }}
          navigate={navigate} activePage="profile" user={user}
        />
        <div style={{ flex: 1, marginLeft: '80px', padding: '40px', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
          {/* Dashboard Header Back Button */}
          <div style={{ marginBottom: '40px' }}>
            <div
              tabIndex={0}
              onClick={() => navigate('home')}
              style={{
                width: "56px", height: "56px", borderRadius: "14px",
                display: "flex", alignItems: "center", justifyContent: "center",
                background: focusSection === "back" ? "rgba(0,255,204,0.15)" : "rgba(255,255,255,0.05)",
                border: focusSection === "back" ? "2px solid #00ffcc" : "1px solid rgba(255,255,255,0.08)",
                cursor: 'pointer', fontSize: '24px', fontWeight: 'bold', color: '#fff',
                transform: focusSection === "back" ? "scale(1.05)" : "scale(1)",
                boxShadow: focusSection === "back" ? "0 0 20px rgba(0,255,204,0.3)" : "none",
                transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                outline: 'none'
              }}
            >←</div>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{
              background: 'linear-gradient(180deg, #0f172a, #020617)',
              padding: '48px', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px',
              width: '100%', maxWidth: '600px', textAlign: 'center',
              boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
            }}>
              <div style={{
                width: '120px', height: '120px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '48px', fontWeight: 'bold', color: '#000',
                boxShadow: '0 0 30px rgba(34,197,94,0.3)'
              }}>
                {getInitials(user?.name)}
              </div>

              <div>
                <h1 style={{ fontSize: '36px', margin: '0 0 8px 0' }}>{user?.name}</h1>
                <p style={{ fontSize: '18px', color: '#64748B', margin: '0 0 4px 0' }}>{user?.email}</p>
                <p style={{ fontSize: '14px', color: '#475569', margin: '0 0 16px 0' }}>Admin ID: {user?.id}</p>
                
                <div style={{
                  display: 'inline-block', padding: '6px 20px',
                  borderRadius: '20px', background: 'rgba(34,197,94,0.1)', color: '#22c55e',
                  fontWeight: 'bold', fontSize: '14px', border: '1px solid rgba(34,197,94,0.2)',
                  textTransform: 'uppercase', letterSpacing: '1px'
                }}>
                  {user?.role || 'ADMIN'}
                </div>
              </div>

              <div style={{ width: '100%', height: '1px', background: 'rgba(255,255,255,0.05)', margin: '10px 0' }} />

              <div
                tabIndex={0}
                onClick={handleLogout}
                style={{
                  width: '100%', padding: '18px', borderRadius: '16px',
                  background: focusSection === 'logout' ? '#ef4444' : 'rgba(239,68,68,0.1)',
                  color: focusSection === 'logout' ? '#fff' : '#ef4444',
                  border: focusSection === 'logout' ? '2px solid #00ffcc' : '2px solid transparent',
                  fontSize: '20px', fontWeight: 'bold', cursor: 'pointer',
                  transition: 'all 0.2s ease', transform: focusSection === 'logout' ? 'scale(1.05)' : 'scale(1)',
                  boxShadow: focusSection === 'logout' ? '0 10px 30px rgba(0,255,204,0.2)' : 'none',
                  outline: 'none'
                }}
              >
                Log Out
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      backgroundColor: '#020408',
      color: '#ffffff',
      display: 'flex',
      overflow: 'hidden',
      fontFamily: '"Outfit", "Plus Jakarta Sans", sans-serif'
    }}>
      <Sidebar
        focus={{ section: focusSection === 'sidebar' ? 'sidebar' : null, rowIndex: sidebarIndex }}
        navigate={navigate}
        activePage="profile"
      />

      <div style={{
        flex: 1,
        marginLeft: '80px',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 40px',
        boxSizing: 'border-box'
      }}>

        {/* Top Header & Back Anchor */}
        <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div
            tabIndex={0}
            onClick={() => navigate('home')}
            style={{
              width: "56px", height: "56px", borderRadius: "14px",
              display: "flex", alignItems: "center", justifyContent: "center",
              background: focusSection === "back" ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.05)",
              border: focusSection === "back" ? "2px solid #22c55e" : "1px solid rgba(255,255,255,0.08)",
              cursor: 'pointer', fontSize: '24px', fontWeight: 'bold',
              transform: focusSection === "back" ? "scale(1.05)" : "scale(1)",
              boxShadow: focusSection === "back" ? "0 0 20px rgba(34,197,94,0.3)" : "none",
              transition: "all 0.2s ease"
            }}
          >←</div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <User size={28} color="#fff" fill="#fff" />
              <h2 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold' }}>Admin Control Center</h2>
            </div>
            <p style={{ margin: '4px 0 0 0', color: '#64748B', fontSize: '14px' }}>
              {user ? "System Administrator Profile" : "User not logged in"}
            </p>
          </div>
        </div>

        {/* 2-Column Split */}
        <div style={{ display: 'flex', gap: '40px', flex: 1, minHeight: 0 }}>

          {/* LEFT: Auth Box with 3D Flip */}
          <div style={{
            width: '420px',
            perspective: '1000px',
            position: 'relative',
            height: 'fit-content'
          }}>
            <div style={{
              width: '100%',
              transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
              transformStyle: 'preserve-3d',
              position: 'relative',
              transform: isSignup ? 'rotateY(180deg)' : 'rotateY(0deg)',
              minHeight: '600px'
            }}>

              {/* FRONT: LOGIN FORM */}
              <div style={{
                width: '100%', height: '100%',
                background: 'linear-gradient(180deg, #0f172a, #020617)',
                borderRadius: '24px',
                padding: '24px 32px',
                border: '1px solid rgba(255,255,255,0.05)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                boxSizing: 'border-box',
                backfaceVisibility: 'hidden',
                position: 'absolute', top: 0, left: 0
              }}>
                <Bird size={48} color="#e2e8f0" fill="#e2e8f0" />
                <h2 style={{ fontSize: '22px', margin: '12px 0 6px 0', fontWeight: 'bold' }}>Welcome to Esprit Sage TV</h2>
                <p style={{ fontSize: '13px', color: '#64748B', margin: '0 0 24px 0' }}>Log in to access your full catalog</p>

                {/* Google */}
                <div style={{
                  width: '100%', padding: '12px', borderRadius: '12px',
                  border: focusSection === 'form' && !isSignup && formIndex === 0 ? '2px solid #22C55E' : '1px solid #1e293b',
                  background: focusSection === 'form' && !isSignup && formIndex === 0 ? 'rgba(34,197,94,0.1)' : 'transparent',
                  transform: focusSection === 'form' && !isSignup && formIndex === 0 ? 'scale(1.05)' : 'none',
                  transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
                  cursor: 'pointer', marginBottom: '12px', fontWeight: 'bold', fontSize: '15px'
                }}>
                  <span style={{ color: '#EA4335', fontSize: '18px', fontWeight: 'bold' }}>G</span> Continue with Google
                </div>

                {/* Facebook */}
                <div style={{
                  width: '100%', padding: '12px', borderRadius: '12px',
                  border: focusSection === 'form' && !isSignup && formIndex === 1 ? '2px solid #22C55E' : '1px solid #1e293b',
                  background: focusSection === 'form' && !isSignup && formIndex === 1 ? 'rgba(34,197,94,0.1)' : 'transparent',
                  transform: focusSection === 'form' && !isSignup && formIndex === 1 ? 'scale(1.05)' : 'none',
                  transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
                  cursor: 'pointer', marginBottom: '16px', fontWeight: 'bold', fontSize: '15px'
                }}>
                  <span style={{ color: '#1877F2', fontSize: '18px', fontWeight: 'bold', fontFamily: 'serif' }}>f</span> Continue with Facebook
                </div>

                {/* Divider */}
                <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: '12px', marginBottom: '16px' }}>
                  <div style={{ flex: 1, height: '1px', background: '#1e293b' }} />
                  <span style={{ color: '#475569', fontSize: '13px' }}>or</span>
                  <div style={{ flex: 1, height: '1px', background: '#1e293b' }} />
                </div>

                {/* Mock Email Input */}
                <div
                  style={{
                    width: '100%', padding: '14px', borderRadius: '12px',
                    border: focusSection === 'form' && !isSignup && formIndex === 2 ? '2px solid #22C55E' : '1px solid #1e293b',
                    background: focusSection === 'form' && !isSignup && formIndex === 2 ? 'rgba(34,197,94,0.05)' : '#0f172a',
                    color: email ? '#fff' : '#64748B', fontSize: '15px', marginBottom: '12px',
                    boxSizing: 'border-box', overflow: 'hidden', whiteSpace: 'nowrap',
                    transform: focusSection === 'form' && !isSignup && formIndex === 2 ? 'scale(1.05)' : 'none',
                    transition: 'all 0.2s', display: 'flex', alignItems: 'center', cursor: 'text'
                  }}
                >
                  {email || 'Email address'}
                  {(focusSection === 'form' && !isSignup && formIndex === 2) && <span style={{ color: '#22C55E', marginLeft: '4px', fontWeight: 'bold' }}>|</span>}
                </div>
                {errors.email && !isSignup && <div style={{ color: '#ef4444', fontSize: '11px', alignSelf: 'flex-start', marginLeft: '4px', marginBottom: '8px' }}>{errors.email}</div>}

                {/* Mock Password Input */}
                <div
                  style={{
                    width: '100%', padding: '14px', borderRadius: '12px',
                    border: focusSection === 'form' && !isSignup && formIndex === 3 ? '2px solid #22C55E' : (errors.password && !isSignup ? '1px solid #ef4444' : '1px solid #1e293b'),
                    background: focusSection === 'form' && !isSignup && formIndex === 3 ? 'rgba(34,197,94,0.05)' : '#0f172a',
                    color: password ? '#fff' : '#64748B', fontSize: '15px', marginBottom: (errors.password && !isSignup) ? '4px' : '20px',
                    boxSizing: 'border-box', overflow: 'hidden', whiteSpace: 'nowrap',
                    transform: focusSection === 'form' && !isSignup && formIndex === 3 ? 'scale(1.05)' : 'none',
                    transition: 'all 0.2s', display: 'flex', alignItems: 'center', cursor: 'text'
                  }}
                >
                  {password ? "•".repeat(password.length) : 'Password'}
                  {(focusSection === 'form' && !isSignup && formIndex === 3) && <span style={{ color: '#22C55E', marginLeft: '4px', fontWeight: 'bold' }}>|</span>}
                </div>
                {errors.password && !isSignup && <div style={{ color: '#ef4444', fontSize: '11px', alignSelf: 'flex-start', marginLeft: '4px', marginBottom: '16px' }}>{errors.password}</div>}

                {errors.api && !isSignup && (
                  <div style={{ color: '#ef4444', fontSize: '13px', marginBottom: '12px', textAlign: 'center', background: 'rgba(239, 68, 68, 0.1)', padding: '8px', borderRadius: '8px', width: '100%', boxSizing: 'border-box' }}>
                    {errors.api}
                  </div>
                )}

                {/* Login Button */}
                <div style={{
                  width: '100%', padding: '14px', borderRadius: '12px',
                  border: focusSection === 'form' && !isSignup && formIndex === 4 ? '3px solid #fff' : '3px solid transparent',
                  background: loading ? '#166534' : '#22C55E', color: loading ? '#fff' : '#000',
                  transform: focusSection === 'form' && !isSignup && formIndex === 4 ? 'scale(1.05)' : 'none',
                  transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  cursor: loading ? 'not-allowed' : 'pointer', marginBottom: '12px', fontWeight: 'bold', fontSize: '15px'
                }}>
                  {loading ? (
                    <>
                      <div className="spinner" style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                      Logging in...
                    </>
                  ) : (
                    <><LogIn size={20} /> Log in</>
                  )}
                </div>

                {/* Create Account */}
                <div style={{
                  width: '100%', padding: '14px', borderRadius: '12px',
                  border: focusSection === 'form' && !isSignup && formIndex === 5 ? '2px solid #22C55E' : '1px solid #1e293b',
                  background: focusSection === 'form' && !isSignup && formIndex === 5 ? 'rgba(34,197,94,0.1)' : '#1e293b',
                  color: '#fff',
                  transform: focusSection === 'form' && !isSignup && formIndex === 5 ? 'scale(1.05)' : 'none',
                  transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', marginBottom: '24px', fontWeight: 'bold', fontSize: '14px'
                }}>
                  Create an account — Free Plan
                </div>

                <p style={{ fontSize: '11px', color: '#475569', textAlign: 'center', margin: 0, lineHeight: '1.5' }}>
                  By logging in, you agree to our Terms of Use and Privacy Policy.
                </p>
              </div>

              {/* BACK: SIGNUP FORM */}
              <div style={{
                width: '100%', height: '100%',
                background: 'linear-gradient(180deg, #0f172a, #020617)',
                borderRadius: '24px',
                padding: '24px 32px',
                border: '1px solid rgba(255,255,255,0.05)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                boxSizing: 'border-box',
                backfaceVisibility: 'hidden',
                position: 'absolute', top: 0, left: 0,
                transform: 'rotateY(180deg)'
              }}>
                <Bird size={48} color="#e2e8f0" fill="#e2e8f0" />
                <h2 style={{ fontSize: '22px', margin: '12px 0 6px 0', fontWeight: 'bold' }}>Join Esprit Sage TV</h2>
                <p style={{ fontSize: '13px', color: '#64748B', margin: '0 0 24px 0' }}>Create your free account today</p>

                {/* Google */}
                <div style={{
                  width: '100%', padding: '12px', borderRadius: '12px',
                  border: focusSection === 'form' && isSignup && formIndex === 0 ? '2px solid #22C55E' : '1px solid #1e293b',
                  background: focusSection === 'form' && isSignup && formIndex === 0 ? 'rgba(34,197,94,0.1)' : 'transparent',
                  transform: focusSection === 'form' && isSignup && formIndex === 0 ? 'scale(1.05)' : 'none',
                  transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
                  cursor: 'pointer', marginBottom: '12px', fontWeight: 'bold', fontSize: '15px'
                }}>
                  <span style={{ color: '#EA4335', fontSize: '18px', fontWeight: 'bold' }}>G</span> Continue with Google
                </div>

                {/* Facebook */}
                <div style={{
                  width: '100%', padding: '12px', borderRadius: '12px',
                  border: focusSection === 'form' && isSignup && formIndex === 1 ? '2px solid #22C55E' : '1px solid #1e293b',
                  background: focusSection === 'form' && isSignup && formIndex === 1 ? 'rgba(34,197,94,0.1)' : 'transparent',
                  transform: focusSection === 'form' && isSignup && formIndex === 1 ? 'scale(1.05)' : 'none',
                  transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px',
                  cursor: 'pointer', marginBottom: '16px', fontWeight: 'bold', fontSize: '15px'
                }}>
                  <span style={{ color: '#1877F2', fontSize: '18px', fontWeight: 'bold', fontFamily: 'serif' }}>f</span> Continue with Facebook
                </div>

                {/* Divider */}
                <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: '12px', marginBottom: '16px' }}>
                  <div style={{ flex: 1, height: '1px', background: '#1e293b' }} />
                  <span style={{ color: '#475569', fontSize: '13px' }}>or</span>
                  <div style={{ flex: 1, height: '1px', background: '#1e293b' }} />
                </div>

                {/* Name Input */}
                <div style={{ width: '100%', marginBottom: '12px' }}>
                  <div
                    style={{
                      width: '100%', padding: '14px', borderRadius: '12px',
                      border: focusSection === 'form' && isSignup && formIndex === 2 ? '2px solid #22C55E' : (errors.name ? '1px solid #ef4444' : '1px solid #1e293b'),
                      background: focusSection === 'form' && isSignup && formIndex === 2 ? 'rgba(34,197,94,0.05)' : '#0f172a',
                      color: name ? '#fff' : '#64748B', fontSize: '15px',
                      boxSizing: 'border-box', overflow: 'hidden', whiteSpace: 'nowrap',
                      transform: focusSection === 'form' && isSignup && formIndex === 2 ? 'scale(1.05)' : 'none',
                      transition: 'all 0.2s', display: 'flex', alignItems: 'center', cursor: 'text'
                    }}
                  >
                    {name || 'Full Name'}
                    {(focusSection === 'form' && isSignup && formIndex === 2) && <span style={{ color: '#22C55E', marginLeft: '4px', fontWeight: 'bold' }}>|</span>}
                  </div>
                  {errors.name && <div style={{ color: '#ef4444', fontSize: '11px', marginTop: '4px', marginLeft: '4px' }}>{errors.name}</div>}
                </div>

                {/* Email Input */}
                <div style={{ width: '100%', marginBottom: '12px' }}>
                  <div
                    style={{
                      width: '100%', padding: '14px', borderRadius: '12px',
                      border: focusSection === 'form' && isSignup && formIndex === 3 ? '2px solid #22C55E' : (errors.email ? '1px solid #ef4444' : '1px solid #1e293b'),
                      background: focusSection === 'form' && isSignup && formIndex === 3 ? 'rgba(34,197,94,0.05)' : '#0f172a',
                      color: email ? '#fff' : '#64748B', fontSize: '15px',
                      boxSizing: 'border-box', overflow: 'hidden', whiteSpace: 'nowrap',
                      transform: focusSection === 'form' && isSignup && formIndex === 3 ? 'scale(1.05)' : 'none',
                      transition: 'all 0.2s', display: 'flex', alignItems: 'center', cursor: 'text'
                    }}
                  >
                    {email || 'Email address'}
                    {(focusSection === 'form' && isSignup && formIndex === 3) && <span style={{ color: '#22C55E', marginLeft: '4px', fontWeight: 'bold' }}>|</span>}
                  </div>
                  {errors.email && <div style={{ color: '#ef4444', fontSize: '11px', marginTop: '4px', marginLeft: '4px' }}>{errors.email}</div>}
                </div>

                {/* Password Input */}
                <div style={{ width: '100%', marginBottom: '20px' }}>
                  <div
                    style={{
                      width: '100%', padding: '14px', borderRadius: '12px',
                      border: focusSection === 'form' && isSignup && formIndex === 4 ? '2px solid #22C55E' : (errors.password ? '1px solid #ef4444' : '1px solid #1e293b'),
                      background: focusSection === 'form' && isSignup && formIndex === 4 ? 'rgba(34,197,94,0.05)' : '#0f172a',
                      color: password ? '#fff' : '#64748B', fontSize: '15px',
                      boxSizing: 'border-box', overflow: 'hidden', whiteSpace: 'nowrap',
                      transform: focusSection === 'form' && isSignup && formIndex === 4 ? 'scale(1.05)' : 'none',
                      transition: 'all 0.2s', display: 'flex', alignItems: 'center', cursor: 'text'
                    }}
                  >
                    {password ? "•".repeat(password.length) : 'Password'}
                    {(focusSection === 'form' && isSignup && formIndex === 4) && <span style={{ color: '#22C55E', marginLeft: '4px', fontWeight: 'bold' }}>|</span>}
                  </div>
                  {errors.password && <div style={{ color: '#ef4444', fontSize: '11px', marginTop: '4px', marginLeft: '4px' }}>{errors.password}</div>}
                </div>

                {/* API Error */}
                {errors.api && (
                  <div style={{ color: '#ef4444', fontSize: '13px', marginBottom: '12px', textAlign: 'center', background: 'rgba(239, 68, 68, 0.1)', padding: '8px', borderRadius: '8px', width: '100%', boxSizing: 'border-box' }}>
                    {errors.api}
                  </div>
                )}

                {/* Sign Up Button */}
                <div style={{
                  width: '100%', padding: '14px', borderRadius: '12px',
                  border: focusSection === 'form' && isSignup && formIndex === 5 ? '3px solid #fff' : '3px solid transparent',
                  background: loading ? '#166534' : '#22C55E', color: loading ? '#fff' : '#000',
                  transform: focusSection === 'form' && isSignup && formIndex === 5 ? 'scale(1.05)' : 'none',
                  transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  cursor: loading ? 'not-allowed' : 'pointer', marginBottom: '12px', fontWeight: 'bold', fontSize: '15px'
                }}>
                  {loading ? (
                    <>
                      <div className="spinner" style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                      Signing up...
                    </>
                  ) : "Sign Up"}
                  <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                </div>

                {/* Back to Login */}
                <div style={{
                  width: '100%', padding: '14px', borderRadius: '12px',
                  border: focusSection === 'form' && isSignup && formIndex === 6 ? '2px solid #22C55E' : '1px solid #1e293b',
                  background: focusSection === 'form' && isSignup && formIndex === 6 ? 'rgba(34,197,94,0.1)' : '#1e293b',
                  color: '#fff',
                  transform: focusSection === 'form' && isSignup && formIndex === 6 ? 'scale(1.05)' : 'none',
                  transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', marginBottom: '24px', fontWeight: 'bold', fontSize: '14px'
                }}>
                  Back to Login
                </div>

                <p style={{ fontSize: '11px', color: '#475569', textAlign: 'center', margin: 0, lineHeight: '1.5' }}>
                  By signing up, you agree to our Terms of Use and Privacy Policy.
                </p>
              </div>

            </div>
          </div>

          {/* RIGHT COL: Dynamic Split between Plans and TV Keyboard */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {(focusSection === 'keyboard' || (isSignup ? formIndex <= 2 : (formIndex === 2 || formIndex === 3))) ? (

              // CUSTOM TV ON-SCREEN KEYBOARD UI
              <div style={{
                display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center',
                animation: 'fadeIn 0.3s ease forwards'
              }}>
                <style>{`
                  @keyframes fadeIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
                `}</style>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <h2 style={{ color: '#64748B', fontSize: '14px', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase', margin: 0 }}>
                    ON-SCREEN KEYBOARD
                  </h2>
                  {isCaps && (
                    <div style={{
                      padding: '4px 12px', borderRadius: '12px', background: 'rgba(34,197,94,0.15)',
                      color: '#22C55E', fontSize: '11px', fontWeight: 'bold', border: '1px solid rgba(34,197,94,0.3)'
                    }}>
                      Caps ON
                    </div>
                  )}
                </div>

                <div style={{
                  background: 'linear-gradient(135deg, #0f172a, #020617)',
                  borderRadius: '24px', padding: '32px',
                  border: focusSection === 'keyboard' ? '2px solid #22c55e' : '1px solid #1e293b',
                  display: 'flex', flexDirection: 'column', gap: '12px',
                  boxShadow: focusSection === 'keyboard' ? '0 0 30px rgba(34,197,94,0.15)' : 'none',
                  transition: 'all 0.3s ease'
                }}>
                  {KEYBOARD_LAYOUT.map((rowArr, rId) => (
                    <div key={rId} style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                      {rowArr.map((kChar, cId) => {
                        const isFoc = focusSection === 'keyboard' && kbRow === rId && kbCol === cId;
                        const isSpecial = rId === 4;
                        const flexVal = isSpecial ? (cId === 1 ? 4 : 2) : 1;

                        const isCapsActive = kChar === 'Caps' && isCaps;
                        const displayChar = (kChar.length === 1 && /[a-z]/i.test(kChar))
                          ? (isCaps ? kChar.toUpperCase() : kChar.toLowerCase())
                          : kChar;

                        return (
                          <div key={cId} style={{
                            flex: flexVal,
                            height: '56px',
                            background: isCapsActive ? '#22C55E' : (isFoc ? '#22C55E' : 'rgba(255,255,255,0.05)'),
                            color: (isCapsActive || isFoc) ? '#000' : '#fff',
                            borderRadius: '14px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 'bold', fontSize: isSpecial ? '16px' : '20px',
                            border: isFoc ? '2px solid #fff' : (isCapsActive ? '2px solid #fff' : '1px solid rgba(255,255,255,0.1)'),
                            transform: isFoc ? 'scale(1.08)' : 'none',
                            boxShadow: isFoc ? '0 0 15px rgba(34,197,94,0.4)' : (isCapsActive ? '0 0 10px rgba(34,197,94,0.3)' : 'none'),
                            transition: 'all 0.1s ease',
                            cursor: 'pointer'
                          }}>
                            {displayChar}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: '24px', color: '#64748B', fontSize: '14px', textAlign: 'center', lineHeight: '1.6' }}>
                  Use <strong style={{ color: '#94A3B8' }}>Arrow Keys</strong> to target a letter and press <strong style={{ color: '#94A3B8' }}>Enter</strong> to type.<br />
                  Press <strong style={{ color: '#94A3B8' }}>ArrowLeft</strong> exiting the keyboard to return to the Login Form.
                </div>
              </div>

            ) : (

              // PLAN CARDS UI
              <div style={{ display: 'flex', flexDirection: 'column', animation: 'fadeIn 0.3s ease forwards' }}>
                <h2 style={{
                  color: '#64748B', fontSize: '14px', fontWeight: 'bold',
                  letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '16px', marginTop: '4px'
                }}>
                  CHOOSE YOUR PLAN
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {PLANS.map((plan, i) => {
                    const isFocused = focusSection === 'plans' && planIndex === i;
                    const Icon = plan.icon;
                    return (
                      <div key={plan.id} style={{
                        background: isFocused ? 'linear-gradient(90deg, #1e293b, #0f172a)' : '#0f172a',
                        border: isFocused ? '2px solid #22C55E' : '1px solid #1e293b',
                        borderRadius: '16px', padding: '24px 28px',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        transform: isFocused ? 'scale(1.02)' : 'none',
                        boxShadow: isFocused ? '0 0 30px rgba(34,197,94,0.15)' : 'none',
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                          <Icon size={36} color={plan.color} fill={plan.id !== 'free' ? plan.color : 'none'} />
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff' }}>
                              {plan.title}
                            </span>
                            <span style={{ fontSize: '14px', color: '#64748B' }}>
                              {plan.sub}
                            </span>
                          </div>
                        </div>

                        <div style={{
                          fontSize: '22px', fontWeight: 'bold', color: '#fff',
                          textAlign: 'right', whiteSpace: 'pre-line', lineHeight: '1.2'
                        }}>
                          <span style={{ fontSize: plan.id === 'free' ? '22px' : '26px' }}>
                            {plan.right.split('\n')[0]}
                          </span>
                          {plan.right.split('\n')[1] && (
                            <span style={{ display: 'block', fontSize: '13px', color: '#64748B', fontWeight: 'normal' }}>
                              {plan.right.split('\n')[1]}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
