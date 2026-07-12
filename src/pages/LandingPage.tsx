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
    <div className="aurora-bg" style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden', color: 'var(--text-primary)' }}>
      {/* Animated Aurora and Grid Pattern */}
      <div className="aurora-effect" />
      <div className="grid-pattern" />

      {/* Floating Shapes */}
      <div className="floating-shape" style={{ width: '300px', height: '300px', top: '10%', left: '10%', background: 'var(--primary-light)' }} />
      <div className="floating-shape" style={{ width: '400px', height: '400px', bottom: '15%', right: '5%', background: 'var(--info-light)', animationDelay: '-5s' }} />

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
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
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
            <span style={{ fontSize: '1.2rem', fontWeight: 800, letterSpacing: '-0.02em' }}>AssetFlow</span>
          </div>

          {/* Nav List */}
          <nav style={{ display: 'flex', gap: '24px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            <a href="#hero" style={{ color: 'inherit', textDecoration: 'none', transition: 'var(--transition)' }} className="btn-ghost">Home</a>
            <a href="#features" style={{ color: 'inherit', textDecoration: 'none', transition: 'var(--transition)' }} className="btn-ghost">Features</a>
            <a href="#workflow" style={{ color: 'inherit', textDecoration: 'none', transition: 'var(--transition)' }} className="btn-ghost">Workflow</a>
            <a href="#stats" style={{ color: 'inherit', textDecoration: 'none', transition: 'var(--transition)' }} className="btn-ghost">Statistics</a>
          </nav>

          {/* Auth triggers */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link to="/login" className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>Login</Link>
            <Link to="/register" className="btn btn-primary" style={{ fontSize: '0.85rem' }}>Register</Link>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section id="hero" style={{ position: 'relative', zIndex: 10, maxWidth: '1200px', margin: '0 auto', padding: '80px 24px 60px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px', alignItems: 'center' }}>
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}
        >
          <span style={{ background: 'var(--primary-light)', color: '#c084fc', border: '1px solid rgba(124,58,237,0.2)', padding: '6px 16px', borderRadius: '20px', width: 'fit-content', fontSize: '0.8rem', fontWeight: 600 }}>
            INTELLIGENT ERP INFRASTRUCTURE
          </span>
          <h1 style={{ fontSize: '3.5rem', lineHeight: '1.1', fontWeight: 800, background: 'linear-gradient(to right, #ffffff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Enterprise Asset & Resource Flow, Reimagined.
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
            Streamline inventory lifecycle logging, maintenance triggers, and department allocations. Fully modular architecture built for secure, enterprise-scale resource auditing.
          </p>
          <div style={{ display: 'flex', gap: '16px' }}>
            <Link to="/register" className="btn btn-primary btn-lg" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Get Started</span>
              <ArrowRight size={16} />
            </Link>
            <a href="#features" className="btn btn-secondary btn-lg">Explore Modules</a>
          </div>
        </motion.div>

        {/* Hero Vector Illustration (SVG styled dynamically) */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          style={{ display: 'grid', placeContent: 'center', position: 'relative' }}
        >
          <div style={{ width: '450px', height: '400px', position: 'relative' }}>
            {/* SVG Visual elements representing server, networks, and charts */}
            <svg viewBox="0 0 500 450" style={{ width: '100%', height: '100%' }}>
              {/* Central Database Node */}
              <rect x="180" y="160" width="140" height="120" rx="16" fill="rgba(15, 23, 42, 0.6)" stroke="var(--primary)" strokeWidth="2" style={{ backdropFilter: 'blur(10px)', filter: 'drop-shadow(0 0 25px rgba(124,58,237,0.35))' }} />
              <rect x="200" y="185" width="100" height="12" rx="4" fill="rgba(124,58,237,0.15)" stroke="var(--primary)" strokeWidth="1" />
              <rect x="200" y="210" width="100" height="12" rx="4" fill="rgba(124,58,237,0.15)" stroke="var(--primary)" strokeWidth="1" />
              <rect x="200" y="235" width="100" height="12" rx="4" fill="rgba(124,58,237,0.15)" stroke="var(--primary)" strokeWidth="1" />
              
              {/* Floating nodes with connections */}
              <path d="M 120 100 L 180 200 M 380 100 L 320 200 M 120 350 L 180 240 M 380 350 L 320 240" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="2" strokeDasharray="5,5" />
              
              {/* Floating Node 1: Assets */}
              <circle cx="120" cy="100" r="40" fill="rgba(15, 23, 42, 0.6)" stroke="var(--info)" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 15px rgba(59,130,246,0.3))' }} />
              <Laptop x="100" y="80" size={24} style={{ color: 'var(--info)' }} transform="translate(108, 88)" />

              {/* Floating Node 2: Auditing */}
              <circle cx="380" cy="100" r="40" fill="rgba(15, 23, 42, 0.6)" stroke="var(--success)" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 15px rgba(34,197,94,0.3))' }} />
              <CheckCircle x="360" y="80" size={24} style={{ color: 'var(--success)' }} transform="translate(368, 88)" />

              {/* Floating Node 3: Flow / Allocation */}
              <circle cx="120" cy="350" r="40" fill="rgba(15, 23, 42, 0.6)" stroke="var(--warning)" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 15px rgba(245,158,11,0.3))' }} />
              <GitPullRequest x="100" y="330" size={24} style={{ color: 'var(--warning)' }} transform="translate(108, 338)" />

              {/* Floating Node 4: Maintenance */}
              <circle cx="380" cy="350" r="40" fill="rgba(15, 23, 42, 0.6)" stroke="var(--primary)" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 15px rgba(124,58,237,0.3))' }} />
              <ShieldAlert x="360" y="330" size={24} style={{ color: 'var(--primary)' }} transform="translate(368, 338)" />
            </svg>
          </div>
        </motion.div>
      </section>

      {/* STATISTICS SECTION */}
      <section id="stats" style={{ position: 'relative', zIndex: 10, maxWidth: '1200px', margin: '0 auto', padding: '60px 24px' }}>
        <div className="glass" style={{ padding: '40px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '32px', textAlign: 'center' }}>
          <div>
            <h3 style={{ fontSize: '2.8rem', fontWeight: 800, color: 'var(--primary)' }}>$24M+</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Inventory Managed</p>
          </div>
          <div>
            <h3 style={{ fontSize: '2.8rem', fontWeight: 800, color: 'var(--info)' }}>99.9%</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Audit Compliance</p>
          </div>
          <div>
            <h3 style={{ fontSize: '2.8rem', fontWeight: 800, color: 'var(--success)' }}>12,000+</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Active Resource Bookings</p>
          </div>
          <div>
            <h3 style={{ fontSize: '2.8rem', fontWeight: 800, color: 'var(--warning)' }}>-35%</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Maintenance Downtime</p>
          </div>
        </div>
      </section>

      {/* FEATURES MODULES GRID */}
      <section id="features" style={{ position: 'relative', zIndex: 10, maxWidth: '1200px', margin: '0 auto', padding: '80px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Comprehensive Modules For Scale</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '12px', maxWidth: '600px', margin: '12px auto 0' }}>
            Built to handle every stage of resource allocation, maintenance scheduling, and corporate audits.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
          {/* Card 1 */}
          <div className="glass-interactive" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'var(--primary-light)', display: 'grid', placeContent: 'center', color: 'var(--primary)' }}>
              <Laptop size={20} />
            </div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Asset Inventory Directory</h4>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Track hardware specifications, barcodes, dynamic QR codes, procurement values, and real-time physical locations.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-interactive" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'var(--info-light)', display: 'grid', placeContent: 'center', color: 'var(--info)' }}>
              <Users size={20} />
            </div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Allocations & Transfers</h4>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Manage custodian handovers, assign resources to employees, and approve internal transfer requests.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-interactive" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'var(--success-light)', display: 'grid', placeContent: 'center', color: 'var(--success)' }}>
              <Calendar size={20} />
            </div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Resource Booking</h4>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Interactive booking grid for shared workspaces, training facilities, and specialized lab hardware.
            </p>
          </div>
        </div>
      </section>

      {/* WORKFLOW SECTION */}
      <section id="workflow" style={{ position: 'relative', zIndex: 10, maxWidth: '1200px', margin: '0 auto', padding: '60px 24px 100px' }}>
        <div className="glass" style={{ padding: '48px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '20px' }}>Integrated Maintenance & Auditing</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Transition maintenance requests from reported issues to engineering resolution with our Kanban flow boards. Schedule compliance checks and record discrepancy reports.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <CheckCircle size={18} style={{ color: 'var(--success)', marginTop: '2px' }} />
                <div>
                  <h5 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Kanban Maintenance Board</h5>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Track Pending, Assigned, and Resolved maintenance issues.</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <CheckCircle size={18} style={{ color: 'var(--success)', marginTop: '2px' }} />
                <div>
                  <h5 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Automated Audit Checklists</h5>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Perform visual checks, and record item discrepancies instantly.</p>
                </div>
              </div>
            </div>
          </div>

          <div style={{ padding: '20px', background: 'rgba(5, 8, 22, 0.4)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BarChart size={16} style={{ color: 'var(--primary)' }} />
              Live Activity Flow
            </h4>
            {/* Simple workflow list representing system notifications */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', fontSize: '0.8rem', borderLeft: '3px solid var(--primary)' }}>
                <strong>Server Rack B-12</strong> set to Under Maintenance.
              </div>
              <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', fontSize: '0.8rem', borderLeft: '3px solid var(--success)' }}>
                <strong>MacBook Pro</strong> allocation to Jane Doe confirmed.
              </div>
              <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', fontSize: '0.8rem', borderLeft: '3px solid var(--info)' }}>
                <strong>Conf Room Alpha</strong> booked for tomorrow 14:00.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', backgroundColor: 'var(--sidebar-bg)', padding: '40px 24px', zIndex: 10, position: 'relative' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '24px', height: '24px', borderRadius: '6px', background: 'var(--primary)', display: 'grid', placeContent: 'center', fontWeight: 800, fontSize: '0.8rem', color: 'white' }}>A</div>
            <span style={{ fontSize: '0.95rem', fontWeight: 700 }}>AssetFlow</span>
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            &copy; 2026 AssetFlow Enterprise Asset Systems. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
};
export default LandingPage;
