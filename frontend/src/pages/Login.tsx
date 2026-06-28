import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';

const Login: React.FC = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect target after success
  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all credentials.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const loggedUser = await login(email, password);
      // Route user to target page or default role dashboard
      navigate(from, { replace: true });
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Login failed. Please verify your credentials.';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="glow-sphere sphere-1"></div>
      <div className="glow-sphere sphere-2"></div>
      
      <div className="login-card glass-panel fade-in">
        <div className="login-header">
          <div className="logo-ring">
            <GraduationCap size={44} className="logo-icon" />
          </div>
          <h1>GRADEX</h1>
          <p>University Grading Management Portal</p>
        </div>

        {error && (
          <div className="alert-box alert-danger">
            <AlertCircle size={20} className="alert-icon" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="input-label" htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <Mail size={18} className="input-icon" />
              <input
                id="email"
                type="email"
                className="input-field with-icon"
                placeholder="name@gradex.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="input-label" htmlFor="password">Password</label>
            <div className="input-wrapper">
              <Lock size={18} className="input-icon" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="input-field with-icon"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
              <button
                type="button"
                className="btn-toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-submit" disabled={loading}>
            {loading ? (
              <span className="spinner-small"></span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>
        
        <div className="login-footer">
          <p>Single sign-on handles Admin, Faculty, and Student accounts.</p>
        </div>
      </div>

      <style>{`
        .login-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          width: 100vw;
          position: relative;
          background: var(--bg-obsidian);
          overflow: hidden;
        }
        
        /* Floating glowing spheres */
        .glow-sphere {
          position: absolute;
          border-radius: 50%;
          filter: blur(150px);
          z-index: 1;
          animation: pulseGlow 10s ease-in-out infinite;
        }
        .sphere-1 {
          width: 400px;
          height: 400px;
          background: var(--primary);
          top: -100px;
          left: -100px;
          opacity: 0.3;
        }
        .sphere-2 {
          width: 350px;
          height: 350px;
          background: var(--secondary);
          bottom: -50px;
          right: -50px;
          opacity: 0.25;
        }
        
        .login-card {
          width: 420px;
          padding: 40px;
          z-index: 10;
          background: rgba(13, 18, 30, 0.7) !important;
          border-color: rgba(255, 255, 255, 0.05) !important;
        }
        
        .login-header {
          text-align: center;
          margin-bottom: 32px;
        }
        .logo-ring {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(168, 85, 247, 0.1));
          border: 1px solid var(--glass-border);
          margin-bottom: 16px;
        }
        .logo-icon {
          color: var(--primary);
          filter: drop-shadow(0 0 12px var(--primary));
        }
        .login-header h1 {
          font-size: 2rem;
          font-weight: 900;
          letter-spacing: 0.1em;
          background: linear-gradient(135deg, white, var(--primary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 8px;
        }
        .login-header p {
          font-size: 0.9rem;
          color: var(--text-muted);
        }
        
        .login-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .form-group {
          display: flex;
          flex-direction: column;
        }
        
        /* Input wrappers for icons */
        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }
        .input-icon {
          position: absolute;
          left: 14px;
          color: var(--text-dim);
          pointer-events: none;
        }
        .input-field.with-icon {
          padding-left: 42px;
        }
        .btn-toggle-password {
          position: absolute;
          right: 14px;
          background: transparent;
          border: none;
          color: var(--text-dim);
          cursor: pointer;
          display: flex;
          align-items: center;
        }
        .btn-toggle-password:hover {
          color: var(--text-muted);
        }
        
        .btn-submit {
          margin-top: 10px;
          width: 100%;
          height: 48px;
        }
        
        .spinner-small {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top-color: white;
          animation: spin 0.8s linear infinite;
        }
        
        .login-footer {
          margin-top: 24px;
          text-align: center;
        }
        .login-footer p {
          font-size: 0.8rem;
          color: var(--text-dim);
        }
        .alert-icon {
          flex-shrink: 0;
          color: var(--danger);
        }
      `}</style>
    </div>
  );
};

export default Login;
