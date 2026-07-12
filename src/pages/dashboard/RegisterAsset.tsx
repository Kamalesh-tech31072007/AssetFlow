import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { UploadComponent } from '../../components/common/UploadComponent';
import { ArrowLeft, Laptop, Calendar, DollarSign, MapPin, Tag, Layers } from 'lucide-react';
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
  vendor: z.string().optional(),
  warrantyExpiry: z.string().optional(),
});

type AssetFormValues = z.infer<typeof assetSchema>;

const bulkSchema = z.object({
  categoryId: z.string().min(1, 'Category is required.'),
  baseName: z.string().min(2, 'Base name is required.'),
  skuPrefix: z.string().min(2, 'SKU prefix is required.'),
  quantity: z.number().int().min(1).max(500),
  purchaseDate: z.string().optional(),
  cost: z.number().min(0).optional(),
  location: z.string().optional(),
  vendor: z.string().optional(),
  warrantyExpiry: z.string().optional(),
});

type BulkFormValues = z.infer<typeof bulkSchema>;

export const RegisterAsset: React.FC = () => {
  const { registerAsset, bulkRegisterAssets, categories, assets } = useApp();
  const navigate = useNavigate();
  const [uploadedDoc, setUploadedDoc] = useState('');
  const [mode, setMode] = useState<'single' | 'bulk'>('single');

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
      vendor: '',
      warrantyExpiry: '',
    },
  });

  const {
    register: registerBulk,
    handleSubmit: handleBulkSubmit,
    setValue: setBulkValue,
    watch: watchBulk,
    formState: { errors: bulkErrors, isSubmitting: isBulkSubmitting },
  } = useForm<BulkFormValues>({
    resolver: zodResolver(bulkSchema),
    defaultValues: {
      categoryId: categories[0]?.id || '',
      baseName: '',
      skuPrefix: '',
      quantity: 1,
      purchaseDate: new Date().toISOString().split('T')[0],
      cost: 0,
      location: '',
      vendor: '',
      warrantyExpiry: '',
    },
  });

  const categoryIdVal = watch('categoryId');
  const currentSingleSku = watch('sku');
  const bulkCatId = watchBulk('categoryId');

  const buildSku = (categoryId: string) => {
    const activeCat = categories.find((c) => c.id === categoryId);
    const prefix = activeCat?.skuPrefix || activeCat?.name.substring(0, 3).toUpperCase() || 'AST';
    const nextSeq = String(assets.filter((asset) => asset.categoryId === categoryId).length + 1).padStart(3, '0');
    return `${prefix}-${nextSeq}`;
  };

  useEffect(() => {
    if (!categoryIdVal) return;
    const autoSku = buildSku(categoryIdVal);
    if (!currentSingleSku || currentSingleSku.trim() === '') {
      setValue('sku', autoSku, { shouldValidate: true });
    }
  }, [categoryIdVal, categories, assets, currentSingleSku, setValue]);

  const handleGenSku = () => {
    if (!categoryIdVal) return;
    setValue('sku', buildSku(categoryIdVal), { shouldValidate: true });
  };

  const handleBulkCatChange = (catId: string) => {
    const cat = categories.find((c) => c.id === catId);
    if (cat?.skuPrefix) {
      setBulkValue('skuPrefix', cat.skuPrefix);
    }
    if (cat?.name) {
      setBulkValue('baseName', cat.name);
    }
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
        vendor: values.vendor || undefined,
        warrantyExpiry: values.warrantyExpiry || undefined,
      });
      alert('Asset successfully logged into company registers.');
      navigate('/dashboard/assets');
    } catch (err: any) {
      alert('Failed to register asset: ' + err.message);
    }
  };

  const onBulkSubmit = async (values: BulkFormValues) => {
    try {
      const result = await bulkRegisterAssets({
        categoryId: values.categoryId,
        baseName: values.baseName,
        skuPrefix: values.skuPrefix,
        quantity: values.quantity,
        purchaseDate: values.purchaseDate || undefined,
        purchaseCost: values.cost || undefined,
        location: values.location || undefined,
        vendor: values.vendor || undefined,
        warrantyExpiry: values.warrantyExpiry || undefined,
      });
      alert(`Successfully registered ${result.created} assets.`);
      navigate('/dashboard/assets');
    } catch (err: any) {
      alert('Bulk registration failed: ' + err.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard/assets')} style={{ padding: '8px' }}>
          <ArrowLeft size={16} />
        </Button>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Register Assets</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Log new equipment or bulk-generate assets into the inventory directory.</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <Button
          variant={mode === 'single' ? 'primary' : 'secondary'}
          onClick={() => setMode('single')}
          leftIcon={<Laptop size={16} />}
        >
          Single Asset
        </Button>
        <Button
          variant={mode === 'bulk' ? 'primary' : 'secondary'}
          onClick={() => setMode('bulk')}
          leftIcon={<Layers size={16} />}
        >
          Bulk Registration
        </Button>
      </div>

      {mode === 'single' && (
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <Card title="Asset Properties" subtitle="Provide specifications and procurement records for the resource item.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="asset-name">Asset Reference Name</label>
                <div style={{ position: 'relative' }}>
                  <Laptop size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                  <input
                    id="asset-name"
                    type="text"
                    placeholder="e.g. MacBook Pro M3 16-inch"
                    {...register('name')}
                    className="form-input"
                    style={{ paddingLeft: '40px', width: '100%' }}
                  />
                </div>
                {errors.name && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.name.message}</p>}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="asset-category">Asset Category</label>
                  <div style={{ position: 'relative' }}>
                    <Tag size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                    <select
                      id="asset-category"
                      {...register('categoryId')}
                      className="form-input"
                      style={{ paddingLeft: '40px', width: '100%', background: 'var(--sidebar-bg)' }}
                    >
                      <option value="">Select Category</option>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  {errors.categoryId && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.categoryId.message}</p>}
                </div>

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

                <div className="form-group">
                  <label className="form-label" htmlFor="purchase-cost">Purchase Value (USD)</label>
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

                <div className="form-group">
                  <label className="form-label" htmlFor="vendor">Vendor / Supplier</label>
                  <input
                    id="vendor"
                    type="text"
                    placeholder="e.g. Dell Technologies"
                    {...register('vendor')}
                    className="form-input"
                    style={{ width: '100%' }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="warranty-expiry">Warranty Expiry Date</label>
                  <input
                    id="warranty-expiry"
                    type="date"
                    {...register('warrantyExpiry')}
                    className="form-input"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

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

          <Card title="Procurement Attachments" subtitle="Attach invoices, warranty agreements, or manuals.">
            <UploadComponent onUploadComplete={(name) => setUploadedDoc(name)} accept="application/pdf,image/*" />
          </Card>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
            <Button variant="secondary" type="button" onClick={() => navigate('/dashboard/assets')}>Discard</Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting} style={{ minWidth: '150px' }}>
              Register Asset
            </Button>
          </div>
        </form>
      )}

      {mode === 'bulk' && (
        <form onSubmit={handleBulkSubmit(onBulkSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <Card title="Bulk Asset Generation" subtitle="Generate multiple assets at once using a category prefix and sequential SKU numbering.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="bulk-category">Asset Category</label>
                  <select
                    id="bulk-category"
                    {...registerBulk('categoryId')}
                    className="form-input"
                    style={{ width: '100%', background: 'var(--sidebar-bg)' }}
                    onChange={(e) => {
                      setBulkValue('categoryId', e.target.value);
                      handleBulkCatChange(e.target.value);
                    }}
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  {bulkErrors.categoryId && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{bulkErrors.categoryId.message}</p>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="bulk-qty">Quantity (1–500)</label>
                  <input
                    id="bulk-qty"
                    type="number"
                    min={1}
                    max={500}
                    {...registerBulk('quantity', { valueAsNumber: true })}
                    className="form-input"
                    style={{ width: '100%' }}
                  />
                  {bulkErrors.quantity && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{bulkErrors.quantity.message}</p>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="bulk-basename">Base Name</label>
                  <input
                    id="bulk-basename"
                    type="text"
                    placeholder="e.g. Dell Laptop"
                    {...registerBulk('baseName')}
                    className="form-input"
                    style={{ width: '100%' }}
                  />
                  {bulkErrors.baseName && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{bulkErrors.baseName.message}</p>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="bulk-sku-prefix">SKU Prefix</label>
                  <input
                    id="bulk-sku-prefix"
                    type="text"
                    placeholder="e.g. LAP"
                    {...registerBulk('skuPrefix')}
                    className="form-input"
                    style={{ width: '100%' }}
                  />
                  {bulkErrors.skuPrefix && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{bulkErrors.skuPrefix.message}</p>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="bulk-date">Procurement Date</label>
                  <input
                    id="bulk-date"
                    type="date"
                    {...registerBulk('purchaseDate')}
                    className="form-input"
                    style={{ width: '100%' }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="bulk-cost">Unit Purchase Value (USD)</label>
                  <input
                    id="bulk-cost"
                    type="number"
                    placeholder="e.g. 1200"
                    {...registerBulk('cost', { valueAsNumber: true })}
                    className="form-input"
                    style={{ width: '100%' }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="bulk-vendor">Vendor / Supplier</label>
                  <input
                    id="bulk-vendor"
                    type="text"
                    placeholder="e.g. Dell Technologies"
                    {...registerBulk('vendor')}
                    className="form-input"
                    style={{ width: '100%' }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="bulk-warranty">Warranty Expiry</label>
                  <input
                    id="bulk-warranty"
                    type="date"
                    {...registerBulk('warrantyExpiry')}
                    className="form-input"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="bulk-location">Storage Location</label>
                <input
                  id="bulk-location"
                  type="text"
                  placeholder="e.g. Warehouse B - Shelf 3"
                  {...registerBulk('location')}
                  className="form-input"
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.2)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--primary)' }}>Preview:</strong> Assets will be created as{' '}
                <code style={{ color: 'var(--primary)' }}>
                  {watchBulk('skuPrefix') || 'PREFIX'}-0001
                </code>{' '}
                through{' '}
                <code style={{ color: 'var(--primary)' }}>
                  {watchBulk('skuPrefix') || 'PREFIX'}-{String(watchBulk('quantity') || 1).padStart(4, '0')}
                </code>
              </div>
            </div>
          </Card>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
            <Button variant="secondary" type="button" onClick={() => navigate('/dashboard/assets')}>Cancel</Button>
            <Button variant="primary" type="submit" isLoading={isBulkSubmitting} style={{ minWidth: '180px' }}>
              Bulk Register Assets
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default RegisterAsset;
