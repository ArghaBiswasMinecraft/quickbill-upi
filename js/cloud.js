/**
 * QuickBill UPI — Supabase Auth & Cross-Device Cloud Sync
 */
window.QuickBill = window.QuickBill || {};

window.QuickBill.Cloud = (function () {
  const LOCAL_CFG_KEY = 'quickbill_upi_supabase_cfg_v1';
  let client = null;
  let currentUser = null;
  let authSub = null;

  function getStoredConfig() {
    try {
      const raw = window.localStorage.getItem(LOCAL_CFG_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function getConfig() {
    const fileCfg = window.QuickBill.SUPABASE_CONFIG || {};
    const url = (fileCfg.url || '').trim();
    const key = (fileCfg.publishableKey || '').trim();
    if (url && key) {
      return { url, key, source: 'file' };
    }
    const localCfg = getStoredConfig();
    if (localCfg && localCfg.url && localCfg.key) {
      return { url: localCfg.url.trim(), key: localCfg.key.trim(), source: 'local' };
    }
    return { url: '', key: '', source: 'none' };
  }

  function isConfigured() {
    const cfg = getConfig();
    return Boolean(cfg.url && cfg.key);
  }

  function saveLocalConfig(url, key) {
    const cleanUrl = (url || '').trim().replace(/\/+$/, '');
    const cleanKey = (key || '').trim();
    window.localStorage.setItem(
      LOCAL_CFG_KEY,
      JSON.stringify({ url: cleanUrl, key: cleanKey })
    );
    client = null;
    currentUser = null;
    return initClient();
  }

  function clearLocalConfig() {
    window.localStorage.removeItem(LOCAL_CFG_KEY);
    client = null;
    currentUser = null;
  }

  function initClient() {
    const cfg = getConfig();
    if (!cfg.url || !cfg.key) {
      client = null;
      return null;
    }
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      console.warn('Supabase JS SDK not loaded yet.');
      return null;
    }
    client = window.supabase.createClient(cfg.url, cfg.key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
    return client;
  }

  async function init(onAuthChange) {
    if (!client) initClient();
    if (!client) return null;

    if (authSub && typeof authSub.unsubscribe === 'function') {
      authSub.unsubscribe();
    }

    const { data: listenerData } = client.auth.onAuthStateChange((event, session) => {
      currentUser = session ? session.user : null;
      if (typeof onAuthChange === 'function') {
        onAuthChange(event, currentUser, session);
      }
    });
    authSub = listenerData ? listenerData.subscription : null;

    const { data, error } = await client.auth.getSession();
    if (error) {
      console.warn('Supabase getSession error:', error.message);
      return null;
    }
    currentUser = data && data.session ? data.session.user : null;
    return currentUser;
  }

  function getUser() {
    return currentUser;
  }

  async function signInWithGoogle() {
    if (!client) initClient();
    if (!client) throw new Error('Supabase is not configured yet.');
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (error) throw error;
  }

  async function signInWithMagicLink(email) {
    if (!client) initClient();
    if (!client) throw new Error('Supabase is not configured yet.');
    const cleanEmail = (email || '').trim();
    if (!cleanEmail) throw new Error('Please enter a valid email address.');
    const emailRedirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await client.auth.signInWithOtp({
      email: cleanEmail,
      options: { emailRedirectTo },
    });
    if (error) throw error;
  }

  async function signOut() {
    if (!client) return;
    const { error } = await client.auth.signOut();
    if (error) throw error;
    currentUser = null;
  }

  async function pullProfile() {
    if (!client || !currentUser) return null;
    const { data, error } = await client
      .from('profiles')
      .select(
        'user_id, is_pro, pro_license_key, pro_unlocked_at, business_name, upi_id, contact, gstin, logo_data_url, signature_data_url, signature_label, updated_at'
      )
      .eq('user_id', currentUser.id)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async function pushProfile(profile) {
    if (!client || !currentUser) return null;
    const row = {
      user_id: currentUser.id,
      is_pro: Boolean(profile.isPro),
      pro_license_key: profile.licenseKey || '',
      pro_unlocked_at: profile.unlockedAt || null,
      business_name: profile.businessName || '',
      upi_id: profile.upiId || '',
      contact: profile.contact || '',
      gstin: profile.gstin || '',
      logo_data_url: profile.logoDataUrl || '',
      signature_data_url: profile.signatureDataUrl || '',
      signature_label: profile.signatureLabel || 'Authorized Signatory',
    };

    const { data, error } = await client
      .from('profiles')
      .upsert(row, { onConflict: 'user_id' })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function pullPresets() {
    if (!client || !currentUser) return [];
    const { data, error } = await client
      .from('business_presets')
      .select('client_id, name, contact, gstin, upi_id, logo_data_url, updated_at')
      .eq('user_id', currentUser.id)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return (data || []).map((row) => ({
      id: row.client_id,
      name: row.name,
      contact: row.contact || '',
      gstin: row.gstin || '',
      upiId: row.upi_id || '',
      logoDataUrl: row.logo_data_url || '',
      updatedAt: row.updated_at,
    }));
  }

  async function upsertPreset(preset) {
    if (!client || !currentUser) return null;
    const row = {
      user_id: currentUser.id,
      client_id: preset.id,
      name: preset.name,
      contact: preset.contact || '',
      gstin: preset.gstin || '',
      upi_id: preset.upiId || '',
      logo_data_url: preset.logoDataUrl || '',
    };
    const { error } = await client
      .from('business_presets')
      .upsert(row, { onConflict: 'user_id,client_id' });
    if (error) throw error;
    return true;
  }

  async function deletePreset(clientId) {
    if (!client || !currentUser) return;
    const { error } = await client
      .from('business_presets')
      .delete()
      .eq('user_id', currentUser.id)
      .eq('client_id', clientId);
    if (error) throw error;
  }

  async function pullInvoices() {
    if (!client || !currentUser) return [];
    const { data, error } = await client
      .from('invoices')
      .select('client_id, invoice_number, client_name, invoice_date, due_date, grand_total, snapshot, saved_at')
      .eq('user_id', currentUser.id)
      .order('saved_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return (data || []).map((row) => ({
      id: row.client_id,
      invoiceNumber: row.invoice_number,
      clientName: row.client_name || 'Walk-in Client',
      invoiceDate: row.invoice_date || '',
      dueDate: row.due_date || '',
      grandTotal: Number(row.grand_total) || 0,
      savedAt: row.saved_at,
      snapshot: row.snapshot,
    }));
  }

  async function upsertInvoice(entry) {
    if (!client || !currentUser) return null;
    const row = {
      user_id: currentUser.id,
      client_id: entry.id,
      invoice_number: entry.invoiceNumber,
      client_name: entry.clientName || 'Walk-in Client',
      invoice_date: entry.invoiceDate || null,
      due_date: entry.dueDate || null,
      grand_total: Number(entry.grandTotal) || 0,
      snapshot: entry.snapshot,
      saved_at: entry.savedAt || new Date().toISOString(),
    };
    const { error } = await client
      .from('invoices')
      .upsert(row, { onConflict: 'user_id,invoice_number' });
    if (error) throw error;
    return true;
  }

  async function deleteInvoice(invoiceNumber) {
    if (!client || !currentUser) return;
    const { error } = await client
      .from('invoices')
      .delete()
      .eq('user_id', currentUser.id)
      .eq('invoice_number', invoiceNumber);
    if (error) throw error;
  }

  async function clearInvoices() {
    if (!client || !currentUser) return;
    const { error } = await client
      .from('invoices')
      .delete()
      .eq('user_id', currentUser.id);
    if (error) throw error;
  }

  return {
    getConfig,
    isConfigured,
    saveLocalConfig,
    clearLocalConfig,
    init,
    getUser,
    signInWithGoogle,
    signInWithMagicLink,
    signOut,
    pullProfile,
    pushProfile,
    pullPresets,
    upsertPreset,
    deletePreset,
    pullInvoices,
    upsertInvoice,
    deleteInvoice,
    clearInvoices,
  };
})();
