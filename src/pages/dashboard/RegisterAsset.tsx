import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { UploadComponent } from '../../components/common/UploadComponent';
import { ArrowLeft, Laptop, Calendar, DollarSign, MapPin, Tag } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const assetSchema = z.object({
  name: z.string().min(2, 'Asset reference name must be at least 2 characters.'),
  categoryId: z.string().min(1, 'Category is required.'),
  sku: z.string().min(2, 'SKU Code / Barcode is required.'),
  purchaseDate: z.string().min(1, 'Purchase date is required.'),
  cost: z.number().min(0, 'Purchase cost must be a positive number.'),
  location: z.string().min(2, 'Storage location is required.'),
});

type AssetFormValues = z.infer<typeof assetSchema>;

export const RegisterAsset: React.FC = () => {
  const { registerAsset, categories } = useApp();
  const navigate = useNavigate();
  const [uploadedDoc, setUploadedDoc] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AssetFormValues>({
    resolver: zodResolver(assetSchema),
    defaultValues: {
      name: '',
      categoryId: categories[0]?.id || '',
      sku: '',
      purchaseDate: new Date().toISOString().split('T')[0],
      cost: 0,
      location: '',
    },
  });

  const categoryIdVal = watch('categoryId');

  const handleGenSku = () => {
    const activeCat = categories.find((c) => c.id === categoryIdVal);
    const prefix = activeCat ? activeCat.name.substring(0, 3).toUpperCase() : 'AST';
    const random = Math.floor(1000 + Math.random() * 9000);
    setValue('sku', `${prefix}-${random}`, { shouldValidate: true });
  };

  const onSubmit = async (values: AssetFormValues) => {
    try {
      const activeCat = categories.find((c) => c.id === values.categoryId);
      await registerAsset({
        name: values.name,
        category: activeCat ? activeCat.name : 'General',
        categoryId: values.categoryId,
        sku: values.sku,
        purchaseDate: values.purchaseDate,
        cost: values.cost,
        location: values.location,
      });

      alert('Asset successfully logged into company registers.');
      navigate('/dashboard/assets');
    } catch (err: any) {
      alert('Failed to register asset: ' + err.message);
    }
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

      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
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
                  placeholder="e.g. MacBook Pro M3 16-inch Space Black"
                  {...register('name')}
                  className="form-input"
                  style={{ paddingLeft: '40px', width: '100%' }}
                />
              </div>
              {errors.name && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.name.message}</p>}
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
                    {...register('categoryId')}
                    className="form-input"
                    style={{ paddingLeft: '40px', width: '100%', background: 'var(--sidebar-bg)' }}
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                {errors.categoryId && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.categoryId.message}</p>}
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
                  placeholder="e.g. LAP-8032"
                  {...register('sku')}
                  className="form-input"
                  style={{ width: '100%' }}
                />
                {errors.sku && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.sku.message}</p>}
              </div>

              {/* Purchase Date */}
              <div className="form-group">
                <label className="form-label" htmlFor="purchase-date">Procurement Date</label>
                <div style={{ position: 'relative' }}>
                  <Calendar size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                  <input
                    id="purchase-date"
                    type="date"
                    {...register('purchaseDate')}
                    className="form-input"
                    style={{ paddingLeft: '40px', width: '100%' }}
                  />
                </div>
                {errors.purchaseDate && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.purchaseDate.message}</p>}
              </div>

              {/* Cost */}
              <div className="form-group">
                <label className="form-label" htmlFor="purchase-cost">Market Purchase Value (USD)</label>
                <div style={{ position: 'relative' }}>
                  <DollarSign size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                  <input
                    id="purchase-cost"
                    type="number"
                    placeholder="e.g. 1499"
                    {...register('cost', { valueAsNumber: true })}
                    className="form-input"
                    style={{ paddingLeft: '40px', width: '100%' }}
                  />
                </div>
                {errors.cost && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.cost.message}</p>}
              </div>
            </div>

            {/* Location */}
            <div className="form-group">
              <label className="form-label" htmlFor="asset-location">Storage Location</label>
              <div style={{ position: 'relative' }}>
                <MapPin size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                <input
                  id="asset-location"
                  type="text"
                  placeholder="e.g. HQ - 4th Floor Storage C"
                  {...register('location')}
                  className="form-input"
                  style={{ paddingLeft: '40px', width: '100%' }}
                />
              </div>
              {errors.location && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.location.message}</p>}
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
          <Button variant="primary" type="submit" isLoading={isSubmitting} style={{ minWidth: '150px' }}>
            Register Resource
          </Button>
        </div>
      </form>
    </div>
  );
};

export default RegisterAsset;
