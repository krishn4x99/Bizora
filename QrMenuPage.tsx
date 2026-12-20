import React, { useEffect, useState } from 'react';
import { QrCode, Plus, Download, Printer, Trash2, Pencil, Upload, ExternalLink } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { useToast } from '@/context/ToastContext';
import { menuService } from '@/services/menu.service';
import { businessService } from '@/services/business.service';
import { analyticsService } from '@/services/analytics.service';
import { downloadQrPng, downloadQrSvg, generateQrDataUrl, printQrCard } from '@/lib/qr';
import { formatCurrency } from '@/lib/currencies';
import { extractErrorMessage } from '@/lib/utils';
import { MenuCategory, MenuItem } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export function QrMenuPage() {
  const { user } = useAuth();
  const { activeBusiness } = useBusiness();
  const toast = useToast();

  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');

  const [newCategoryName, setNewCategoryName] = useState('');
  const [addingCat, setAddingCat] = useState(false);

  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [itemForm, setItemForm] = useState({
    category_id: '',
    name: '',
    description: '',
    price: '',
    image_url: '',
    is_available: true,
    is_vegetarian: false,
  });
  const [savingItem, setSavingItem] = useState(false);

  const menuUrl = activeBusiness ? `${window.location.origin}/menu/${activeBusiness.slug}` : '';

  const loadMenu = async () => {
    if (!activeBusiness) return;
    setLoading(true);
    try {
      const [cats, list] = await Promise.all([
        menuService.listCategories(activeBusiness.id),
        menuService.listItems(activeBusiness.id),
      ]);
      setCategories(cats);
      setItems(list);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenu();
  }, [activeBusiness?.id]);

  useEffect(() => {
    if (!menuUrl) return;
    generateQrDataUrl(menuUrl, 360)
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [menuUrl]);

  if (!activeBusiness) {
    return (
      <EmptyState
        icon={<QrCode className="h-6 w-6" />}
        title="Select a business first"
        description="Create or select a business to build its digital QR menu."
      />
    );
  }

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setAddingCat(true);
    try {
      const cat = await menuService.createCategory(activeBusiness.id, newCategoryName);
      setCategories((prev) => [...prev, cat]);
      setNewCategoryName('');
      toast.success('Category added.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setAddingCat(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await menuService.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setItems((prev) => prev.filter((i) => i.category_id !== id));
      toast.success('Category deleted.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const openNewItem = () => {
    setEditingItem(null);
    setItemForm({
      category_id: categories[0]?.id ?? '',
      name: '',
      description: '',
      price: '',
      image_url: '',
      is_available: true,
      is_vegetarian: false,
    });
    setItemModalOpen(true);
  };

  const openEditItem = (item: MenuItem) => {
    setEditingItem(item);
    setItemForm({
      category_id: item.category_id,
      name: item.name,
      description: item.description,
      price: String(item.price),
      image_url: item.image_url,
      is_available: item.is_available,
      is_vegetarian: item.is_vegetarian,
    });
    setItemModalOpen(true);
  };

  const handleItemImgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingImg(true);
    try {
      const url = await businessService.uploadAsset(user.id, 'menu', file);
      setItemForm((prev) => ({ ...prev, image_url: url }));
      toast.success('Image uploaded.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemForm.category_id) {
      toast.error('Create a menu category first.');
      return;
    }
    const price = Number(itemForm.price);
    if (Number.isNaN(price) || price < 0) {
      toast.error('Enter a valid non-negative price.');
      return;
    }
    setSavingItem(true);
    try {
      if (editingItem) {
        const updated = await menuService.updateItem(editingItem.id, {
          category_id: itemForm.category_id,
          name: itemForm.name,
          description: itemForm.description,
          price,
          image_url: itemForm.image_url,
          is_available: itemForm.is_available,
          is_vegetarian: itemForm.is_vegetarian,
        });
        setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
        toast.success('Menu item updated.');
      } else {
        const created = await menuService.createItem({
          business_id: activeBusiness.id,
          category_id: itemForm.category_id,
          name: itemForm.name,
          description: itemForm.description,
          price,
          image_url: itemForm.image_url,
          is_available: itemForm.is_available,
          is_vegetarian: itemForm.is_vegetarian,
          sort_order: items.length,
        });
        setItems((prev) => [...prev, created]);
        toast.success('Menu item added.');
      }
      setItemModalOpen(false);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingItem(false);
    }
  };

  const toggleAvailability = async (item: MenuItem) => {
    try {
      const updated = await menuService.updateItem(item.id, { is_available: !item.is_available });
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await menuService.deleteItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      toast.success('Menu item removed.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-bizora-cloud">QR Menu Maker</h1>
          <p className="text-sm text-bizora-ice">Manage categories, items, availability, and printable QR codes.</p>
        </div>
        <Button onClick={openNewItem} disabled={categories.length === 0} icon={<Plus className="h-4 w-4" />}>
          Add Menu Item
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Menu Builder Column */}
        <div className="lg:col-span-2 space-y-5">
          <Card>
            <form onSubmit={handleAddCategory} className="flex gap-3">
              <Input
                placeholder="New category (e.g., Espresso, Starters, Desserts)"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                required
              />
              <Button type="submit" loading={addingCat} size="md">Add</Button>
            </form>
          </Card>

          {loading ? (
            <LoadingSpinner label="Loading menu..." />
          ) : categories.length === 0 ? (
            <EmptyState
              icon={<QrCode className="h-6 w-6" />}
              title="No menu categories yet"
              description="Add a category above to start adding dishes, drinks, or services."
            />
          ) : (
            categories.map((cat) => {
              const catItems = items.filter((i) => i.category_id === cat.id);
              return (
                <Card key={cat.id} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-bizora-steel/50 pb-3">
                    <div>
                      <h3 className="text-base font-semibold text-bizora-cloud">{cat.name}</h3>
                      <p className="text-xs text-bizora-soft">{catItems.length} item(s)</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="text-red-300 hover:bg-red-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  {catItems.length === 0 ? (
                    <p className="text-xs text-bizora-soft py-2">No items in this category yet.</p>
                  ) : (
                    <div className="divide-y divide-bizora-steel/40">
                      {catItems.map((item) => (
                        <div key={item.id} className="flex items-center gap-3 py-3">
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="h-12 w-12 rounded-xl object-cover border border-bizora-steel shrink-0"
                            />
                          ) : (
                            <div className="h-12 w-12 rounded-xl bg-bizora-navy border border-bizora-steel shrink-0" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-sm font-medium text-bizora-cloud">{item.name}</p>
                              <Badge variant={item.is_available ? 'success' : 'danger'}>
                                {item.is_available ? 'Available' : 'Sold Out'}
                              </Badge>
                            </div>
                            <p className="truncate text-xs text-bizora-ice">{item.description}</p>
                          </div>
                          <p className="text-sm font-semibold text-bizora-cloud shrink-0">
                            {formatCurrency(item.price, activeBusiness.currency)}
                          </p>
                          <div className="flex items-center gap-1 shrink-0">
                            <Button variant="ghost" size="sm" onClick={() => toggleAvailability(item)}>
                              {item.is_available ? 'Hide' : 'Show'}
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => openEditItem(item)}>
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteItem(item.id)}
                              className="text-red-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              );
            })
          )}
        </div>

        {/* Real QR Code Panel */}
        <div className="space-y-5">
          <Card className="text-center space-y-4 sticky top-24">
            <h2 className="text-base font-semibold text-bizora-cloud">Public QR Code</h2>
            {qrDataUrl && (
              <div className="mx-auto inline-block rounded-2xl bg-bizora-cloud p-3 shadow-bizora-md">
                <img src={qrDataUrl} alt={`QR Code for ${activeBusiness.name}`} className="h-48 w-48" />
              </div>
            )}
            <p className="text-xs text-bizora-ice break-all">{menuUrl}</p>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={<Download className="h-3.5 w-3.5" />}
                onClick={() => {
                  downloadQrPng(menuUrl, `${activeBusiness.slug}-qr-menu.png`);
                  analyticsService.trackEvent(activeBusiness.id, 'qr_download', `/menu/${activeBusiness.slug}`, { format: 'png' });
                }}
              >
                PNG
              </Button>
              <Button
                variant="outline"
                size="sm"
                icon={<Download className="h-3.5 w-3.5" />}
                onClick={() => {
                  downloadQrSvg(menuUrl, `${activeBusiness.slug}-qr-menu.svg`);
                  analyticsService.trackEvent(activeBusiness.id, 'qr_download', `/menu/${activeBusiness.slug}`, { format: 'svg' });
                }}
              >
                SVG
              </Button>
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              icon={<Printer className="h-3.5 w-3.5" />}
              onClick={() => printQrCard(activeBusiness.name, menuUrl).catch((e) => toast.error(extractErrorMessage(e)))}
            >
              Print QR Table Card
            </Button>
            <a href={menuUrl} target="_blank" rel="noopener noreferrer" className="block">
              <Button variant="ghost" size="sm" className="w-full" icon={<ExternalLink className="h-3.5 w-3.5" />}>
                Open Public Menu
              </Button>
            </a>
          </Card>
        </div>
      </div>

      <Modal
        open={itemModalOpen}
        onClose={() => setItemModalOpen(false)}
        title={editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
      >
        <form onSubmit={handleSaveItem} className="space-y-4">
          <Select
            label="Category"
            value={itemForm.category_id}
            onChange={(e) => setItemForm({ ...itemForm, category_id: e.target.value })}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Input
            label="Item Name"
            value={itemForm.name}
            onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
            required
          />
          <Textarea
            label="Description"
            value={itemForm.description}
            onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
          />
          <Input
            label={`Price (${activeBusiness.currency})`}
            type="number"
            step="0.01"
            min="0"
            value={itemForm.price}
            onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
            required
          />
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <Input
                label="Image URL"
                value={itemForm.image_url}
                onChange={(e) => setItemForm({ ...itemForm, image_url: e.target.value })}
                placeholder="https://..."
              />
            </div>
            <label className="mt-5 inline-flex items-center gap-1.5 cursor-pointer rounded-xl border border-bizora-steel bg-bizora-navy px-3 py-2.5 text-xs text-bizora-cloud">
              <Upload className="h-3.5 w-3.5" />
              {uploadingImg ? '...' : 'Upload'}
              <input type="file" accept="image/*" onChange={handleItemImgUpload} className="hidden" />
            </label>
          </div>
          <div className="flex gap-5 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-bizora-cloud">
              <input
                type="checkbox"
                checked={itemForm.is_available}
                onChange={(e) => setItemForm({ ...itemForm, is_available: e.target.checked })}
              />
              Available
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-bizora-cloud">
              <input
                type="checkbox"
                checked={itemForm.is_vegetarian}
                onChange={(e) => setItemForm({ ...itemForm, is_vegetarian: e.target.checked })}
              />
              Vegetarian
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-bizora-steel/50">
            <Button variant="outline" onClick={() => setItemModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={savingItem}>Save Item</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
