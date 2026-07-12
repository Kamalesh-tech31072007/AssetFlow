import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Laptop,
  CheckCircle,
  ArrowRight,
  ShieldAlert,
  BarChart,
  Calendar,
  Users,
  GitPullRequest
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="aurora-bg" style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden', color: 'var(--text-primary)', display: 'flex', flexDirection: 'column' }}>
      {/* Animated Aurora and Grid Pattern */}
      <div className="aurora-effect" />
      <div className="grid-pattern" />

      {/* Floating Shapes */}
      <div className="floating-shape" style={{ width: '250px', height: '250px', top: '5%', left: '10%', background: 'var(--primary-light)' }} />
      <div className="floating-shape" style={{ width: '300px', height: '300px', bottom: '10%', right: '5%', background: 'var(--info-light)', animationDelay: '-5s' }} />

      {/* HEADER NAVIGATION */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          backgroundColor: 'rgba(5, 8, 22, 0.6)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #a78bfa, #7c3aed)',
                display: 'grid',
                placeContent: 'center',
                fontWeight: 800,
                color: 'white',
              }}
            >
              A
            </div>
            <span style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.02em' }}>AssetFlow</span>
          </div>

          {/* Nav List */}
          <nav style={{ display: 'flex', gap: '20px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <a href="#hero" style={{ color: 'inherit', textDecoration: 'none', transition: 'var(--transition)' }} className="btn-ghost">Home</a>
            <a href="#features" style={{ color: 'inherit', textDecoration: 'none', transition: 'var(--transition)' }} className="btn-ghost">Features</a>
            <a href="#workflow" style={{ color: 'inherit', textDecoration: 'none', transition: 'var(--transition)' }} className="btn-ghost">Workflow</a>
          </nav>

          {/* Auth triggers */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <Link to="/login" className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '6px 14px' }}>Login</Link>
            <Link to="/register" className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '6px 14px' }}>Register</Link>
          </div>
        </div>
      </header>

      {/* Main Content Wrap */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: '1200px', margin: '0 auto', width: '100%', zIndex: 10 }}>
        
        {/* HERO SECTION */}
        <section id="hero" style={{ padding: '24px 24px 12px', display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '32px', alignItems: 'center' }}>
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
          >
            <span style={{ background: 'var(--primary-light)', color: '#c084fc', border: '1px solid rgba(124,58,237,0.2)', padding: '4px 12px', borderRadius: '20px', width: 'fit-content', fontSize: '0.75rem', fontWeight: 600 }}>
              INTELLIGENT ERP INFRASTRUCTURE
            </span>
            <h1 style={{ fontSize: '2.6rem', lineHeight: '1.15', fontWeight: 800, background: 'linear-gradient(to right, #ffffff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
              Enterprise Asset & Resource Flow, Reimagined.
            </h1>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', margin: 0 }}>
              Streamline inventory lifecycle logging, maintenance triggers, and department allocations. Fully modular architecture built for secure, enterprise-scale resource auditing.
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <Link to="/register" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', fontSize: '0.85rem' }}>
                <span>Get Started</span>
                <ArrowRight size={14} />
              </Link>
              <a href="#features" className="btn btn-secondary" style={{ padding: '10px 18px', fontSize: '0.85rem' }}>Explore Modules</a>
            </div>
          </motion.div>

          {/* Hero Vector Illustration */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            style={{ display: 'grid', placeContent: 'center', position: 'relative' }}
          >
            <div style={{ width: '320px', height: '280px', position: 'relative' }}>
              <svg viewBox="0 0 500 450" style={{ width: '100%', height: '100%' }}>
                {/* Central Database Node */}
                <rect x="180" y="160" width="140" height="120" rx="16" fill="rgba(15, 23, 42, 0.6)" stroke="var(--primary)" strokeWidth="2" style={{ backdropFilter: 'blur(10px)', filter: 'drop-shadow(0 0 25px rgba(124,58,237,0.35))' }} />
                <rect x="200" y="185" width="100" height="12" rx="4" fill="rgba(124,58,237,0.15)" stroke="var(--primary)" strokeWidth="1" />
                <rect x="200" y="210" width="100" height="12" rx="4" fill="rgba(124,58,237,0.15)" stroke="var(--primary)" strokeWidth="1" />
                <rect x="200" y="235" width="100" height="12" rx="4" fill="rgba(124,58,237,0.15)" stroke="var(--primary)" strokeWidth="1" />
                
                {/* Connections */}
                <path d="M 120 100 L 180 200 M 380 100 L 320 200 M 120 350 L 180 240 M 380 350 L 320 240" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="2" strokeDasharray="5,5" />
                
                {/* Floating Nodes */}
                <circle cx="120" cy="100" r="40" fill="rgba(15, 23, 42, 0.6)" stroke="var(--info)" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 15px rgba(59,130,246,0.3))' }} />
                <Laptop x="100" y="80" size={24} style={{ color: 'var(--info)' }} transform="translate(108, 88)" />

                <circle cx="380" cy="100" r="40" fill="rgba(15, 23, 42, 0.6)" stroke="var(--success)" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 15px rgba(34,197,94,0.3))' }} />
                <CheckCircle x="360" y="80" size={24} style={{ color: 'var(--success)' }} transform="translate(368, 88)" />

                <circle cx="120" cy="350" r="40" fill="rgba(15, 23, 42, 0.6)" stroke="var(--warning)" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 15px rgba(245,158,11,0.3))' }} />
                <GitPullRequest x="100" y="330" size={24} style={{ color: 'var(--warning)' }} transform="translate(108, 338)" />

                <circle cx="380" cy="350" r="40" fill="rgba(15, 23, 42, 0.6)" stroke="var(--primary)" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 15px rgba(124,58,237,0.3))' }} />
                <ShieldAlert x="360" y="330" size={24} style={{ color: 'var(--primary)' }} transform="translate(368, 338)" />
              </svg>
            </div>
          </motion.div>
        </section>

        {/* FEATURES MODULES GRID */}
        <section id="features" style={{ padding: '16px 24px 20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
            {/* Card 1 */}
            <div className="glass-interactive" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'var(--primary-light)', display: 'grid', placeContent: 'center', color: 'var(--primary)' }}>
                <Laptop size={18} />
              </div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, margin: 0 }}>Asset Inventory Directory</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
                Track hardware specifications, barcodes, dynamic QR codes, procurement values, and real-time physical locations.
              </p>
            </div>

            {/* Card 2 */}
            <div className="glass-interactive" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'var(--info-light)', display: 'grid', placeContent: 'center', color: 'var(--info)' }}>
                <Users size={18} />
              </div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, margin: 0 }}>Allocations & Transfers</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
                Manage custodian handovers, assign resources to employees, and approve internal transfer requests.
              </p>
            </div>

            {/* Card 3 */}
            <div className="glass-interactive" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'var(--success-light)', display: 'grid', placeContent: 'center', color: 'var(--success)' }}>
                <Calendar size={18} />
              </div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, margin: 0 }}>Resource Booking</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
                Interactive booking grid for shared workspaces, training facilities, and specialized lab hardware.
              </p>
            </div>
          </div>
        </section>

        {/* WORKFLOW SECTION */}
        <section id="workflow" style={{ padding: '16px 24px 32px' }}>
          <div className="glass" style={{ padding: '24px 32px', display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '32px', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '12px', marginTop: 0 }}>Integrated Maintenance & Auditing</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '16px', margin: 0 }}>
                Transition maintenance requests from reported issues to engineering resolution with our Kanban flow boards. Schedule compliance checks and record discrepancy reports.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <CheckCircle size={16} style={{ color: 'var(--success)', marginTop: '2px' }} />
                  <div>
                    <h5 style={{ fontSize: '0.85rem', fontWeight: 600, margin: 0 }}>Kanban Maintenance Board</h5>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px', margin: 0 }}>Track Pending, Assigned, and Resolved maintenance issues.</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <CheckCircle size={16} style={{ color: 'var(--success)', marginTop: '2px' }} />
                  <div>
                    <h5 style={{ fontSize: '0.85rem', fontWeight: 600, margin: 0 }}>Automated Audit Checklists</h5>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px', margin: 0 }}>Perform visual checks, and record item discrepancies instantly.</p>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ padding: '16px', background: 'rgba(5, 8, 22, 0.4)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '10px', marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BarChart size={14} style={{ color: 'var(--primary)' }} />
                Live Activity Flow
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ padding: '8px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', fontSize: '0.75rem', borderLeft: '3px solid var(--primary)' }}>
                  <strong>Server Rack B-12</strong> set to Under Maintenance.
                </div>
                <div style={{ padding: '8px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', fontSize: '0.75rem', borderLeft: '3px solid var(--success)' }}>
                  <strong>MacBook Pro</strong> allocation to Jane Doe confirmed.
                </div>
                <div style={{ padding: '8px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', fontSize: '0.75rem', borderLeft: '3px solid var(--info)' }}>
                  <strong>Conf Room Alpha</strong> booked for tomorrow 14:00.
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* FOOTER */}
      <footer style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', backgroundColor: 'var(--sidebar-bg)', padding: '20px 24px', zIndex: 10, marginTop: 'auto' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '22px', height: '22px', borderRadius: '6px', background: 'var(--primary)', display: 'grid', placeContent: 'center', fontWeight: 800, fontSize: '0.75rem', color: 'white' }}>A</div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>AssetFlow</span>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            &copy; 2026 AssetFlow Enterprise Asset Systems. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
