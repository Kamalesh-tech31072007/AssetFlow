import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { UploadComponent } from '../../components/common/UploadComponent';
import { ArrowLeft, Laptop, Calendar, DollarSign, MapPin, Tag } from 'lucide-react';

export const RegisterAsset: React.FC = () => {
  const { registerAsset } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Laptops');
  const [sku, setSku] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [cost, setCost] = useState('');
  const [location, setLocation] = useState('');
  const [uploadedDoc, setUploadedDoc] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !sku || !purchaseDate || !cost || !location) {
      alert('Please fill out all required parameters.');
      return;
    }

    registerAsset({
      name,
      category,
      sku,
      purchaseDate,
      cost: Number(cost),
      location,
    });

    alert('Asset successfully logged into company registers.');
    navigate('/dashboard/assets');
  };

  const handleGenSku = () => {
    const prefix = category.substring(0, 3).toUpperCase();
    const random = Math.floor(1000 + Math.random() * 9000);
    setSku(`${prefix}-${random}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px', margin: '0 auto' }}>
      {/* Header breadcrumb back */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard/assets')} style={{ padding: '8px' }}>
          <ArrowLeft size={16} />
        </Button>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Register New Asset</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Log new equipment or physical hardware into the inventory directory.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <Card title="Asset Properties Form" subtitle="Provide specifications and procurement records for the resource item.">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="asset-name">Asset Reference Name</label>
              <div style={{ position: 'relative' }}>
                <Laptop size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                <input
                  id="asset-name"
                  type="text"
                  required
                  placeholder="e.g. MacBook Pro M3 16-inch Space Black"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: '40px', width: '100%' }}
                />
              </div>
            </div>

            {/* Grid for parameters */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              {/* Category */}
              <div className="form-group">
                <label className="form-label" htmlFor="asset-category">Asset Class Category</label>
                <div style={{ position: 'relative' }}>
                  <Tag size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                  <select
                    id="asset-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: '40px', width: '100%', background: 'var(--sidebar-bg)' }}
                  >
                    <option value="Laptops">Laptops</option>
                    <option value="Tablets">Tablets</option>
                    <option value="Displays">Displays</option>
                    <option value="Furniture">Furniture</option>
                    <option value="AV Equipment">AV Equipment</option>
                  </select>
                </div>
              </div>

              {/* SKU */}
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label" htmlFor="asset-sku">SKU Code / Barcode</label>
                  <button type="button" onClick={handleGenSku} style={{ background: 'transparent', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}>
                    Auto-Generate
                  </button>
                </div>
                <input
                  id="asset-sku"
                  type="text"
                  required
                  placeholder="e.g. LAP-8032"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="form-input"
                  style={{ width: '100%' }}
                />
              </div>

              {/* Purchase Date */}
              <div className="form-group">
                <label className="form-label" htmlFor="purchase-date">Procurement Date</label>
                <div style={{ position: 'relative' }}>
                  <Calendar size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                  <input
                    id="purchase-date"
                    type="date"
                    required
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: '40px', width: '100%' }}
                  />
                </div>
              </div>

              {/* Cost */}
              <div className="form-group">
                <label className="form-label" htmlFor="purchase-cost">Market Purchase Value (USD)</label>
                <div style={{ position: 'relative' }}>
                  <DollarSign size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                  <input
                    id="purchase-cost"
                    type="number"
                    required
                    placeholder="e.g. 1499"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: '40px', width: '100%' }}
                  />
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="form-group">
              <label className="form-label" htmlFor="asset-location">Storage Location Gutter</label>
              <div style={{ position: 'relative' }}>
                <MapPin size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                <input
                  id="asset-location"
                  type="text"
                  required
                  placeholder="e.g. HQ - 4th Floor Storage C"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: '40px', width: '100%' }}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Upload attachment area */}
        <Card title="Procurement Attachments" subtitle="Simulate drag and drop uploads for sales invoices, warranty agreements, or manuals.">
          <UploadComponent onUploadComplete={(name) => setUploadedDoc(name)} accept="application/pdf,image/*" />
        </Card>

        {/* Action button rows */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
          <Button variant="secondary" type="button" onClick={() => navigate('/dashboard/assets')}>
            Discard Forms
          </Button>
          <Button variant="primary" type="submit" style={{ minWidth: '150px' }}>
            Register Resource
          </Button>
        </div>
      </form>
    </div>
  );
};
export default RegisterAsset;
