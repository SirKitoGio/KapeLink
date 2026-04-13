import React, { useState, useEffect } from 'react';
import { ShieldCheck, Lock, CheckCircle, ArrowRight, History, Play, Pause, Coffee, Zap, TrendingUp, ExternalLink, Share2, Apple, PlaySquare } from 'lucide-react';
import { connectWallet, lockHandshake, claimStream, togglePause, sendTip, getReputation } from './stellar';
import './App.css';

// SVG Assets for Landing Page
const EthIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="12" fill="#627EEA"/>
    <path d="M12.375 4L8.625 10.125L12.375 12.3333L16.125 10.125L12.375 4Z" fill="white" fillOpacity="0.6"/>
    <path d="M12.375 4L8.625 10.125L12.375 12.3333L16.125 10.125L12.375 4Z" fill="white"/>
    <path d="M8.625 10.875L12.375 17.5L16.125 10.875L12.375 13.0833L8.625 10.875Z" fill="white" fillOpacity="0.6"/>
  </svg>
);

const UsdcIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="12" fill="#2775CA"/>
    <path d="M14.5 13.5C14.5 14.8807 13.3807 16 12 16C10.6193 16 9.5 14.8807 9.5 13.5C9.5 12.597 10.052 11.8225 10.8333 11.3333V15.5C11.5 16 12.5 16 13.1667 15.5V11.3333C13.948 11.8225 14.5 12.597 14.5 13.5Z" fill="white"/>
    <path d="M12 8C10.6193 8 9.5 9.11929 9.5 10.5C9.5 11.403 10.052 12.1775 10.8333 12.6667V8.5C11.5 8 12.5 8 13.1667 8.5V12.6667C13.948 12.1775 14.5 11.403 14.5 10.5C14.5 9.11929 13.3807 8 12 8Z" fill="white"/>
    <path d="M12 6.5V17.5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

