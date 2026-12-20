import { supabase } from '@/lib/supabase';
import { MenuCategory, MenuItem } from '@/types/database';

export const menuService = {
  async listCategories(businessId: string): Promise<MenuCategory[]> {
    const { data, error } = await supabase
      .from('menu_categories')
      .select('*')
      .eq('business_id', businessId)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []) as MenuCategory[];
  },

  async createCategory(businessId: string, name: string, description = ''): Promise<MenuCategory> {
    const { data, error } = await supabase
      .from('menu_categories')
      .insert({ business_id: businessId, name: name.trim(), description: description.trim() })
      .select('*')
      .single();
    if (error) throw error;
    return data as MenuCategory;
  },

  async updateCategory(id: string, updates: Partial<Pick<MenuCategory, 'name' | 'description' | 'is_active' | 'sort_order'>>) {
    const { data, error } = await supabase
      .from('menu_categories')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as MenuCategory;
  },

  async deleteCategory(id: string): Promise<void> {
    const { error } = await supabase.from('menu_categories').delete().eq('id', id);
    if (error) throw error;
  },

  async listItems(businessId: string): Promise<MenuItem[]> {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .eq('business_id', businessId)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []) as MenuItem[];
  },

  async createItem(input: Omit<MenuItem, 'id' | 'created_at' | 'updated_at'>): Promise<MenuItem> {
    const { data, error } = await supabase
      .from('menu_items')
      .insert(input)
      .select('*')
      .single();
    if (error) throw error;
    return data as MenuItem;
  },

  async updateItem(id: string, updates: Partial<Omit<MenuItem, 'id' | 'business_id' | 'created_at' | 'updated_at'>>) {
    const { data, error } = await supabase
      .from('menu_items')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as MenuItem;
  },

  async deleteItem(id: string): Promise<void> {
    const { error } = await supabase.from('menu_items').delete().eq('id', id);
    if (error) throw error;
  },
};
