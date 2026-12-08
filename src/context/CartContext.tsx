"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { useAuth } from "./AuthContext";

export interface CartItem {
  id: string;
  serviceId: string;
  title: string;
  therapistGender: "Laki-Laki" | "Perempuan";
  duration: string; // e.g. "60menit", "90menit"
  durationMinutes?: number;
  addons?: string[]; // e.g. ["Kerokan", "Lulur", "Totok Wajah", "Refleksi"]
  addonsDurationMinutes?: number; // e.g. 40 menit
  addonsPrice?: number;
  price: number; // total unit price including addons
  basePrice?: number; // base service price
  formattedPrice: string;
  quantity: number;
  imageUrl: string;
  selected: boolean;
  date?: string;
  time?: string;
}

export interface OrderItem {
  id: string; // e.g. "A7X1999" or "P313245"
  customerEmail?: string; // Menandakan pemilik pesanan
  customerName?: string; // Nama customer pemesan
  title: string;
  therapist: string;
  therapistGender?: "Laki-Laki" | "Perempuan";
  date: string;
  time?: string;
  status: "Menunggu" | "Menunggu Verifikasi" | "Diproses" | "Selesai" | "Dibatalkan";
  paymentStatus?: string;
  price: number;
  formattedPrice: string;
  address: string;
  paymentMethod: string;
  accountNumber?: string;
  proofUrl?: string;
  imgUrl: string;
  items?: {
    serviceId?: string;
    title: string;
    qty: number;
    price: number;
    basePrice?: number;
    addonsPrice?: number;
    duration?: string;
    durationMinutes?: number;
    addons?: string[];
    addonsDurationMinutes?: number;
    therapistGender?: "Laki-Laki" | "Perempuan";
    imageUrl?: string;
  }[];
}

interface CreateOrderInput {
  items: CartItem[];
  address: string;
  paymentMethod: string;
  date: string;
  time: string;
  orderId?: string;
  customerName?: string;
  status?: OrderItem["status"];
  paymentStatus?: string;
  proofUrl?: string;
  notes?: string;
}

interface CartContextType {
  cartItems: CartItem[];
  orders: OrderItem[];
  allOrders: OrderItem[];
  addToCart: (item: Omit<CartItem, "id" | "selected">) => CartItem;
  addMultipleToCart?: (items: Omit<CartItem, "id" | "selected">[]) => CartItem[];
  updateCartItem: (id: string, updates: Partial<CartItem>) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  toggleSelectItem: (id: string) => void;
  toggleSelectAll: (select?: boolean) => void;
  clearCart: () => void;
  deleteSelected: () => void;
  createOrder: (data: CreateOrderInput) => OrderItem;
  updateOrderSchedule: (orderId: string, date: string, time: string) => void;
  cancelOrder: (orderId: string) => void;
  updateOrderPayment: (orderId: string, updates: { proofUrl?: string; paymentStatus?: string; status?: OrderItem["status"] }) => void;
  totalSelectedPrice: number;
  selectedCount: number;
  totalCartCount: number;
  isAllSelected: boolean;
}

const INITIAL_CART_ITEMS: CartItem[] = [];

