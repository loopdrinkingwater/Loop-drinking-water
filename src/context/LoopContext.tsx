
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import {
  SEED_BULK_INQUIRIES,
  SEED_CERTIFICATES,
  SEED_CONTACTS,
  SEED_CUSTOMERS,
  SEED_CUSTOM_LABELS,
  SEED_FAQS,
  SEED_GALLERY,
  SEED_NEWS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_SETTINGS,
} from '../data/seedData';

import {
  isJwtExpiredError,
  isSupabaseConfigured,
  supabase,
  supabasePublic,
} from '../lib/supabase';

import type {
  BulkInquiry,
  CertificateItem,
  ContactMessage,
  CustomerRecord,
  CustomLabelRequest,
  FaqItem,
  GalleryItem,
  NewsletterSubscriber,
  NewsArticle,
  OrderItem,
  OrderRecord,
  Product,
  SiteSettings,
} from '../types/loop';

const STORAGE_KEY = 'loop_water_demo_state_v1';
const PUBLIC_CACHE_KEY = 'loop_water_public_cache_v1';

interface PublicCachePayload {
  products: Product[];
  news: NewsArticle[];
  faqs: FaqItem[];
  gallery: GalleryItem[];
  certificates: CertificateItem[];
  siteSettings: SiteSettings;
}

function loadPublicCache(): PublicCachePayload | null {
  try {
    const raw = localStorage.getItem(PUBLIC_CACHE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<PublicCachePayload>;
    if (!parsed || typeof parsed !== 'object' || !parsed.siteSettings) {
      return null;
    }

    return {
      products: Array.isArray(parsed.products) ? parsed.products : [],
      news: Array.isArray(parsed.news) ? parsed.news : [],
      faqs: Array.isArray(parsed.faqs) ? parsed.faqs : [],
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : [],
      certificates: Array.isArray(parsed.certificates) ? parsed.certificates : [],
      siteSettings: parsed.siteSettings,
    };
  } catch {
    return null;
  }
}

function savePublicCache(payload: PublicCachePayload): void {
  try {
    localStorage.setItem(
      PUBLIC_CACHE_KEY,
      JSON.stringify({
        ...payload,
        news: payload.news.filter((n) => n.is_published),
      })
    );
  } catch {
    // Ignore localStorage quota or private mode errors.
  }
}

interface DemoStore {
  products: Product[];
  orders: OrderRecord[];
  customLabelRequests: CustomLabelRequest[];
  bulkInquiries: BulkInquiry[];
  contactMessages: ContactMessage[];
  customers: CustomerRecord[];
  news: NewsArticle[];
  faqs: FaqItem[];
  gallery: GalleryItem[];
  certificates: CertificateItem[];
  siteSettings: SiteSettings;
  newsletterSubscribers: NewsletterSubscriber[];
}

function getDefaultDemoStore(): DemoStore {
  return {
    products: SEED_PRODUCTS,
    orders: SEED_ORDERS,
    customLabelRequests: SEED_CUSTOM_LABELS,
    bulkInquiries: SEED_BULK_INQUIRIES,
    contactMessages: SEED_CONTACTS,
    customers: SEED_CUSTOMERS,
    news: SEED_NEWS,
    faqs: SEED_FAQS,
    gallery: SEED_GALLERY,
    certificates: SEED_CERTIFICATES,
    siteSettings: SEED_SETTINGS,
    newsletterSubscribers: [],
  };
}

function loadDemoStore(): DemoStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) return getDefaultDemoStore();

    const parsed = JSON.parse(raw) as Partial<DemoStore>;
    const defaults = getDefaultDemoStore();

    return {
      products: parsed.products ?? defaults.products,
      orders: parsed.orders ?? defaults.orders,
      customLabelRequests: parsed.customLabelRequests ?? defaults.customLabelRequests,
      bulkInquiries: parsed.bulkInquiries ?? defaults.bulkInquiries,
      contactMessages: parsed.contactMessages ?? defaults.contactMessages,
      customers: parsed.customers ?? defaults.customers,
      news: parsed.news ?? defaults.news,
      faqs: parsed.faqs ?? defaults.faqs,
      gallery: parsed.gallery ?? defaults.gallery,
      certificates: parsed.certificates ?? defaults.certificates,
      siteSettings: parsed.siteSettings
        ? { ...defaults.siteSettings, ...parsed.siteSettings }
        : defaults.siteSettings,
      newsletterSubscribers: Array.isArray(parsed.newsletterSubscribers)
        ? parsed.newsletterSubscribers.map((item, idx) =>
            typeof item === 'string'
              ? {
                  id: `sub-legacy-${idx}`,
                  email: item,
                  created_at: new Date().toISOString(),
                }
              : item
          )
        : [],
    };
  } catch {
    return getDefaultDemoStore();
  }
}

function createRefCode(prefix: string): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `LOOP-${prefix}-${randomDigits}`;
}

export interface SubmissionResult {
  ok: boolean;
  referenceCode?: string;
  isDemo: boolean;
  error?: string;
}

export interface OrderFormInput {
  customer_name: string;
  company_name?: string;
  email: string;
  phone: string;
  delivery_address: string;
  delivery_city: string;
  items: OrderItem[];
  notes?: string;
}

export interface CustomLabelFormInput {
  customer_name: string;
  business_name: string;
  email: string;
  phone: string;
  bottle_size: string;
  quantity: number;
  event_or_business_type: string;
  delivery_location: string;
  required_delivery_date: string;
  additional_instructions?: string;
  logoFile?: File | null;
  designFile?: File | null;
}

export interface BulkInquiryFormInput {
  contact_name: string;
  organization_name: string;
  email: string;
  phone: string;
  product_selection: string;
  quantity: number;
  delivery_location: string;
  preferred_delivery_date: string;
  special_instructions?: string;
}

export interface ContactFormInput {
  name: string;
  company?: string;
  email: string;
  phone: string;
  inquiry_type: string;
  message: string;
}