function App() {
  const [wallet, setWallet] = useState(null);
  const [reputation, setReputation] = useState(0);
  const [handshakes, setHandshakes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [provider, setProvider] = useState('');
  const [amount, setAmount] = useState('');
  const [duration, setDuration] = useState('0'); 
  const [showDashboard, setShowDashboard] = useState(false);
  const [streamValue, setStreamValue] = useState(245.50);

  useEffect(() => {
    if (wallet) fetchReputation(wallet);
  }, [wallet]);

  useEffect(() => {
    const interval = setInterval(() => {
      setStreamValue(v => +(v + 0.01).toFixed(2));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchReputation = async (addr) => {
    try {
      const rep = await getReputation(addr);
      setReputation(rep);
    } catch (err) {}
  };

  const handleConnect = async () => {
    try {
      const pubKey = await connectWallet();
      setWallet(pubKey);
      setShowDashboard(true);
    } catch (err) {
      alert("Please install Freighter wallet");
    }
  };

  const toggleView = (e) => {
    e.preventDefault();
    setShowDashboard(!showDashboard);
  };

  const handleCreateHandshake = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const newHandshake = {
        uid: Date.now(),
        provider,
        amount: parseFloat(amount),
        status: 'ACTIVE',
        duration: parseInt(duration),
        progress: 0,
        timestamp: new Date().toLocaleDateString()
      };
      setHandshakes([newHandshake, ...handshakes]);
      setProvider(''); setAmount(''); setDuration('0');
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePause = (uid) => {
    setHandshakes(handshakes.map(hs => 
      hs.uid === uid ? { ...hs, status: hs.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE' } : hs
    ));
  };

  if (!showDashboard) {
    return (
      <div className="landing-container">
        <nav className="tuyo-nav">
          <div className="tuyo-logo">KapeLink</div>
          <div className="tuyo-links">
            <a href="#" className="active">Home</a>
            <a href="#">Card</a>
            <a href="#">AI</a>
            <a href="#">Careers <span className="nav-badge">4</span></a>
          </div>
          <button className="tuyo-btn" onClick={toggleView}>
            <span className="tuyo-btn-icon">ka<br/>pe</span> Get KapeLink
          </button>
        </nav>

        <div className="news-banner">
          <span className="news-badge">News</span>
          Introducing KapeLink AI &mdash; giving AI access to your money
          <ArrowRight size={14} style={{marginLeft: '8px'}} />
        </div>

        <div className="hero-grid">
          <div className="hero-row">
            <div className="widget widget-escrow">
              <div className="escrow-header">
                <Lock size={16} className="text-accent" />
                <span className="escrow-badge">Escrow Lock</span>
              </div>
              <div className="escrow-amount">500.00 <span className="currency">USDC</span></div>
              <div className="escrow-subtext">Secured for Project Alpha</div>
            </div>
            <div className="hero-text text-access">ACCESS</div>
          </div>
          <div className="hero-row row-multiply">
            <div className="hero-text text-multiply">MULTIPLY</div>
            <div className="widget widget-stream">
              <div className="stream-glow"></div>
              <div className="stream-content">
                <div className="stream-amount">
                  ${Math.floor(streamValue)}<span className="stream-cents">.{(streamValue % 1).toFixed(2).substring(2)}</span>
                </div>
                <div className="stream-subtitle">
                  <div className="pulse-dot"></div>
                  100% Value Retained (0% Platform Fee)
                </div>
              </div>
            </div>
          </div>
          <div className="hero-row row-swap">
            <div className="widget widget-tip">
              <div className="tip-pill">
                <span className="emoji">☕</span> Buy Paolo a Kape
              </div>
              <div className="tip-arrow"><ArrowRight size={14}/></div>
              <div className="tip-pill pill-amount">
                <span>3 USDC</span>
              </div>
            </div>
            <div className="hero-text text-swap">SWAP</div>
          </div>
          <div className="hero-row row-system">
            <div className="hero-text text-system">SYSTEM</div>
            <div className="widget widget-bill">
              <img src="/src/assets/freelancer.png" alt="Filipino Freelancer" />
            </div>
          </div>
        </div>

        <div className="landing-footer">
          <h1 className="footer-title">Banking from the Future</h1>
          <div className="store-buttons">
            <button className="store-btn">
              <Apple fill="currentColor" size={18}/> App Store
            </button>
            <button className="store-btn">
              <PlaySquare fill="currentColor" size={18}/> Android Waitlist
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard View (Original KapeLink code integrated)
  return (
    <div className="app-container">
      <nav className="navbar" style={{marginTop: '1rem'}}>
        <div className="logo" style={{cursor: 'pointer'}} onClick={toggleView}>
          KapeLink<span>.</span>
        </div>
        <div className="nav-links">
          {wallet ? (
            <div className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0.6rem 1.2rem' }}>
              <div className="indicator"></div>
              {wallet.slice(0, 4)}...{wallet.slice(-4)}
            </div>
          ) : (
            <button className="btn-tuyo" onClick={handleConnect}>
              Connect Wallet
            </button>
          )}
        </div>
      </nav>

      <div className="bento-grid">
        <div className="bento-card card-hero">
          <div className="badge-new">
            <Zap size={14} fill="currentColor" /> Live on Soroban Testnet
          </div>
          <h1>The Paid<br/><span className="text-accent">Handshake</span></h1>
          <p>Secure settlements with on-chain trust. Micro-payments at the speed of light.</p>
        </div>

        <div className="bento-card card-stats">
          <div>
            <span className="label">Trust Reputation</span>
            <div className="text-huge text-accent">{reputation}</div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              Immutable track record of successful handshakes.
            </p>
          </div>
          <TrendingUp className="text-accent" size={48} />
        </div>

        <div className="bento-card card-create">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
            <h3 style={{display: 'flex', alignItems: 'center', gap: '10px'}}><Lock size={20} className="text-accent" /> Lock Vault</h3>
            <span style={{fontSize: '0.7rem', color: 'var(--text-secondary)'}}>USDC</span>
          </div>
          <form onSubmit={handleCreateHandshake}>
            <div className="form-group">
              <label>Provider (Freelancer)</label>
              <input 
                type="text" 
                className="tuyo-input" 
                placeholder="G..." 
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                required
              />
            </div>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
              <div className="form-group">
                <label>Total Amount</label>
                <input 
                  type="number" 
                  className="tuyo-input" 
                  placeholder="500" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Stream (Sec)</label>
                <input 
                  type="number" 
                  className="tuyo-input" 
                  placeholder="0" 
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                />
              </div>
            </div>
            <button className="btn-tuyo w-full" disabled={loading || !wallet} style={{marginTop: '1rem', width: '100%'}}>
              {loading ? "Locking..." : "Initialize Handshake"}
            </button>
            {!wallet && <p style={{fontSize: '0.7rem', color: '#f44', marginTop: '1rem', textAlign: 'center'}}>Connect wallet to unlock</p>}
          </form>
        </div>

        <div className="bento-card card-list">
          <div className="section-header">
            <h3 style={{display: 'flex', alignItems: 'center', gap: '8px'}}><History size={20} /> Active Handshakes</h3>
            <span className="badge-new" style={{fontSize: '0.6rem', marginBottom: 0}}>{handshakes.length} ACTIVE</span>
          </div>
          <div className="handshake-list">
            {handshakes.length === 0 ? (
              <div className="empty-state" style={{padding: '4rem 0', textAlign: 'center'}}>
                <ShieldCheck size={64} strokeWidth={1} opacity={0.1} />
                <p style={{marginTop: '1rem'}}>Your workspace is clear.</p>
                <span style={{fontSize: '0.8rem', opacity: 0.5}}>Initiate a handshake to see it stream here.</span>
              </div>
            ) : (
              handshakes.map(hs => (
                <div key={hs.uid} className="hs-item">
                  <div style={{ flex: 1 }}>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem'}}>
                       <span className="val" style={{fontSize: '0.9rem'}}>{hs.provider.slice(0, 10)}...{hs.provider.slice(-6)}</span>
                       <span className="val" style={{color: 'var(--accent)'}}>{hs.amount} USDC</span>
                    </div>
                    <div className="progress-container">
                      <div className="progress-bar" style={{ width: hs.duration > 0 ? `${hs.progress}%` : '100%' }}></div>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginTop: '0.4rem', fontSize: '0.65rem', color: 'var(--text-secondary)'}}>
                      <span>{hs.duration > 0 ? `${hs.progress}% Streamed` : 'Escrow Locked'}</span>
                      <span>{hs.timestamp}</span>
                    </div>
                  </div>
                  <div style={{ marginLeft: '2rem', display: 'flex', gap: '0.5rem' }}>
                    {hs.duration > 0 && (
                      <button className="btn-secondary" style={{padding: '0.5rem'}} onClick={() => handleTogglePause(hs.uid)}>
                        {hs.status === 'ACTIVE' ? <Pause size={14} /> : <Play size={14} />}
                      </button>
                    )}
                    <button className="btn-tuyo" style={{padding: '0.5rem 1rem', fontSize: '0.7rem'}}>
                      {hs.progress === 100 || hs.duration === 0 ? "Complete" : "Claim"}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