const INITIAL_SAMPLE_ORDERS: OrderItem[] = [
  {
    id: "A7X1999",
    customerEmail: "mshadows@gmail.com",
    title: "Full Body Massage (+2 lainnya)",
    therapist: "Amy Lee (P), Syn Gates (L), Emily Armstrong (P)",
    therapistGender: "Perempuan",
    date: "12-10-2023",
    time: "09:00",
    status: "Diproses",
    paymentStatus: "Lunas",
    price: 640000,
    formattedPrice: "Rp 640.000",
    address: "Karangjambe, Gg. Arjuna No.58, Jaranan, Banguntapan, Kec. Banguntapan, Kabupaten Bantul, Daerah Istimewa Yogyakarta 55198",
    paymentMethod: "Transfer Bank BCA",
    accountNumber: "427-202-285-5",
    imgUrl: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80",
    items: [
      {
        serviceId: "full-body",
        title: "Full Body Massage",
        qty: 1,
        price: 150000,
        basePrice: 150000,
        addonsPrice: 0,
        duration: "60 menit",
        durationMinutes: 60,
        addons: ["Kerokan, Lulur"],
        addonsDurationMinutes: 20,
        therapistGender: "Perempuan",
      },
      {
        serviceId: "hot-stone",
        title: "Hot Stone Massage",
        qty: 1,
        price: 200000,
        basePrice: 200000,
        addonsPrice: 0,
        duration: "90 menit",
        durationMinutes: 90,
        addons: ["Refleksi"],
        addonsDurationMinutes: 10,
        therapistGender: "Laki-Laki",
      },
      {
        serviceId: "thai-massage",
        title: "Thai Massage",
        qty: 1,
        price: 260000,
        basePrice: 250000,
        addonsPrice: 10000,
        duration: "120 menit",
        durationMinutes: 120,
        addons: ["Totok Wajah"],
        addonsDurationMinutes: 10,
        therapistGender: "Perempuan",
      },
    ],
  },
  {
    id: "KT10996",
    customerEmail: "mshadows@gmail.com",
    title: "Thai Massage (+1 lainnya)",
    therapist: "Antares Bima Kusuma",
    therapistGender: "Laki-Laki",
    date: "25-08-2025",
    time: "15:00",
    status: "Selesai",
    paymentStatus: "Lunas",
    price: 442000,
    formattedPrice: "Rp 442.000",
    address: "Karangjambe, Gg. Arjuna No.58, Jaranan, Banguntapan, Kec. Banguntapan, Kabupaten Bantul, Daerah Istimewa Yogyakarta 55198",
    paymentMethod: "Transfer Bank BCA",
    accountNumber: "427-202-285-5",
    imgUrl: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80",
    items: [
      {
        serviceId: "thai-massage",
        title: "Thai Massage",
        qty: 1,
        price: 250000,
        basePrice: 250000,
        addonsPrice: 10000,
        duration: "120 menit",
        durationMinutes: 120,
        addons: ["Totok Wajah"],
        addonsDurationMinutes: 10,
        therapistGender: "Laki-Laki",
      },
    ],
  },
  {
    id: "NU99821",
    customerEmail: "mshadows@gmail.com",
    title: "Paket tradisional + Refleksi",
    therapist: "Belum Ditentukan",
    therapistGender: "Laki-Laki",
    date: "12/03/2023",
    time: "09:30 AM",
    status: "Diproses",
    paymentStatus: "Lunas",
    price: 180000,
    formattedPrice: "Rp 180.000",
    address: "Gang cabe raya no 45 RT 04/RW 02 Wonocatur, Banguntapan, Bantul, D.I Yogyakarta 55198",
    paymentMethod: "Mandiri Virtual Account",
    accountNumber: "889-081-234-567",
    imgUrl: "https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=600&q=80",
    items: [
      {
        serviceId: "tradisional",
        title: "Paket tradisional + Refleksi",
        qty: 1,
        price: 180000,
        basePrice: 180000,
        addonsPrice: 0,
        duration: "90 menit",
        durationMinutes: 90,
        therapistGender: "Laki-Laki",
      },
    ],
  },
];