interface LoopContextValue {
  isDemoMode: boolean;
  isLoading: boolean;
  isInitialLoading: boolean;
  products: Product[];
  orders: OrderRecord[];
  customLabelRequests: CustomLabelRequest[];
  bulkInquiries: BulkInquiry[];
  contactMessages: ContactMessage[];
  customers: CustomerRecord[];
  news: NewsArticle[];
  faqs: FaqItem[];
  gallery: GalleryItem[];
  certificates: CertificateItem[];
  siteSettings: SiteSettings;
  newsletterSubscribers: NewsletterSubscriber[];
  isAdminAuthenticated: boolean;
  adminEmail: string | null;
  orderDrawerOpen: boolean;
  preselectedProductId: string | null;
  openOrderModal: (productId?: string) => void;
  closeOrderModal: () => void;
  loginAdmin: (email?: string, password?: string) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
  refreshData: () => Promise<void>;
  resetDemoData: () => void;
  submitOrder: (input: OrderFormInput) => Promise<SubmissionResult>;
  submitCustomLabelRequest: (input: CustomLabelFormInput) => Promise<SubmissionResult>;
  submitBulkInquiry: (input: BulkInquiryFormInput) => Promise<SubmissionResult>;
  submitContactMessage: (input: ContactFormInput) => Promise<SubmissionResult>;
  subscribeNewsletter: (email: string) => Promise<{ ok: boolean; isDemo: boolean; error?: string }>;
  upsertProduct: (product: Omit<Product, 'id'> & { id?: string }) => Promise<{ ok: boolean; error?: string }>;
  deleteProduct: (id: string) => Promise<{ ok: boolean; error?: string }>;
  updateOrder: (
    id: string,
    patch: Partial<Pick<OrderRecord, 'status' | 'delivery_status' | 'internal_notes'>>
  ) => Promise<{ ok: boolean; error?: string }>;
  updateCustomLabelRequest: (
    id: string,
    patch: Partial<Pick<CustomLabelRequest, 'status' | 'internal_notes'>>
  ) => Promise<{ ok: boolean; error?: string }>;
  updateBulkInquiry: (
    id: string,
    patch: Partial<Pick<BulkInquiry, 'status' | 'internal_notes'>>
  ) => Promise<{ ok: boolean; error?: string }>;
  updateContactMessage: (
    id: string,
    status: ContactMessage['status']
  ) => Promise<{ ok: boolean; error?: string }>;
  upsertNews: (article: Omit<NewsArticle, 'id'> & { id?: string }) => Promise<{ ok: boolean; error?: string }>;
  deleteNews: (id: string) => Promise<{ ok: boolean; error?: string }>;
  upsertFaq: (faq: Omit<FaqItem, 'id'> & { id?: string }) => Promise<{ ok: boolean; error?: string }>;
  deleteFaq: (id: string) => Promise<{ ok: boolean; error?: string }>;
  upsertGalleryItem: (item: Omit<GalleryItem, 'id'> & { id?: string }) => Promise<{ ok: boolean; error?: string }>;
  deleteGalleryItem: (id: string) => Promise<{ ok: boolean; error?: string }>;
  upsertCertificate: (
    cert: Omit<CertificateItem, 'id' | 'updated_at'> & { id?: string }
  ) => Promise<{ ok: boolean; id?: string; error?: string }>;
  deleteCertificate: (id: string) => Promise<{ ok: boolean; error?: string }>;
  updateSiteSettings: (next: SiteSettings) => Promise<{ ok: boolean; error?: string }>;
  uploadAdminMedia: (file: File, folder: string) => Promise<{ ok: boolean; url?: string; error?: string }>;
  getSignedCustomLabelUrl: (pathOrUrl: string) => Promise<string | null>;
}

const LoopContext = createContext<LoopContextValue | null>(null);

async function fileToSafeDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));

    reader.readAsDataURL(file);
  });
}

