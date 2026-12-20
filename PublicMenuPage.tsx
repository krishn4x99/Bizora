import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import { businessService } from '@/services/business.service';
import { menuService } from '@/services/menu.service';
import { analyticsService } from '@/services/analytics.service';
import { Business, MenuCategory, MenuItem } from '@/types/database';
import { formatCurrency } from '@/lib/currencies';
import { AnimatedBackground } from '@/components/brand/AnimatedBackground';
import { BizoraLogo } from '@/components/brand/BizoraLogo';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Button } from '@/components/ui/Button';

export function PublicMenuPage() {
  const { slug = '' } = useParams();
  const [business, setBusiness] = useState<Business | null>(null);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    businessService
      .getPublicBySlug(slug)
      .then(async (biz) => {
        if (!active) return;
        setBusiness(biz);
        if (!biz) return;
        analyticsService.trackEvent(biz.id, 'menu_view', `/menu/${slug}`);
        const [cats, list] = await Promise.all([
          menuService.listCategories(biz.id),
          menuService.listItems(biz.id),
        ]);
        if (!active) return;
        setCategories(cats.filter((c) => c.is_active));
        setItems(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bizora-navy">
        <LoadingSpinner label="Loading digital menu..." />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-bizora-navy px-4 text-center">
        <BizoraLogo markClassName="h-10 w-10" />
        <h1 className="mt-6 font-display text-2xl font-bold text-bizora-cloud">Menu not found</h1>
        <p className="mt-2 text-sm text-bizora-ice">No active QR menu was found for <code>/menu/{slug}</code>.</p>
        <Link to="/" className="mt-6">
          <Button variant="outline" size="sm">Back to Bizora</Button>
        </Link>
      </div>
    );
  }

  const visibleCategories =
    activeCategory === 'all' ? categories : categories.filter((c) => c.id === activeCategory);

  return (
    <div className="min-h-screen pb-14">
      <AnimatedBackground />

      <header className="sticky top-0 z-30 border-b border-bizora-steel/60 bg-bizora-navy/90 backdrop-blur-xl">
        <div className="mx-auto max-w-2xl px-4 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {business.logo_url ? (
              <img src={business.logo_url} alt={business.name} className="h-10 w-10 rounded-xl object-cover border border-bizora-steel" />
            ) : (
              <div className="h-10 w-10 rounded-xl bg-bizora-steel flex items-center justify-center text-xs font-bold text-bizora-cloud">
                {business.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h1 className="font-display text-lg font-bold text-bizora-cloud truncate">{business.name}</h1>
              <p className="text-xs text-bizora-ice truncate">Digital Menu</p>
            </div>
          </div>
          <Link to={`/site/${business.slug}`}>
            <Button variant="outline" size="sm">Website</Button>
          </Link>
        </div>

        {/* Category Filter Tabs */}
        {categories.length > 0 && (
          <div className="mx-auto max-w-2xl px-4 pb-3 flex gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveCategory('all')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                activeCategory === 'all'
                  ? 'bg-bizora-cloud text-bizora-navy border-bizora-cloud'
                  : 'border-bizora-steel text-bizora-ice hover:text-bizora-cloud'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                  activeCategory === cat.id
                    ? 'bg-bizora-cloud text-bizora-navy border-bizora-cloud'
                    : 'border-bizora-steel text-bizora-ice hover:text-bizora-cloud'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-6 space-y-8">
        {visibleCategories.length === 0 ? (
          <p className="text-center text-sm text-bizora-soft py-16">No menu items published yet.</p>
        ) : (
          visibleCategories.map((cat) => {
            const catItems = items.filter((i) => i.category_id === cat.id);
            return (
              <section key={cat.id} className="space-y-3">
                <h2 className="font-display text-xl font-bold text-bizora-cloud">{cat.name}</h2>
                <div className="space-y-3">
                  {catItems.map((item) => (
                    <div
                      key={item.id}
                      className={`bizora-surface rounded-2xl p-4 flex gap-4 items-start ${
                        !item.is_available ? 'opacity-60' : ''
                      }`}
                    >
                      {item.image_url && (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="h-20 w-20 rounded-xl object-cover border border-bizora-steel shrink-0"
                        />
                      )}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-semibold text-bizora-cloud text-sm">{item.name}</h3>
                            {item.is_vegetarian && <Leaf className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                          </div>
                          <span className="font-semibold text-sm text-bizora-cloud shrink-0">
                            {formatCurrency(item.price, business.currency)}
                          </span>
                        </div>
                        {item.description && (
                          <p className="text-xs text-bizora-ice leading-relaxed">{item.description}</p>
                        )}
                        {!item.is_available && <Badge variant="danger">Currently Unavailable</Badge>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })
        )}
      </main>

      <footer className="mt-14 text-center text-xs text-bizora-soft">
        Powered by <Link to="/" className="text-bizora-ice hover:text-bizora-cloud font-semibold">Bizora</Link>
      </footer>
    </div>
  );
}