const INITIAL_ORDERS: OrderItem[] = INITIAL_SAMPLE_ORDERS;

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isLoggedIn, user } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>(INITIAL_CART_ITEMS);
  const [orders, setOrders] = useState<OrderItem[]>(INITIAL_ORDERS);

  // Load from localStorage on client mount & sanitize duplicates
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedCart = localStorage.getItem("pijatin_cart");
      if (storedCart) {
        try {
          const parsed: CartItem[] = JSON.parse(storedCart);
          const hasAnySelected = parsed.some((item) => item.selected);
          if (!hasAnySelected && parsed.length > 0) {
            const withSelected = parsed.map((item) => ({ ...item, selected: true }));
            setCartItems(withSelected);
            localStorage.setItem("pijatin_cart", JSON.stringify(withSelected));
          } else {
            setCartItems(parsed);
          }
        } catch {
          // ignore error
        }
      }
      const storedOrders = localStorage.getItem("pijatin_orders");
      if (storedOrders) {
        try {
          const parsedOrders: OrderItem[] = JSON.parse(storedOrders);
          // Selalu pastikan sampel pesanan (termasuk A7X1999 dengan terapis) ada di daftar
          const existingIds = new Set(parsedOrders.map((o) => o.id));
          const missingSamples = INITIAL_SAMPLE_ORDERS.filter((s) => !existingIds.has(s.id));
          const combined = missingSamples.length > 0 ? [...missingSamples, ...parsedOrders] : parsedOrders;

          // Sanitize: ensure every order has a distinct ID
          const seenIds = new Set<string>();
          const sanitizedOrders = combined.map((ord, idx) => {
            if (seenIds.has(ord.id)) {
              const uniqueId = `${ord.id}-${idx}-${Math.floor(100 + Math.random() * 900)}`;
              seenIds.add(uniqueId);
              return { ...ord, id: uniqueId };
            }
            seenIds.add(ord.id);
            return ord;
          });
          setOrders(sanitizedOrders);
          localStorage.setItem("pijatin_orders", JSON.stringify(sanitizedOrders));
        } catch {
          // ignore error
        }
      } else {
        setOrders(INITIAL_SAMPLE_ORDERS);
        localStorage.setItem("pijatin_orders", JSON.stringify(INITIAL_SAMPLE_ORDERS));
      }
    }
  }, []);

  const effectiveCartItems = isLoggedIn ? cartItems : [];

  // Filter orders agar hanya menampilkan pesanan milik user yang sedang login
  const effectiveOrders = useMemo(() => {
    if (!isLoggedIn || !user) return [];
    // Filter orders agar hanya menampilkan pesanan milik user yang sedang login jika role adalah customer
    const userRole = (user as any)?.role;
    if (userRole === "therapist" || userRole === "terapis") {
      return orders;
    }
    const currentEmail = (user.email || "").toLowerCase();
    return orders.filter((o) => {
      // Jika pesanan memiliki customerEmail, cocokkan dengan user yang login
      if (o.customerEmail) {
        return o.customerEmail.toLowerCase() === currentEmail;
      }
      // Pesanan sampel awal hanya milik akun demo bawaan (mshadows)
      return currentEmail === "mshadows@gmail.com";
    });
  }, [isLoggedIn, user, orders]);

  const saveCart = (items: CartItem[]) => {
    setCartItems(items);
    if (typeof window !== "undefined") {
      localStorage.setItem("pijatin_cart", JSON.stringify(items));
    }
  };

  const saveOrders = (newOrders: OrderItem[]) => {
    setOrders(newOrders);
    if (typeof window !== "undefined") {
      localStorage.setItem("pijatin_orders", JSON.stringify(newOrders));
    }
  };

  const addToCart = (item: Omit<CartItem, "id" | "selected">): CartItem => {
    const existingIndex = cartItems.findIndex(
      (c) =>
        c.title === item.title &&
        c.serviceId === item.serviceId &&
        c.therapistGender === item.therapistGender &&
        c.duration === item.duration &&
        JSON.stringify(c.addons || []) === JSON.stringify(item.addons || [])
    );

    if (existingIndex > -1) {
      const updated = [...cartItems];
      // Perbarui item dengan nilai terbaru tanpa menggandakan kuantitas
      updated[existingIndex] = {
        ...updated[existingIndex],
        ...item,
        quantity: item.quantity || 1,
        selected: true,
      };
      saveCart(updated);
      return updated[existingIndex];
    } else {
      const newItem: CartItem = {
        ...item,
        id: `cart-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        selected: true,
      };
      saveCart([...cartItems, newItem]);
      return newItem;
    }
  };

  const addMultipleToCart = (items: Omit<CartItem, "id" | "selected">[]): CartItem[] => {
    let current = [...cartItems];
    const created: CartItem[] = [];

    items.forEach((item, idx) => {
      const existingIndex = current.findIndex(
        (c) =>
          c.title === item.title &&
          c.serviceId === item.serviceId &&
          c.therapistGender === item.therapistGender &&
          c.duration === item.duration &&
          JSON.stringify(c.addons || []) === JSON.stringify(item.addons || [])
      );

      if (existingIndex > -1) {
        current[existingIndex] = {
          ...current[existingIndex],
          ...item,
          quantity: item.quantity || 1,
          selected: true,
        };
        created.push(current[existingIndex]);
      } else {
        const newItem: CartItem = {
          ...item,
          id: `cart-${Date.now()}-${idx}-${Math.floor(Math.random() * 1000)}`,
          selected: true,
        };
        current.push(newItem);
        created.push(newItem);
      }
    });

    saveCart(current);
    return created;
  };

  const updateCartItem = (id: string, updates: Partial<CartItem>) => {
    const updated = cartItems.map((item) => {
      if (item.id === id) {
        return { ...item, ...updates };
      }
      return item;
    });
    saveCart(updated);
  };

  const removeFromCart = (id: string) => {
    const filtered = cartItems.filter((item) => item.id !== id);
    saveCart(filtered);
  };

  const updateQuantity = (id: string, delta: number) => {
    const updated = cartItems
      .map((item) => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty, selected: true } : null;
        }
        return item;
      })
      .filter((item): item is CartItem => item !== null);

    saveCart(updated);
  };

  const toggleSelectItem = (id: string) => {
    const updated = cartItems.map((item) =>
      item.id === id ? { ...item, selected: !item.selected } : item
    );
    saveCart(updated);
  };

  const toggleSelectAll = (select?: boolean) => {
    const shouldSelect = select !== undefined ? select : !cartItems.every((item) => item.selected);
    const updated = cartItems.map((item) => ({ ...item, selected: shouldSelect }));
    saveCart(updated);
  };

  const clearCart = () => {
    saveCart([]);
  };

  const deleteSelected = () => {
    const remaining = cartItems.filter((item) => !item.selected);
    saveCart(remaining);
  };

  const createOrder = (data: CreateOrderInput): OrderItem => {
    // Gunakan ID yang dikirim atau generate jika belum ada
    const orderId = data.orderId || `A7X${Math.floor(1000 + Math.random() * 9000)}`;
    const total = data.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const firstItem = data.items[0];
    const newOrder: OrderItem = {
      id: orderId,
      customerEmail: user?.email ? user.email.toLowerCase() : undefined,
      customerName: data.customerName || user?.name || "Customer",
      title: data.items.length === 1 ? firstItem.title : `${firstItem.title} (+${data.items.length - 1} lainnya)`,
      therapist: `Terapis ${firstItem?.therapistGender === "Laki-Laki" ? "Budi" : "Mita"}`,
      therapistGender: firstItem?.therapistGender || "Perempuan",
      date: data.date,
      time: data.time,
      status: data.status || "Diproses",
      paymentStatus: data.paymentStatus || "Lunas",
      proofUrl: data.proofUrl,
      price: total,
      formattedPrice: `Rp${total.toLocaleString("id-ID")}`,
      address: data.address,
      paymentMethod: data.paymentMethod,
      imgUrl: firstItem?.imageUrl || "",
      items: data.items.map((i) => ({
        serviceId: i.serviceId,
        title: i.title,
        qty: i.quantity,
        price: i.price,
        basePrice: i.basePrice,
        addonsPrice: i.addonsPrice,
        duration: i.duration,
        durationMinutes: i.durationMinutes,
        addons: i.addons,
        addonsDurationMinutes: i.addonsDurationMinutes,
        therapistGender: i.therapistGender,
        imageUrl: i.imageUrl,
      })),
    };

    const updatedOrders = [newOrder, ...orders.filter((o) => o.id !== orderId)];
    saveOrders(updatedOrders);

    // Remove the ordered items from cart
    const remainingCart = cartItems.filter(
      (ci) => !data.items.some((ordered) => ordered.id === ci.id)
    );
    saveCart(remainingCart);

    return newOrder;
  };

  const updateOrderSchedule = (orderId: string, date: string, time: string) => {
    const updated = orders.map((o) => {
      if (o.id === orderId) {
        return { ...o, date, time };
      }
      return o;
    });
    saveOrders(updated);
  };

  const cancelOrder = (orderId: string) => {
    const updated = orders.map((o) => {
      if (o.id === orderId) {
        return { ...o, status: "Dibatalkan" as const };
      }
      return o;
    });
    saveOrders(updated);
  };

  const updateOrderPayment = (
    orderId: string,
    updates: { proofUrl?: string; paymentStatus?: string; status?: OrderItem["status"] }
  ) => {
    const updated = orders.map((o) => {
      if (o.id === orderId) {
        return {
          ...o,
          proofUrl: updates.proofUrl !== undefined ? updates.proofUrl : o.proofUrl,
          paymentStatus: updates.paymentStatus !== undefined ? updates.paymentStatus : o.paymentStatus,
          status: updates.status !== undefined ? updates.status : o.status,
        };
      }
      return o;
    });
    saveOrders(updated);
  };

  const isAllSelected = effectiveCartItems.length > 0 && effectiveCartItems.every((item) => item.selected);
  const selectedCount = effectiveCartItems.filter((item) => item.selected).length;
  const totalCartCount = effectiveCartItems.length;

  const totalSelectedPrice = effectiveCartItems
    .filter((item) => item.selected)
    .reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems: effectiveCartItems,
        orders: effectiveOrders,
        allOrders: orders,
        addToCart,
        addMultipleToCart,
        updateCartItem,
        removeFromCart,
        updateQuantity,
        toggleSelectItem,
        toggleSelectAll,
        clearCart,
        deleteSelected,
        createOrder,
        updateOrderSchedule,
        cancelOrder,
        updateOrderPayment,
        totalSelectedPrice,
        selectedCount,
        totalCartCount,
        isAllSelected,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