export const LoopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isDemoMode = !isSupabaseConfigured;

  const [initialPublicCache] = useState<PublicCachePayload | null>(() =>
    isSupabaseConfigured ? loadPublicCache() : null
  );

  const [store, setStore] = useState<DemoStore>(() => {
    const defaults = getDefaultDemoStore();

    if (isSupabaseConfigured) {
      if (initialPublicCache) {
        return {
          ...defaults,
          products: initialPublicCache.products,
          news: initialPublicCache.news,
          faqs: initialPublicCache.faqs,
          gallery: initialPublicCache.gallery,
          certificates: initialPublicCache.certificates,
          siteSettings: {
            ...defaults.siteSettings,
            ...initialPublicCache.siteSettings,
          },
          orders: [],
          customLabelRequests: [],
          bulkInquiries: [],
          contactMessages: [],
          customers: [],
          newsletterSubscribers: [],
        };
      }

      return {
        ...defaults,
        products: [],
        news: [],
        faqs: [],
        gallery: [],
        certificates: [],
        orders: [],
        customLabelRequests: [],
        bulkInquiries: [],
        contactMessages: [],
        customers: [],
        newsletterSubscribers: [],
      };
    }

    return loadDemoStore();
  });

  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [hasHydratedPublicData, setHasHydratedPublicData] = useState<boolean>(
    () => !isSupabaseConfigured || Boolean(initialPublicCache)
  );
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [orderDrawerOpen, setOrderDrawerOpen] = useState(false);
  const [preselectedProductId, setPreselectedProductId] = useState<string | null>(null);

  const persistDemoStore = useCallback((updater: (prev: DemoStore) => DemoStore) => {
    setStore((prev) => {
      const next = updater(prev);

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors in demo mode.
      }

      return next;
    });
  }, []);

  // PUBLIC DATA: Always use Supabase data when Supabase is configured.
  // Do not fall back to seed/demo products if the database returns empty data.
  const fetchPublicSupabaseData = useCallback(
    async (options?: { preferPublicClient?: boolean }) => {
      const primaryClient = options?.preferPublicClient
        ? supabasePublic ?? supabase
        : supabase ?? supabasePublic;
      if (!primaryClient) return;

      setIsLoading(true);

      const runQueries = (client: NonNullable<typeof supabase>) =>
        Promise.all([
          client.from('products').select('*').order('sort_order', { ascending: true }),
          client.from('news').select('*').order('published_at', { ascending: false }),
          client.from('faqs').select('*').order('sort_order', { ascending: true }),
          client.from('gallery').select('*').order('sort_order', { ascending: true }),
          client.from('certificates').select('*').order('updated_at', { ascending: false }),
          client.from('site_settings').select('*').eq('key', 'default').maybeSingle(),
        ]);

      try {
        let [prodRes, newsRes, faqRes, galRes, certRes, setRes] =
          await runQueries(primaryClient);

        const hasExpiredJwt = [prodRes, newsRes, faqRes, galRes, certRes, setRes].some(
          (res) => isJwtExpiredError(res.error)
        );

        if (hasExpiredJwt && supabase) {
          const { data: refData, error: refErr } = await supabase.auth.refreshSession();
          if (!refErr && refData.session) {
            [prodRes, newsRes, faqRes, galRes, certRes, setRes] =
              await runQueries(supabase);
          } else {
            await supabase.auth.signOut({ scope: 'local' });
            setIsAdminAuthenticated(false);
            setAdminEmail(null);
            if (supabasePublic) {
              [prodRes, newsRes, faqRes, galRes, certRes, setRes] =
                await runQueries(supabasePublic);
            }
          }
        }

        if (prodRes.error) console.error('Products loading error:', prodRes.error);
        if (newsRes.error) console.error('News loading error:', newsRes.error);
        if (faqRes.error) console.error('FAQs loading error:', faqRes.error);
        if (galRes.error) console.error('Gallery loading error:', galRes.error);
        if (certRes.error) console.error('Certificates loading error:', certRes.error);
        if (setRes.error) {
          if (setRes.error.code === '42501') {
            console.warn(
              'Supabase site_settings SELECT permission missing for current role. Run GRANT SELECT ON public.site_settings TO anon, authenticated; in Supabase SQL Editor:',
              setRes.error.message
            );
          } else {
            console.error('Settings loading error:', setRes.error);
          }
        }

        setStore((prev) => {
          const nextProducts = prodRes.error
            ? prev.products
            : (prodRes.data as Product[] | null) ?? [];
          const nextNews = newsRes.error
            ? prev.news
            : (newsRes.data as NewsArticle[] | null) ?? [];
          const nextFaqs = faqRes.error
            ? prev.faqs
            : (faqRes.data as FaqItem[] | null) ?? [];
          const nextGallery = galRes.error
            ? prev.gallery
            : (galRes.data as GalleryItem[] | null) ?? [];
          const nextCertificates = certRes.error
            ? prev.certificates
            : (certRes.data as CertificateItem[] | null) ?? [];
          const nextSiteSettings = setRes.data?.data
            ? { ...SEED_SETTINGS, ...(setRes.data.data as Partial<SiteSettings>) }
            : prev.siteSettings;

          savePublicCache({
            products: nextProducts,
            news: nextNews,
            faqs: nextFaqs,
            gallery: nextGallery,
            certificates: nextCertificates,
            siteSettings: nextSiteSettings,
          });

          return {
            ...prev,
            products: nextProducts,
            news: nextNews,
            faqs: nextFaqs,
            gallery: nextGallery,
            certificates: nextCertificates,
            siteSettings: nextSiteSettings,
          };
        });
      } catch (error) {
        console.error('Supabase public data loading failed:', error);
      } finally {
        setIsLoading(false);
        setHasHydratedPublicData(true);
      }
    },
    []
  );

  // ADMIN DATA
  const fetchAdminSupabaseData = useCallback(async () => {
    const client = supabase;
    if (!client) return;

    const runAdminQueries = () =>
      Promise.all([
        client.from('orders').select('*').order('created_at', { ascending: false }),
        client.from('custom_label_requests').select('*').order('created_at', { ascending: false }),
        client.from('bulk_inquiries').select('*').order('created_at', { ascending: false }),
        client.from('contact_messages').select('*').order('created_at', { ascending: false }),
        client.from('customers').select('*').order('created_at', { ascending: false }),
        client
          .from('newsletter_subscribers')
          .select('id, email, created_at')
          .order('created_at', { ascending: false }),
      ]);

    let [ordRes, lblRes, blkRes, msgRes, custRes, subRes] = await runAdminQueries();

    const hasExpiredJwt = [ordRes, lblRes, blkRes, msgRes, custRes, subRes].some((res) =>
      isJwtExpiredError(res.error)
    );

    if (hasExpiredJwt) {
      const { data: refData, error: refErr } = await client.auth.refreshSession();
      if (!refErr && refData.session) {
        [ordRes, lblRes, blkRes, msgRes, custRes, subRes] = await runAdminQueries();
      } else {
        await client.auth.signOut({ scope: 'local' });
        setIsAdminAuthenticated(false);
        setAdminEmail(null);
        return;
      }
    }

    if (ordRes.error) console.error('Orders loading error:', ordRes.error);
    if (lblRes.error) console.error('Custom label requests loading error:', lblRes.error);
    if (blkRes.error) console.error('Bulk inquiries loading error:', blkRes.error);
    if (msgRes.error) console.error('Contact messages loading error:', msgRes.error);
    if (custRes.error) console.error('Customers loading error:', custRes.error);
    if (subRes.error) console.error('Newsletter subscribers loading error:', subRes.error);

    setStore((prev) => ({
      ...prev,
      orders: (ordRes.data as OrderRecord[]) || [],
      customLabelRequests: (lblRes.data as CustomLabelRequest[]) || [],
      bulkInquiries: (blkRes.data as BulkInquiry[]) || [],
      contactMessages: (msgRes.data as ContactMessage[]) || [],
      customers: (custRes.data as CustomerRecord[]) || [],
      newsletterSubscribers: (subRes.data as NewsletterSubscriber[]) || [],
    }));
  }, []);

  const runAdminMutation = useCallback(
    async <T extends { error: { code?: string | null; message?: string | null } | null }>(
      action: (client: NonNullable<typeof supabase>) => Promise<T>
    ): Promise<T> => {
      const client = supabase;
      if (!client) {
        throw new Error('Supabase client is not configured');
      }

      const first = await action(client);
      if (!isJwtExpiredError(first.error)) {
        return first;
      }

      const { data: refData, error: refErr } = await client.auth.refreshSession();
      if (!refErr && refData.session) {
        return action(client);
      }

      await client.auth.signOut({ scope: 'local' });
      setIsAdminAuthenticated(false);
      setAdminEmail(null);
      return {
        ...first,
        error: {
          code: 'PGRST301',
          message: 'Your admin session expired. Please sign in again.',
        },
      };
    },
    []
  );

  // INITIAL LOAD AND AUTH SESSION CHECK
  useEffect(() => {
    const client = supabase;

    if (!client) {
      setIsLoading(false);
      setHasHydratedPublicData(true);
      return;
    }

    let mounted = true;

    // Fetch public site content immediately using anonymous client so visitors
    // do not wait sequentially behind auth session / admin profile checks.
    void fetchPublicSupabaseData({ preferPublicClient: true });

    const initAuth = async () => {
      try {
        const { data, error } = await client.auth.getSession();

        if (error) {
          await client.auth.signOut({ scope: 'local' });
        } else if (data.session) {
          const expiresAtMs = (data.session.expires_at ?? 0) * 1000;
          let activeUser = data.session.user;

          if (expiresAtMs && expiresAtMs <= Date.now() + 30_000) {
            const { data: refData, error: refErr } = await client.auth.refreshSession();
            if (refErr || !refData.session?.user) {
              await client.auth.signOut({ scope: 'local' });
              activeUser = undefined as unknown as typeof activeUser;
            } else {
              activeUser = refData.session.user;
            }
          }

          if (activeUser && mounted) {
            const { data: profile, error: profileError } = await client
              .from('admin_profiles')
              .select('email')
              .eq('id', activeUser.id)
              .maybeSingle();

            if (profileError && isJwtExpiredError(profileError)) {
              await client.auth.signOut({ scope: 'local' });
            } else if (profileError) {
              console.error('Admin profile loading error:', profileError);
            } else if (profile && mounted) {
              setIsAdminAuthenticated(true);
              setAdminEmail(profile.email);
              await Promise.all([
                fetchAdminSupabaseData(),
                fetchPublicSupabaseData({ preferPublicClient: false }),
              ]);
            }
          }
        }
      } catch (err) {
        console.error('Session initialization error:', err);
      }
    };

    void initAuth();

    const { data: authListener } = client.auth.onAuthStateChange(
      async (_event, session) => {
        if (!session?.user) {
          setIsAdminAuthenticated(false);
          setAdminEmail(null);
          return;
        }

        const { data: profile, error } = await client
          .from('admin_profiles')
          .select('email')
          .eq('id', session.user.id)
          .maybeSingle();

        if (error) {
          if (isJwtExpiredError(error)) {
            await client.auth.signOut({ scope: 'local' });
            setIsAdminAuthenticated(false);
            setAdminEmail(null);
          } else {
            console.error('Admin profile authentication error:', error);
          }
          return;
        }

        if (profile) {
          setIsAdminAuthenticated(true);
          setAdminEmail(profile.email);
          await fetchAdminSupabaseData();
        } else {
          setIsAdminAuthenticated(false);
          setAdminEmail(null);
        }
      }
    );

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [fetchAdminSupabaseData, fetchPublicSupabaseData]);

  const refreshData = useCallback(async () => {
    if (!supabase) return;

    await fetchPublicSupabaseData();

    if (isAdminAuthenticated) {
      await fetchAdminSupabaseData();
    }
  }, [fetchAdminSupabaseData, fetchPublicSupabaseData, isAdminAuthenticated]);

  const openOrderModal = useCallback((productId?: string) => {
    setPreselectedProductId(productId || null);
    setOrderDrawerOpen(true);
  }, []);

  const closeOrderModal = useCallback(() => {
    setOrderDrawerOpen(false);
  }, []);

  // ADMIN LOGIN
  const loginAdmin = useCallback(
    async (email?: string, password?: string) => {
      if (isDemoMode || !supabase) {
        setIsAdminAuthenticated(true);
        setAdminEmail('demo-admin@loopdrinkingwater.local');
        return { ok: true };
      }

      if (!email || !password) {
        return { ok: false, error: 'Email and password are required.' };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user) {
        return { ok: false, error: error?.message || 'Sign-in failed.' };
      }

      const { data: profile, error: profileErr } = await supabase
        .from('admin_profiles')
        .select('email')
        .eq('id', data.user.id)
        .maybeSingle();

      if (profileErr || !profile) {
        console.error('Admin profile lookup failed:', {
          userId: data.user.id,
          profileError: profileErr?.message,
          profileErrorCode: profileErr?.code,
        });

        await supabase.auth.signOut();

        return {
          ok: false,
          error: profileErr
            ? `Admin profile error: ${profileErr.message}`
            : 'Admin profile not found for this authenticated user.',
        };
      }

      setIsAdminAuthenticated(true);
      setAdminEmail(profile.email);

      await fetchAdminSupabaseData();

      return { ok: true };
    },
    [fetchAdminSupabaseData, isDemoMode]
  );

  const logoutAdmin = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }

    setIsAdminAuthenticated(false);
    setAdminEmail(null);
  }, []);

  const resetDemoData = useCallback(() => {
    if (!isDemoMode) return;

    const defaults = getDefaultDemoStore();

    setStore(defaults);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
  }, [isDemoMode]);

  // ORDER SUBMISSION
  const submitOrder = useCallback(
    async (input: OrderFormInput): Promise<SubmissionResult> => {
      const refCode = createRefCode('ORD');
      const totalCases = input.items.reduce((acc, item) => acc + item.quantity, 0);

      const hasAllPrices = input.items.every(
        (item) => typeof item.unit_price_bdt === 'number'
      );

      const estimatedTotal = hasAllPrices
        ? input.items.reduce(
            (acc, item) => acc + (item.unit_price_bdt || 0) * item.quantity,
            0
          )
        : null;

      const now = new Date().toISOString();

      const publicClient = supabasePublic ?? supabase;

      if (publicClient) {
        const { error } = await publicClient.from('orders').insert({
          reference_code: refCode,
          customer_name: input.customer_name,
          company_name: input.company_name || null,
          email: input.email,
          phone: input.phone,
          delivery_address: input.delivery_address,
          delivery_city: input.delivery_city,
          items: input.items,
          total_cases: totalCases,
          estimated_total_bdt: estimatedTotal,
          notes: input.notes || null,
          status: 'new',
          delivery_status: 'pending',
        });

        if (error) {
          return { ok: false, isDemo: false, error: error.message };
        }

        if (isAdminAuthenticated) {
          await fetchAdminSupabaseData();
        }

        return { ok: true, referenceCode: refCode, isDemo: false };
      }

      const newOrder: OrderRecord = {
        id: `ord-${Date.now()}`,
        reference_code: refCode,
        customer_name: input.customer_name,
        company_name: input.company_name,
        email: input.email,
        phone: input.phone,
        delivery_address: input.delivery_address,
        delivery_city: input.delivery_city,
        items: input.items,
        total_cases: totalCases,
        estimated_total_bdt: estimatedTotal,
        notes: input.notes,
        status: 'new',
        delivery_status: 'pending',
        internal_notes: '',
        created_at: now,
        updated_at: now,
      };

      persistDemoStore((prev) => {
        const existingCustomer = prev.customers.find(
          (c) => c.phone === input.phone || (c.email && c.email === input.email)
        );

        const nextCustomers = existingCustomer
          ? prev.customers
          : [
              {
                id: `cust-${Date.now()}`,
                name: input.customer_name,
                company_name: input.company_name,
                email: input.email,
                phone: input.phone,
                address: input.delivery_address,
                city: input.delivery_city,
                created_at: now,
              },
              ...prev.customers,
            ];

        return {
          ...prev,
          orders: [newOrder, ...prev.orders],
          customers: nextCustomers,
        };
      });

      return { ok: true, referenceCode: refCode, isDemo: true };
    },
    [fetchAdminSupabaseData, isAdminAuthenticated, persistDemoStore]
  );

  // CUSTOM LABEL REQUEST
  const submitCustomLabelRequest = useCallback(
    async (input: CustomLabelFormInput): Promise<SubmissionResult> => {
      const refCode = createRefCode('LBL');
      const now = new Date().toISOString();

      let logoUrl: string | undefined;
      let logoName: string | undefined;
      let designUrl: string | undefined;
      let designName: string | undefined;

      const publicClient = supabasePublic ?? supabase;

      if (publicClient) {
        if (input.logoFile) {
          const safeName = `${refCode}-logo-${Date.now()}-${input.logoFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

          const { data: upData, error: upErr } = await publicClient.storage
            .from('custom-labels')
            .upload(safeName, input.logoFile, { upsert: false });

          if (upErr) {
            return {
              ok: false,
              isDemo: false,
              error: `Logo upload failed: ${upErr.message}`,
            };
          }

          logoUrl = upData.path;
          logoName = input.logoFile.name;
        }

        if (input.designFile) {
          const safeName = `${refCode}-design-${Date.now()}-${input.designFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

          const { data: upData, error: upErr } = await publicClient.storage
            .from('custom-labels')
            .upload(safeName, input.designFile, { upsert: false });

          if (upErr) {
            return {
              ok: false,
              isDemo: false,
              error: `Label file upload failed: ${upErr.message}`,
            };
          }

          designUrl = upData.path;
          designName = input.designFile.name;
        }

        const { error } = await publicClient.from('custom_label_requests').insert({
          reference_code: refCode,
          customer_name: input.customer_name,
          business_name: input.business_name,
          email: input.email,
          phone: input.phone,
          bottle_size: input.bottle_size,
          quantity: input.quantity,
          event_or_business_type: input.event_or_business_type,
          delivery_location: input.delivery_location,
          required_delivery_date: input.required_delivery_date,
          logo_file_url: logoUrl || null,
          logo_file_name: logoName || null,
          label_design_url: designUrl || null,
          label_design_name: designName || null,
          additional_instructions: input.additional_instructions || '',
          status: 'new',
        });

        if (error) {
          return { ok: false, isDemo: false, error: error.message };
        }

        if (isAdminAuthenticated) {
          await fetchAdminSupabaseData();
        }

        return { ok: true, referenceCode: refCode, isDemo: false };
      }

      if (input.logoFile) {
        logoName = input.logoFile.name;

        if (input.logoFile.size <= 1_200_000) {
          logoUrl = await fileToSafeDataUrl(input.logoFile);
        }
      }

      if (input.designFile) {
        designName = input.designFile.name;

        if (input.designFile.size <= 1_200_000) {
          designUrl = await fileToSafeDataUrl(input.designFile);
        }
      }

      const newReq: CustomLabelRequest = {
        id: `lbl-${Date.now()}`,
        reference_code: refCode,
        customer_name: input.customer_name,
        business_name: input.business_name,
        email: input.email,
        phone: input.phone,
        bottle_size: input.bottle_size,
        quantity: input.quantity,
        event_or_business_type: input.event_or_business_type,
        delivery_location: input.delivery_location,
        required_delivery_date: input.required_delivery_date,
        logo_file_url: logoUrl,
        logo_file_name: logoName,
        label_design_url: designUrl,
        label_design_name: designName,
        additional_instructions: input.additional_instructions || '',
        status: 'new',
        internal_notes: '',
        created_at: now,
        updated_at: now,
      };

      persistDemoStore((prev) => ({
        ...prev,
        customLabelRequests: [newReq, ...prev.customLabelRequests],
      }));

      return { ok: true, referenceCode: refCode, isDemo: true };
    },
    [fetchAdminSupabaseData, isAdminAuthenticated, persistDemoStore]
  );

  // BULK INQUIRY
  const submitBulkInquiry = useCallback(
    async (input: BulkInquiryFormInput): Promise<SubmissionResult> => {
      const refCode = createRefCode('BLK');
      const now = new Date().toISOString();

      const publicClient = supabasePublic ?? supabase;

      if (publicClient) {
        const { error } = await publicClient.from('bulk_inquiries').insert({
          reference_code: refCode,
          contact_name: input.contact_name,
          organization_name: input.organization_name,
          email: input.email,
          phone: input.phone,
          product_selection: input.product_selection,
          quantity: input.quantity,
          delivery_location: input.delivery_location,
          preferred_delivery_date: input.preferred_delivery_date,
          special_instructions: input.special_instructions || '',
          status: 'new',
        });

        if (error) {
          return { ok: false, isDemo: false, error: error.message };
        }

        if (isAdminAuthenticated) {
          await fetchAdminSupabaseData();
        }

        return { ok: true, referenceCode: refCode, isDemo: false };
      }

      const newInquiry: BulkInquiry = {
        id: `blk-${Date.now()}`,
        reference_code: refCode,
        contact_name: input.contact_name,
        organization_name: input.organization_name,
        email: input.email,
        phone: input.phone,
        product_selection: input.product_selection,
        quantity: input.quantity,
        delivery_location: input.delivery_location,
        preferred_delivery_date: input.preferred_delivery_date,
        special_instructions: input.special_instructions || '',
        status: 'new',
        internal_notes: '',
        created_at: now,
        updated_at: now,
      };

      persistDemoStore((prev) => ({
        ...prev,
        bulkInquiries: [newInquiry, ...prev.bulkInquiries],
      }));

      return { ok: true, referenceCode: refCode, isDemo: true };
    },
    [fetchAdminSupabaseData, isAdminAuthenticated, persistDemoStore]
  );

  // CONTACT MESSAGE
  const submitContactMessage = useCallback(
    async (input: ContactFormInput): Promise<SubmissionResult> => {
      const now = new Date().toISOString();

      const publicClient = supabasePublic ?? supabase;

      if (publicClient) {
        const { error } = await publicClient.from('contact_messages').insert({
          name: input.name,
          company: input.company || null,
          email: input.email,
          phone: input.phone,
          inquiry_type: input.inquiry_type,
          message: input.message,
          status: 'unread',
        });

        if (error) {
          return { ok: false, isDemo: false, error: error.message };
        }

        if (isAdminAuthenticated) {
          await fetchAdminSupabaseData();
        }

        return { ok: true, isDemo: false };
      }

      const msg: ContactMessage = {
        id: `msg-${Date.now()}`,
        name: input.name,
        company: input.company,
        email: input.email,
        phone: input.phone,
        inquiry_type: input.inquiry_type,
        message: input.message,
        status: 'unread',
        created_at: now,
      };

      persistDemoStore((prev) => ({
        ...prev,
        contactMessages: [msg, ...prev.contactMessages],
      }));

      return { ok: true, isDemo: true };
    },
    [fetchAdminSupabaseData, isAdminAuthenticated, persistDemoStore]
  );

  // NEWSLETTER
  const subscribeNewsletter = useCallback(
    async (email: string) => {
      const cleanEmail = email.trim().toLowerCase();
      const publicClient = supabasePublic ?? supabase;

      if (publicClient) {
        const { error } = await publicClient
          .from('newsletter_subscribers')
          .insert({ email: cleanEmail });

        if (error) {
          if (error.code === '23505') {
            return {
              ok: false,
              isDemo: false,
              error: 'This email is already subscribed.',
            };
          }
          return { ok: false, isDemo: false, error: error.message };
        }

        if (isAdminAuthenticated) {
          await fetchAdminSupabaseData();
        }

        return { ok: true, isDemo: false };
      }

      const now = new Date().toISOString();
      persistDemoStore((prev) => {
        const exists = prev.newsletterSubscribers.some(
          (s) => s.email.toLowerCase() === cleanEmail
        );
        if (exists) return prev;
        return {
          ...prev,
          newsletterSubscribers: [
            { id: `sub-${Date.now()}`, email: cleanEmail, created_at: now },
            ...prev.newsletterSubscribers,
          ],
        };
      });

      return { ok: true, isDemo: true };
    },
    [fetchAdminSupabaseData, isAdminAuthenticated, persistDemoStore]
  );

  // PRODUCTS
  const upsertProduct = useCallback(
    async (product: Omit<Product, 'id'> & { id?: string }) => {
      if (supabase) {
        const payload = {
          ...product,
          updated_at: new Date().toISOString(),
        };

        const { error } = await runAdminMutation(async (client) =>
          product.id
            ? await client.from('products').update(payload).eq('id', product.id)
            : await client.from('products').insert(payload)
        );

        if (error) return { ok: false, error: error.message };

        await fetchPublicSupabaseData();

        return { ok: true };
      }

      persistDemoStore((prev) => {
        if (product.id) {
          return {
            ...prev,
            products: prev.products.map((p) =>
              p.id === product.id ? ({ ...p, ...product } as Product) : p
            ),
          };
        }

        const created: Product = {
          ...product,
          id: `prod-${Date.now()}`,
        };

        return {
          ...prev,
          products: [...prev.products, created],
        };
      });

      return { ok: true };
    },
    [fetchPublicSupabaseData, persistDemoStore, runAdminMutation]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      if (supabase) {
        const { error } = await runAdminMutation(async (client) =>
          await client.from('products').delete().eq('id', id)
        );

        if (error) return { ok: false, error: error.message };

        await fetchPublicSupabaseData();

        return { ok: true };
      }

      persistDemoStore((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
      }));

      return { ok: true };
    },
    [fetchPublicSupabaseData, persistDemoStore, runAdminMutation]
  );

  // ORDER UPDATE
  const updateOrder = useCallback(
    async (
      id: string,
      patch: Partial<Pick<OrderRecord, 'status' | 'delivery_status' | 'internal_notes'>>
    ) => {
      if (supabase) {
        const { error } = await runAdminMutation(async (client) =>
          await client
            .from('orders')
            .update({ ...patch, updated_at: new Date().toISOString() })
            .eq('id', id)
        );

        if (error) return { ok: false, error: error.message };

        await fetchAdminSupabaseData();

        return { ok: true };
      }

      persistDemoStore((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === id
            ? { ...o, ...patch, updated_at: new Date().toISOString() }
            : o
        ),
      }));

      return { ok: true };
    },
    [fetchAdminSupabaseData, persistDemoStore, runAdminMutation]
  );

  // CUSTOM LABEL UPDATE
  const updateCustomLabelRequest = useCallback(
    async (
      id: string,
      patch: Partial<Pick<CustomLabelRequest, 'status' | 'internal_notes'>>
    ) => {
      if (supabase) {
        const { error } = await runAdminMutation(async (client) =>
          await client
            .from('custom_label_requests')
            .update({ ...patch, updated_at: new Date().toISOString() })
            .eq('id', id)
        );

        if (error) return { ok: false, error: error.message };

        await fetchAdminSupabaseData();

        return { ok: true };
      }

      persistDemoStore((prev) => ({
        ...prev,
        customLabelRequests: prev.customLabelRequests.map((r) =>
          r.id === id
            ? { ...r, ...patch, updated_at: new Date().toISOString() }
            : r
        ),
      }));

      return { ok: true };
    },
    [fetchAdminSupabaseData, persistDemoStore, runAdminMutation]
  );

  // BULK INQUIRY UPDATE
  const updateBulkInquiry = useCallback(
    async (
      id: string,
      patch: Partial<Pick<BulkInquiry, 'status' | 'internal_notes'>>
    ) => {
      if (supabase) {
        const { error } = await runAdminMutation(async (client) =>
          await client
            .from('bulk_inquiries')
            .update({ ...patch, updated_at: new Date().toISOString() })
            .eq('id', id)
        );

        if (error) return { ok: false, error: error.message };

        await fetchAdminSupabaseData();

        return { ok: true };
      }

      persistDemoStore((prev) => ({
        ...prev,
        bulkInquiries: prev.bulkInquiries.map((b) =>
          b.id === id
            ? { ...b, ...patch, updated_at: new Date().toISOString() }
            : b
        ),
      }));

      return { ok: true };
    },
    [fetchAdminSupabaseData, persistDemoStore, runAdminMutation]
  );

  // CONTACT MESSAGE UPDATE
  const updateContactMessage = useCallback(
    async (id: string, status: ContactMessage['status']) => {
      if (supabase) {
        const { error } = await runAdminMutation(async (client) =>
          await client
            .from('contact_messages')
            .update({ status })
            .eq('id', id)
        );

        if (error) return { ok: false, error: error.message };

        await fetchAdminSupabaseData();

        return { ok: true };
      }

      persistDemoStore((prev) => ({
        ...prev,
        contactMessages: prev.contactMessages.map((m) =>
          m.id === id ? { ...m, status } : m
        ),
      }));

      return { ok: true };
    },
    [fetchAdminSupabaseData, persistDemoStore, runAdminMutation]
  );

  // NEWS
  const upsertNews = useCallback(
    async (article: Omit<NewsArticle, 'id'> & { id?: string }) => {
      if (supabase) {
        const { error } = await runAdminMutation(async (client) =>
          article.id
            ? await client.from('news').update(article).eq('id', article.id)
            : await client.from('news').insert(article)
        );

        if (error) return { ok: false, error: error.message };

        await fetchPublicSupabaseData();

        return { ok: true };
      }

      persistDemoStore((prev) => {
        if (article.id) {
          return {
            ...prev,
            news: prev.news.map((n) =>
              n.id === article.id
                ? ({ ...n, ...article } as NewsArticle)
                : n
            ),
          };
        }

        return {
          ...prev,
          news: [{ ...article, id: `news-${Date.now()}` }, ...prev.news],
        };
      });

      return { ok: true };
    },
    [fetchPublicSupabaseData, persistDemoStore, runAdminMutation]
  );

  const deleteNews = useCallback(
    async (id: string) => {
      if (supabase) {
        const { error } = await runAdminMutation(async (client) =>
          await client.from('news').delete().eq('id', id)
        );

        if (error) return { ok: false, error: error.message };

        await fetchPublicSupabaseData();

        return { ok: true };
      }

      persistDemoStore((prev) => ({
        ...prev,
        news: prev.news.filter((n) => n.id !== id),
      }));

      return { ok: true };
    },
    [fetchPublicSupabaseData, persistDemoStore, runAdminMutation]
  );

  // FAQ
  const upsertFaq = useCallback(
    async (faq: Omit<FaqItem, 'id'> & { id?: string }) => {
      if (supabase) {
        const { error } = await runAdminMutation(async (client) =>
          faq.id
            ? await client.from('faqs').update(faq).eq('id', faq.id)
            : await client.from('faqs').insert(faq)
        );

        if (error) return { ok: false, error: error.message };

        await fetchPublicSupabaseData();

        return { ok: true };
      }

      persistDemoStore((prev) => {
        if (faq.id) {
          return {
            ...prev,
            faqs: prev.faqs.map((f) =>
              f.id === faq.id ? ({ ...f, ...faq } as FaqItem) : f
            ),
          };
        }

        return {
          ...prev,
          faqs: [...prev.faqs, { ...faq, id: `faq-${Date.now()}` }],
        };
      });

      return { ok: true };
    },
    [fetchPublicSupabaseData, persistDemoStore, runAdminMutation]
  );

  const deleteFaq = useCallback(
    async (id: string) => {
      if (supabase) {
        const { error } = await runAdminMutation(async (client) =>
          await client.from('faqs').delete().eq('id', id)
        );

        if (error) return { ok: false, error: error.message };

        await fetchPublicSupabaseData();

        return { ok: true };
      }

      persistDemoStore((prev) => ({
        ...prev,
        faqs: prev.faqs.filter((f) => f.id !== id),
      }));

      return { ok: true };
    },
    [fetchPublicSupabaseData, persistDemoStore, runAdminMutation]
  );

  // GALLERY
  const upsertGalleryItem = useCallback(
    async (item: Omit<GalleryItem, 'id'> & { id?: string }) => {
      if (supabase) {
        const { error } = await runAdminMutation(async (client) =>
          item.id
            ? await client.from('gallery').update(item).eq('id', item.id)
            : await client.from('gallery').insert(item)
        );

        if (error) return { ok: false, error: error.message };

        await fetchPublicSupabaseData();

        return { ok: true };
      }

      persistDemoStore((prev) => {
        if (item.id) {
          return {
            ...prev,
            gallery: prev.gallery.map((g) =>
              g.id === item.id ? ({ ...g, ...item } as GalleryItem) : g
            ),
          };
        }

        return {
          ...prev,
          gallery: [...prev.gallery, { ...item, id: `gal-${Date.now()}` }],
        };
      });

      return { ok: true };
    },
    [fetchPublicSupabaseData, persistDemoStore, runAdminMutation]
  );

  const deleteGalleryItem = useCallback(
    async (id: string) => {
      if (supabase) {
        const { error } = await runAdminMutation(async (client) =>
          await client.from('gallery').delete().eq('id', id)
        );

        if (error) return { ok: false, error: error.message };

        await fetchPublicSupabaseData();

        return { ok: true };
      }

      persistDemoStore((prev) => ({
        ...prev,
        gallery: prev.gallery.filter((g) => g.id !== id),
      }));

      return { ok: true };
    },
    [fetchPublicSupabaseData, persistDemoStore, runAdminMutation]
  );

  // CERTIFICATES
  const upsertCertificate = useCallback(
    async (cert: Omit<CertificateItem, 'id' | 'updated_at'> & { id?: string }) => {
      const updated_at = new Date().toISOString().slice(0, 10);

      if (supabase) {
        const payload = {
          ...cert,
          updated_at: new Date().toISOString(),
        };

        if (cert.id) {
          const { error } = await runAdminMutation(async (client) =>
            await client.from('certificates').update(payload).eq('id', cert.id!)
          );

          if (error) return { ok: false, error: error.message };

          await fetchPublicSupabaseData();
          return { ok: true, id: cert.id };
        }

        const { data, error } = await runAdminMutation(async (client) =>
          await client.from('certificates').insert(payload).select('id').single()
        );

        if (error) return { ok: false, error: error.message };

        await fetchPublicSupabaseData();

        return { ok: true, id: (data as { id?: string } | null)?.id };
      }

      const targetId = cert.id || `cert-${Date.now()}`;

      persistDemoStore((prev) => {
        if (cert.id) {
          return {
            ...prev,
            certificates: prev.certificates.map((c) =>
              c.id === cert.id
                ? ({ ...c, ...cert, updated_at } as CertificateItem)
                : c
            ),
          };
        }

        return {
          ...prev,
          certificates: [
            { ...cert, id: targetId, updated_at },
            ...prev.certificates,
          ],
        };
      });

      return { ok: true, id: targetId };
    },
    [fetchPublicSupabaseData, persistDemoStore, runAdminMutation]
  );

  const deleteCertificate = useCallback(
    async (id: string) => {
      if (supabase) {
        const { error } = await runAdminMutation(async (client) =>
          await client
            .from('certificates')
            .delete()
            .eq('id', id)
        );

        if (error) return { ok: false, error: error.message };

        await fetchPublicSupabaseData();

        return { ok: true };
      }

      persistDemoStore((prev) => ({
        ...prev,
        certificates: prev.certificates.filter((c) => c.id !== id),
      }));

      return { ok: true };
    },
    [fetchPublicSupabaseData, persistDemoStore, runAdminMutation]
  );

  // SITE SETTINGS
  const updateSiteSettings = useCallback(
    async (next: SiteSettings) => {
      if (supabase) {
        const { error } = await runAdminMutation(async (client) =>
          await client.from('site_settings').upsert({
            key: 'default',
            data: next,
            updated_at: new Date().toISOString(),
          })
        );

        if (error) return { ok: false, error: error.message };

        await fetchPublicSupabaseData();

        return { ok: true };
      }

      persistDemoStore((prev) => ({
        ...prev,
        siteSettings: next,
      }));

      return { ok: true };
    },
    [fetchPublicSupabaseData, persistDemoStore, runAdminMutation]
  );

  // MEDIA UPLOAD
  const uploadAdminMedia = useCallback(async (file: File, folder: string) => {
    if (supabase) {
      const safeName = `${folder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const inferredContentType =
        file.type ||
        (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : undefined);

      const { error } = await runAdminMutation(async (client) =>
        await client.storage
          .from('loop-media')
          .upload(safeName, file, {
            upsert: true,
            ...(inferredContentType ? { contentType: inferredContentType } : {}),
          })
      );

      if (error) {
        return { ok: false, error: error.message };
      }

      const { data } = supabase.storage
        .from('loop-media')
        .getPublicUrl(safeName);

      return { ok: true, url: data.publicUrl };
    }

    if (file.size > 1_500_000) {
      return {
        ok: false,
        error: 'In Demo Mode, uploaded preview files must be under 1.5 MB.',
      };
    }

    const dataUrl = await fileToSafeDataUrl(file);

    return { ok: true, url: dataUrl };
  }, [runAdminMutation]);

  // PRIVATE CUSTOM LABEL FILE URL
  const getSignedCustomLabelUrl = useCallback(async (pathOrUrl: string) => {
    if (!pathOrUrl) return null;

    if (pathOrUrl.startsWith('data:') || pathOrUrl.startsWith('http')) {
      return pathOrUrl;
    }

    if (supabase) {
      const { data, error } = await supabase.storage
        .from('custom-labels')
        .createSignedUrl(pathOrUrl, 300);

      if (error) return null;

      return data.signedUrl;
    }

    return null;
  }, []);

  return (
    <LoopContext.Provider
      value={{
        isDemoMode,
        isLoading,
        isInitialLoading: isSupabaseConfigured && !hasHydratedPublicData,
        products: store.products,
        orders: store.orders,
        customLabelRequests: store.customLabelRequests,
        bulkInquiries: store.bulkInquiries,
        contactMessages: store.contactMessages,
        customers: store.customers,
        news: store.news,
        faqs: store.faqs,
        gallery: store.gallery,
        certificates: store.certificates,
        siteSettings: store.siteSettings,
        newsletterSubscribers: store.newsletterSubscribers,
        isAdminAuthenticated,
        adminEmail,
        orderDrawerOpen,
        preselectedProductId,
        openOrderModal,
        closeOrderModal,
        loginAdmin,
        logoutAdmin,
        refreshData,
        resetDemoData,
        submitOrder,
        submitCustomLabelRequest,
        submitBulkInquiry,
        submitContactMessage,
        subscribeNewsletter,
        upsertProduct,
        deleteProduct,
        updateOrder,
        updateCustomLabelRequest,
        updateBulkInquiry,
        updateContactMessage,
        upsertNews,
        deleteNews,
        upsertFaq,
        deleteFaq,
        upsertGalleryItem,
        deleteGalleryItem,
        upsertCertificate,
        deleteCertificate,
        updateSiteSettings,
        uploadAdminMedia,
        getSignedCustomLabelUrl,
      }}
    >
      {children}
    </LoopContext.Provider>
  );
};

export function useLoop() {
  const ctx = useContext(LoopContext);

  if (!ctx) {
    throw new Error('useLoop must be used inside LoopProvider');
  }

  return ctx;
}
