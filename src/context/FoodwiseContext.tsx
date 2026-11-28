import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AppNotification,
  ChatMessage,
  ChatSession,
  CommunityFoodRequest,
  CropListing,
  DonationStatus,
  FoodwiseWorkspaceState,
  ImpactActivity,
  InventoryItem,
  InventoryStatus,
  Language,
  MealPlanDay,
  NgoOrganization,
  PriceEntry,
  SurplusListing,
  UnitType,
  UserProfile,
  VendorPurchaseRequest,
} from '../types';
import { loadWorkspaceFromIdb, loadWorkspaceSync, saveWorkspace } from '../services/storage';
import { fetchBackendHealth, syncToCloud, type BackendHealth } from '../services/api';
import { estimateWeightKg, getDaysUntilExpiry } from '../utils/expiry';
import { getT, type TranslationSchema } from '../translations';

function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

interface FoodwiseContextValue {
  state: FoodwiseWorkspaceState;
  language: Language;
  t: TranslationSchema;
  health: BackendHealth;
  onboardingOpen: boolean;
  setOnboardingOpen: (open: boolean) => void;
  voiceOpen: boolean;
  setVoiceOpen: (open: boolean) => void;
  setLanguage: (lang: Language) => void;
  saveProfile: (profile: UserProfile) => void;
  addInventoryItems: (items: Omit<InventoryItem, 'id' | 'status' | 'createdAt' | 'updatedAt'>[]) => InventoryItem[];
  updateInventoryItem: (id: string, patch: Partial<InventoryItem>) => void;
  changeInventoryStatus: (id: string, status: InventoryStatus) => void;
  deleteInventoryItem: (id: string) => void;
  deductInventoryByName: (names: string[], reason: 'cooked_recipe' | 'used_before_expiry') => void;
  addSurplusListing: (listing: Omit<SurplusListing, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => SurplusListing;
  requestSurplusListing: (id: string, requesterName: string) => void;
  advanceSurplusStatus: (id: string, nextStatus: DonationStatus) => void;
  addCropListing: (crop: Omit<CropListing, 'id' | 'status' | 'requests' | 'createdAt' | 'updatedAt'>) => CropListing;
  submitVendorRequest: (cropId: string, req: Omit<VendorPurchaseRequest, 'id' | 'status' | 'createdAt'>) => void;
  respondVendorRequest: (cropId: string, requestId: string, accept: boolean) => void;
  completeCropListing: (cropId: string) => void;
  addNgo: (ngo: Omit<NgoOrganization, 'id'>) => void;
  addCommunityRequest: (req: Omit<CommunityFoodRequest, 'id' | 'status' | 'createdAt'>) => void;
  respondCommunityRequest: (id: string, responderName: string, note: string) => void;
  updateCommunityRequestStatus: (id: string, status: CommunityFoodRequest['status']) => void;
  addPriceEntry: (entry: Omit<PriceEntry, 'id' | 'updatedAt'>) => void;
  setMealPlan: (days: MealPlanDay[]) => void;
  confirmMealIngredientsUsed: (dayKey: MealPlanDay['dayKey'], slotKey: 'breakfast' | 'lunch' | 'dinner') => void;
  allNotifications: AppNotification[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  activeChatSession: ChatSession | null;
  startNewChatSession: () => ChatSession;
  selectChatSession: (id: string) => void;
  deleteChatSession: (id: string) => void;
  appendChatMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => ChatMessage;
  markChatActionConfirmed: (messageId: string) => void;
  triggerCloudSync: () => Promise<void>;
}

const FoodwiseContext = createContext<FoodwiseContextValue | null>(null);

export const FoodwiseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<FoodwiseWorkspaceState>(() => loadWorkspaceSync());
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [health, setHealth] = useState<BackendHealth>({
    ok: false,
    geminiConfigured: false,
    sarvamConfigured: false,
    supabaseConfigured: false,
    mode: 'local',
  });

  useEffect(() => {
    loadWorkspaceFromIdb().then((idbState) => {
      if (idbState) {
        setState((prev) => (prev.inventory.length === 0 && idbState.inventory.length > 0 ? idbState : prev));
      }
    });
    fetchBackendHealth().then(setHealth);
  }, []);

  useEffect(() => {
    saveWorkspace(state);
  }, [state]);

  const language: Language = state.profile?.language || 'en';
  const t = useMemo(() => getT(language), [language]);

  const pushActivityNotification = useCallback(
    (
      prev: FoodwiseWorkspaceState,
      kind: AppNotification['kind'],
      title: string,
      body: string,
      route: string
    ): AppNotification[] => {
      const note: AppNotification = {
        id: uid('notif'),
        kind,
        title,
        body,
        route,
        createdAt: new Date().toISOString(),
        read: false,
      };
      return [note, ...prev.notifications].slice(0, 60);
    },
    []
  );

  const setLanguage = useCallback((lang: Language) => {
    setState((prev) => ({
      ...prev,
      profile: prev.profile
        ? { ...prev.profile, language: lang }
        : { name: '', role: 'household', language: lang, onboardedAt: '' },
    }));
  }, []);

  const saveProfile = useCallback((profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
    setOnboardingOpen(false);
  }, []);

  const addInventoryItems = useCallback(
    (items: Omit<InventoryItem, 'id' | 'status' | 'createdAt' | 'updatedAt'>[]): InventoryItem[] => {
      const now = new Date().toISOString();
      const created: InventoryItem[] = items.map((item) => ({
        ...item,
        id: uid('inv'),
        status: 'active',
        createdAt: now,
        updatedAt: now,
      }));
      setState((prev) => {
        const lang = prev.profile?.language || 'en';
        const title =
          lang === 'kn'
            ? 'ಆಹಾರ ಪಟ್ಟಿ ನವೀಕರಿಸಲಾಗಿದೆ'
            : lang === 'hi'
              ? 'खाद्य सूची अपडेट हुई'
              : 'Inventory Updated';
        const body =
          lang === 'kn'
            ? `${created.map((c) => `${c.name} (${c.quantity} ${c.unit})`).join(', ')} ಸೇರಿಸಲಾಗಿದೆ.`
            : lang === 'hi'
              ? `${created.map((c) => `${c.name} (${c.quantity} ${c.unit})`).join(', ')} जोड़ा गया।`
              : `Added ${created.map((c) => `${c.name} (${c.quantity} ${c.unit})`).join(', ')}.`;
        return {
          ...prev,
          inventory: [...created, ...prev.inventory],
          notifications: pushActivityNotification(prev, 'inventory_update', title, body, '/inventory'),
        };
      });
      return created;
    },
    [pushActivityNotification]
  );

  const updateInventoryItem = useCallback((id: string, patch: Partial<InventoryItem>) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((it) => (it.id === id ? { ...it, ...patch, updatedAt: new Date().toISOString() } : it)),
    }));
  }, []);

  const changeInventoryStatus = useCallback((id: string, status: InventoryStatus) => {
    setState((prev) => {
      const target = prev.inventory.find((i) => i.id === id);
      if (!target) return prev;
      const now = new Date().toISOString();
      const daysLeft = getDaysUntilExpiry(target.expiryDate);
      const nextImpact: ImpactActivity[] = [...prev.impactActivities];

      if (status === 'used') {
        nextImpact.unshift({
          id: uid('imp'),
          type: 'used_before_expiry',
          itemName: target.name,
          quantity: target.quantity,
          unit: target.unit,
          estimatedKg: estimateWeightKg(target.quantity, target.unit),
          date: now,
        });
      } else if (status === 'donated') {
        nextImpact.unshift({
          id: uid('imp'),
          type: 'donated_surplus',
          itemName: target.name,
          quantity: target.quantity,
          unit: target.unit,
          estimatedKg: estimateWeightKg(target.quantity, target.unit),
          date: now,
        });
      } else if (status === 'discarded') {
        nextImpact.unshift({
          id: uid('imp'),
          type: 'discarded',
          itemName: target.name,
          quantity: target.quantity,
          unit: target.unit,
          estimatedKg: estimateWeightKg(target.quantity, target.unit),
          date: now,
        });
      }
      void daysLeft;

      return {
        ...prev,
        inventory: prev.inventory.map((it) => (it.id === id ? { ...it, status, updatedAt: now } : it)),
        impactActivities: nextImpact,
      };
    });
  }, []);

  const deleteInventoryItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((i) => i.id !== id),
    }));
  }, []);

  const deductInventoryByName = useCallback(
    (names: string[], reason: 'cooked_recipe' | 'used_before_expiry') => {
      const lowerTargets = names.map((n) => n.toLowerCase());
      setState((prev) => {
        const now = new Date().toISOString();
        const addedImpact: ImpactActivity[] = [];
        const updatedInventory = prev.inventory.map((item) => {
          if (item.status !== 'active') return item;
          const matches = lowerTargets.some(
            (target) => item.name.toLowerCase().includes(target) || target.includes(item.name.toLowerCase())
          );
          if (!matches) return item;

          const deduct = Math.min(item.quantity, Math.max(0.25, Number((item.quantity * 0.5).toFixed(2))));
          const remaining = Number((item.quantity - deduct).toFixed(2));
          addedImpact.push({
            id: uid('imp'),
            type: reason,
            itemName: item.name,
            quantity: deduct,
            unit: item.unit,
            estimatedKg: estimateWeightKg(deduct, item.unit),
            date: now,
          });
          if (remaining <= 0) {
            return { ...item, quantity: 0, status: 'used' as const, updatedAt: now };
          }
          return { ...item, quantity: remaining, updatedAt: now };
        });

        return {
          ...prev,
          inventory: updatedInventory,
          impactActivities: [...addedImpact, ...prev.impactActivities],
        };
      });
    },
    []
  );

  const addSurplusListing = useCallback(
    (listing: Omit<SurplusListing, 'id' | 'status' | 'createdAt' | 'updatedAt'>): SurplusListing => {
      const now = new Date().toISOString();
      const created: SurplusListing = {
        ...listing,
        id: uid('sur'),
        status: 'Available',
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => {
        const lang = prev.profile?.language || 'en';
        const title =
          lang === 'kn' ? 'ಹೊಸ ಹೆಚ್ಚುವರಿ ಆಹಾರ ಲಭ್ಯ' : lang === 'hi' ? 'नया अतिरिक्त भोजन उपलब्ध' : 'Surplus Food Available';
        const body = `${created.foodName} (${created.quantity} ${created.unit}) — ${created.pickupLocation}`;
        return {
          ...prev,
          surplusListings: [created, ...prev.surplusListings],
          notifications: pushActivityNotification(prev, 'surplus_available', title, body, '/rescue'),
        };
      });
      return created;
    },
    [pushActivityNotification]
  );

  const requestSurplusListing = useCallback(
    (id: string, requesterName: string) => {
      setState((prev) => {
        const target = prev.surplusListings.find((s) => s.id === id);
        if (!target) return prev;
        const lang = prev.profile?.language || 'en';
        const title =
          lang === 'kn' ? 'ದಾನ ವಿನಂತಿ ಬಂದಿದೆ' : lang === 'hi' ? 'दान अनुरोध प्राप्त हुआ' : 'Donation Request Received';
        const body = `${requesterName} requested ${target.foodName} (${target.quantity} ${target.unit}).`;
        return {
          ...prev,
          surplusListings: prev.surplusListings.map((s) =>
            s.id === id ? { ...s, status: 'Requested', requesterName, updatedAt: new Date().toISOString() } : s
          ),
          notifications: pushActivityNotification(prev, 'donation_request', title, body, '/rescue'),
        };
      });
    },
    [pushActivityNotification]
  );

  const advanceSurplusStatus = useCallback((id: string, nextStatus: DonationStatus) => {
    setState((prev) => {
      const target = prev.surplusListings.find((s) => s.id === id);
      if (!target) return prev;
      const now = new Date().toISOString();
      const nextImpact = [...prev.impactActivities];
      let nextInventory = prev.inventory;

      if (nextStatus === 'Completed' && target.status !== 'Completed') {
        nextImpact.unshift({
          id: uid('imp'),
          type: 'donated_surplus',
          itemName: target.foodName,
          quantity: target.quantity,
          unit: target.unit,
          estimatedKg: estimateWeightKg(target.quantity, target.unit),
          date: now,
        });
        if (target.linkedInventoryId) {
          nextInventory = prev.inventory.map((inv) =>
            inv.id === target.linkedInventoryId ? { ...inv, status: 'donated', updatedAt: now } : inv
          );
        }
      }

      return {
        ...prev,
        inventory: nextInventory,
        surplusListings: prev.surplusListings.map((s) =>
          s.id === id ? { ...s, status: nextStatus, updatedAt: now } : s
        ),
        impactActivities: nextImpact,
      };
    });
  }, []);

  const addCropListing = useCallback(
    (crop: Omit<CropListing, 'id' | 'status' | 'requests' | 'createdAt' | 'updatedAt'>): CropListing => {
      const now = new Date().toISOString();
      const created: CropListing = {
        ...crop,
        id: uid('crop'),
        status: 'Available',
        requests: [],
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => {
        const lang = prev.profile?.language || 'en';
        const title =
          lang === 'kn' ? 'ರೈತ ಬೆಳೆ ಪಟ್ಟಿ ಪ್ರಕಟವಾಗಿದೆ' : lang === 'hi' ? 'फसल सूची प्रकाशित हुई' : 'Farmer Crop Listing Added';
        const body = `${created.cropName} (${created.quantity} ${created.unit}) @ ₹${created.expectedPrice}/${created.unit} — ${created.village}, ${created.district}`;
        const autoPrice: PriceEntry = {
          id: uid('prc'),
          productName: created.cropName,
          marketOrVendor: `${created.farmerName || 'Farmer'} (${created.village})`,
          price: created.expectedPrice,
          unit: created.unit,
          location: `${created.village}, ${created.district}`,
          updatedAt: now,
          sourceType: 'farmer_listing',
        };
        return {
          ...prev,
          cropListings: [created, ...prev.cropListings],
          priceEntries: [autoPrice, ...prev.priceEntries],
          notifications: pushActivityNotification(prev, 'farmer_listing', title, body, '/farmer-connect'),
        };
      });
      return created;
    },
    [pushActivityNotification]
  );

  const submitVendorRequest = useCallback(
    (cropId: string, req: Omit<VendorPurchaseRequest, 'id' | 'status' | 'createdAt'>) => {
      const now = new Date().toISOString();
      const newReq: VendorPurchaseRequest = { ...req, id: uid('vreq'), status: 'Pending', createdAt: now };
      setState((prev) => ({
        ...prev,
        cropListings: prev.cropListings.map((c) =>
          c.id === cropId
            ? {
                ...c,
                status: c.status === 'Available' ? 'Requested' : c.status,
                requests: [newReq, ...c.requests],
                updatedAt: now,
              }
            : c
        ),
      }));
    },
    []
  );

  const respondVendorRequest = useCallback((cropId: string, requestId: string, accept: boolean) => {
    setState((prev) => ({
      ...prev,
      cropListings: prev.cropListings.map((c) => {
        if (c.id !== cropId) return c;
        return {
          ...c,
          status: accept ? 'Accepted' : c.status,
          requests: c.requests.map((r) => (r.id === requestId ? { ...r, status: accept ? 'Accepted' : 'Declined' } : r)),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  }, []);

  const completeCropListing = useCallback((cropId: string) => {
    setState((prev) => {
      const target = prev.cropListings.find((c) => c.id === cropId);
      if (!target || target.status === 'Completed') return prev;
      const now = new Date().toISOString();
      const rescued: ImpactActivity = {
        id: uid('imp'),
        type: 'rescued_crop',
        itemName: target.cropName,
        quantity: target.quantity,
        unit: target.unit,
        estimatedKg: estimateWeightKg(target.quantity, target.unit),
        date: now,
      };
      return {
        ...prev,
        cropListings: prev.cropListings.map((c) => (c.id === cropId ? { ...c, status: 'Completed', updatedAt: now } : c)),
        impactActivities: [rescued, ...prev.impactActivities],
      };
    });
  }, []);

  const addNgo = useCallback((ngo: Omit<NgoOrganization, 'id'>) => {
    setState((prev) => ({
      ...prev,
      ngos: [{ ...ngo, id: uid('ngo') }, ...prev.ngos],
    }));
  }, []);

  const addCommunityRequest = useCallback(
    (req: Omit<CommunityFoodRequest, 'id' | 'status' | 'createdAt'>) => {
      const now = new Date().toISOString();
      const created: CommunityFoodRequest = { ...req, id: uid('creq'), status: 'Open', createdAt: now };
      setState((prev) => {
        const lang = prev.profile?.language || 'en';
        const title =
          lang === 'kn' ? 'ಸಮುದಾಯ ಆಹಾರ ವಿನಂತಿ' : lang === 'hi' ? 'सामुदायिक भोजन अनुरोध' : 'New Community Food Request';
        const body = `${created.organizationName} needs ${created.quantity} ${created.unit} ${created.foodNeeded} (${created.location})`;
        return {
          ...prev,
          communityRequests: [created, ...prev.communityRequests],
          notifications: pushActivityNotification(prev, 'community_request', title, body, '/community-requests'),
        };
      });
    },
    [pushActivityNotification]
  );

  const respondCommunityRequest = useCallback((id: string, responderName: string, note: string) => {
    setState((prev) => ({
      ...prev,
      communityRequests: prev.communityRequests.map((r) =>
        r.id === id ? { ...r, status: 'Offered', responderName, responseNote: note } : r
      ),
    }));
  }, []);

  const updateCommunityRequestStatus = useCallback((id: string, status: CommunityFoodRequest['status']) => {
    setState((prev) => {
      const target = prev.communityRequests.find((r) => r.id === id);
      const nextImpact = [...prev.impactActivities];
      if (target && status === 'Fulfilled' && target.status !== 'Fulfilled') {
        nextImpact.unshift({
          id: uid('imp'),
          type: 'donated_surplus',
          itemName: target.foodNeeded,
          quantity: target.quantity,
          unit: target.unit,
          estimatedKg: estimateWeightKg(target.quantity, target.unit),
          date: new Date().toISOString(),
        });
      }
      return {
        ...prev,
        communityRequests: prev.communityRequests.map((r) => (r.id === id ? { ...r, status } : r)),
        impactActivities: nextImpact,
      };
    });
  }, []);

  const addPriceEntry = useCallback((entry: Omit<PriceEntry, 'id' | 'updatedAt'>) => {
    setState((prev) => ({
      ...prev,
      priceEntries: [{ ...entry, id: uid('prc'), updatedAt: new Date().toISOString() }, ...prev.priceEntries],
    }));
  }, []);

  const setMealPlan = useCallback((days: MealPlanDay[]) => {
    setState((prev) => ({ ...prev, mealPlan: days }));
  }, []);

  const confirmMealIngredientsUsed = useCallback(
    (dayKey: MealPlanDay['dayKey'], slotKey: 'breakfast' | 'lunch' | 'dinner') => {
      const day = state.mealPlan.find((d) => d.dayKey === dayKey);
      if (!day) return;
      const slot = day[slotKey];
      if (slot.ingredientsUsedConfirmed) return;
      if (slot.availableIngredients.length > 0) {
        deductInventoryByName(slot.availableIngredients, 'used_before_expiry');
      }
      setState((prev) => ({
        ...prev,
        mealPlan: prev.mealPlan.map((d) =>
          d.dayKey === dayKey ? { ...d, [slotKey]: { ...d[slotKey], ingredientsUsedConfirmed: true } } : d
        ),
      }));
    },
    [state.mealPlan, deductInventoryByName]
  );

  // Derive real expiry notifications directly from actual active inventory dates!
  const allNotifications = useMemo<AppNotification[]>(() => {
    const readSet = new Set(state.readNotificationIds);
    const derivedExpiry: AppNotification[] = [];

    for (const item of state.inventory) {
      if (item.status !== 'active') continue;
      const days = getDaysUntilExpiry(item.expiryDate);
      if (days === 0) {
        const id = `exp-today-${item.id}-${item.expiryDate}`;
        derivedExpiry.push({
          id,
          kind: 'use_today',
          title:
            language === 'kn'
              ? `ಇಂದೇ ಬಳಸಿ: ${item.name}`
              : language === 'hi'
                ? `आज उपयोग करें: ${item.name}`
                : `Use Today: ${item.name}`,
          body:
            language === 'kn'
              ? `${item.quantity} ${t.units[item.unit as UnitType] || item.unit} (${item.labelType}) ಇಂದು ಅವಧಿ ಮುಗಿಯುತ್ತದೆ.`
              : language === 'hi'
                ? `${item.quantity} ${t.units[item.unit as UnitType] || item.unit} (${item.labelType}) की तारीख आज समाप्त हो रही है।`
                : `${item.quantity} ${item.unit} (${item.labelType}) reaches its date today.`,
          route: '/expiry',
          createdAt: item.updatedAt,
          read: readSet.has(id),
        });
      } else if (days > 0 && days <= 3) {
        const id = `exp-soon-${item.id}-${item.expiryDate}`;
        const isBestBefore = item.labelType === 'Best Before';
        derivedExpiry.push({
          id,
          kind: isBestBefore ? 'best_before' : 'expiring_soon',
          title:
            language === 'kn'
              ? `${isBestBefore ? 'Best Before ಹತ್ತಿರ' : 'ಶೀಘ್ರ ಅವಧಿ'}: ${item.name}`
              : language === 'hi'
                ? `${isBestBefore ? 'Best Before नज़दीक' : 'जल्द समाप्ति'}: ${item.name}`
                : `${isBestBefore ? 'Best Before Reminder' : 'Expiring Soon'}: ${item.name}`,
          body:
            language === 'kn'
              ? `${days} ದಿನಗಳಲ್ಲಿ (${item.expiryDate}) ಅವಧಿ ಬರುತ್ತದೆ.`
              : language === 'hi'
                ? `${days} दिनों में (${item.expiryDate}) तारीख आ रही है।`
                : `Due in ${days} day(s) on ${item.expiryDate}.`,
          route: '/expiry',
          createdAt: item.updatedAt,
          read: readSet.has(id),
        });
      } else if (days < 0) {
        const id = `exp-past-${item.id}-${item.expiryDate}`;
        derivedExpiry.push({
          id,
          kind: 'expired',
          title:
            language === 'kn'
              ? `ಅವಧಿ ಮೀರಿದೆ: ${item.name}`
              : language === 'hi'
                ? `समय-सीमा पार: ${item.name}`
                : `Past Date: ${item.name}`,
          body:
            item.labelType === 'Best Before'
              ? language === 'kn'
                ? 'Best Before ದಾಟಿದೆ — ವಾಸನೆ ಮತ್ತು ಗುಣಮಟ್ಟ ಪರಿಶೀಲಿಸಿ.'
                : language === 'hi'
                  ? 'Best Before पार हो गई — गंध और गुणवत्ता जाँचें।'
                  : 'Past Best Before date — inspect smell & texture before discarding.'
              : language === 'kn'
                ? 'Use By ದಿನಾಂಕ ದಾಟಿದೆ — ಸುರಕ್ಷಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ ವಿಲೇವಾರಿ ಮಾಡಿ.'
                : language === 'hi'
                  ? 'Use By तारीख पार हो गई — सुरक्षित निपटान करें।'
                  : 'Past Use By date — check safety guidance.',
          route: '/expiry',
          createdAt: item.updatedAt,
          read: readSet.has(id),
        });
      }
    }

    const stored = state.notifications.map((n) => ({ ...n, read: n.read || readSet.has(n.id) }));
    return [...derivedExpiry, ...stored].sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  }, [state.inventory, state.notifications, state.readNotificationIds, language, t]);

  const unreadCount = useMemo(() => allNotifications.filter((n) => !n.read).length, [allNotifications]);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      readNotificationIds: prev.readNotificationIds.includes(id)
        ? prev.readNotificationIds
        : [...prev.readNotificationIds, id],
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      readNotificationIds: Array.from(new Set([...prev.readNotificationIds, ...allNotifications.map((n) => n.id)])),
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, [allNotifications]);

  const activeChatSession = useMemo(() => {
    if (!state.activeChatId) return state.chatSessions[0] || null;
    return state.chatSessions.find((s) => s.id === state.activeChatId) || state.chatSessions[0] || null;
  }, [state.chatSessions, state.activeChatId]);

  const startNewChatSession = useCallback((): ChatSession => {
    const now = new Date().toISOString();
    const session: ChatSession = {
      id: uid('chat'),
      title: language === 'kn' ? 'ಹೊಸ ಸಂಭಾಷಣೆ' : language === 'hi' ? 'नई बातचीत' : 'New Conversation',
      language,
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    setState((prev) => ({
      ...prev,
      chatSessions: [session, ...prev.chatSessions],
      activeChatId: session.id,
    }));
    return session;
  }, [language]);

  const selectChatSession = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeChatId: id }));
  }, []);

  const deleteChatSession = useCallback((id: string) => {
    setState((prev) => {
      const remaining = prev.chatSessions.filter((s) => s.id !== id);
      return {
        ...prev,
        chatSessions: remaining,
        activeChatId: prev.activeChatId === id ? remaining[0]?.id || null : prev.activeChatId,
      };
    });
  }, []);

  const appendChatMessage = useCallback(
    (msg: Omit<ChatMessage, 'id' | 'timestamp'>): ChatMessage => {
      const full: ChatMessage = {
        ...msg,
        id: uid('msg'),
        timestamp: new Date().toISOString(),
      };
      setState((prev) => {
        let targetId = prev.activeChatId;
        let sessions = [...prev.chatSessions];
        if (!targetId || !sessions.some((s) => s.id === targetId)) {
          const fresh: ChatSession = {
            id: uid('chat'),
            title: msg.role === 'user' ? msg.content.slice(0, 40) : 'FOODWISE Chat',
            language: prev.profile?.language || 'en',
            createdAt: full.timestamp,
            updatedAt: full.timestamp,
            messages: [],
          };
          sessions = [fresh, ...sessions];
          targetId = fresh.id;
        }
        sessions = sessions.map((s) => {
          if (s.id !== targetId) return s;
          const nextTitle =
            s.messages.length === 0 && msg.role === 'user' ? msg.content.slice(0, 42) : s.title;
          return {
            ...s,
            title: nextTitle,
            updatedAt: full.timestamp,
            messages: [...s.messages, full],
          };
        });
        return { ...prev, chatSessions: sessions, activeChatId: targetId };
      });
      return full;
    },
    []
  );

  const markChatActionConfirmed = useCallback((messageId: string) => {
    setState((prev) => ({
      ...prev,
      chatSessions: prev.chatSessions.map((s) => ({
        ...s,
        messages: s.messages.map((m) => (m.id === messageId ? { ...m, actionConfirmed: true } : m)),
      })),
    }));
  }, []);

  const triggerCloudSync = useCallback(async () => {
    const res = await syncToCloud(state.deviceId, state);
    if (res.synced) {
      setState((prev) => ({ ...prev, lastCloudSyncAt: new Date().toISOString() }));
    }
  }, [state]);

  const value: FoodwiseContextValue = {
    state,
    language,
    t,
    health,
    onboardingOpen,
    setOnboardingOpen,
    voiceOpen,
    setVoiceOpen,
    setLanguage,
    saveProfile,
    addInventoryItems,
    updateInventoryItem,
    changeInventoryStatus,
    deleteInventoryItem,
    deductInventoryByName,
    addSurplusListing,
    requestSurplusListing,
    advanceSurplusStatus,
    addCropListing,
    submitVendorRequest,
    respondVendorRequest,
    completeCropListing,
    addNgo,
    addCommunityRequest,
    respondCommunityRequest,
    updateCommunityRequestStatus,
    addPriceEntry,
    setMealPlan,
    confirmMealIngredientsUsed,
    allNotifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    activeChatSession,
    startNewChatSession,
    selectChatSession,
    deleteChatSession,
    appendChatMessage,
    markChatActionConfirmed,
    triggerCloudSync,
  };

  return <FoodwiseContext.Provider value={value}>{children}</FoodwiseContext.Provider>;
};

export function useFoodwise(): FoodwiseContextValue {
  const ctx = useContext(FoodwiseContext);
  if (!ctx) throw new Error('useFoodwise must be used inside FoodwiseProvider');
  return ctx;
}
