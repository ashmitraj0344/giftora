'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  MapPin,
  Package,
  Heart,
  ShieldCheck,
  Plus,
  Phone,
  Mail,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
  Lock,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  XCircle,
} from 'lucide-react';

const DEFAULT_LPU_ADDRESS = {
  id: 'addr-lpu-1',
  recipientName: 'Ashmit Raj',
  street: 'Lovely Professional University (LPU), Jalandhar - Delhi G.T. Road',
  city: 'Phagwara',
  state: 'Punjab',
  postalCode: '144411',
  country: 'India',
  isDefault: true,
};

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();

  // Profile data
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [addresses, setAddresses] = useState([DEFAULT_LPU_ADDRESS]);

  // Modal states
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null); // null if adding new

  // Forms states
  const [profileFormData, setProfileFormData] = useState({ name: '', email: '', phone: '' });
  const [passwordFormData, setPasswordFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrPass, setShowCurrPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const [addressFormData, setAddressFormData] = useState({
    recipientName: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: false,
  });

  const [toastMsg, setToastMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [saving, setSaving] = useState(false);

  // Initialize from user or local storage
  useEffect(() => {
    if (user) {
      setName(user.name || 'Ashmit Raj');
      setEmail(user.email || 'ashmit.raj2024@lpu.in');
      setPhone(user.phone || '+91 98111 22334');
      if (user.addresses && user.addresses.length > 0) {
        setAddresses(user.addresses);
      }
    } else {
      setName('Ashmit Raj');
      setEmail('ashmit.raj2024@lpu.in');
      setPhone('+91 98111 22334');
    }

    // Also check local storage for client-side persistence
    try {
      const savedAddresses = localStorage.getItem('giftora_saved_addresses');
      if (savedAddresses) {
        const parsed = JSON.parse(savedAddresses);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setAddresses(parsed);
        }
      }
      const savedProfile = localStorage.getItem('giftora_saved_profile');
      if (savedProfile) {
        const p = JSON.parse(savedProfile);
        if (p.name) setName(p.name);
        if (p.email) setEmail(p.email);
        if (p.phone) setPhone(p.phone);
      }
    } catch (e) {
      // ignore
    }
  }, [user]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Sync addresses to backend & localStorage
  const persistAddresses = async (updatedAddrs) => {
    setAddresses(updatedAddrs);
    try {
      localStorage.setItem('giftora_saved_addresses', JSON.stringify(updatedAddrs));
      await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addresses: updatedAddrs }),
      });
      if (refreshUser) refreshUser();
    } catch (e) {
      // ignore
    }
  };

  // 1. Handle Edit Profile (Name, Email, Mobile)
  const handleOpenEditProfile = () => {
    setProfileFormData({ name, email, phone });
    setErrorMsg(null);
    setShowEditProfileModal(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profileFormData.name.trim(),
          email: profileFormData.email.trim(),
          phone: profileFormData.phone.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to update profile.');
        setSaving(false);
        return;
      }

      setName(profileFormData.name.trim());
      setEmail(profileFormData.email.trim());
      setPhone(profileFormData.phone.trim());

      try {
        localStorage.setItem(
          'giftora_saved_profile',
          JSON.stringify({
            name: profileFormData.name.trim(),
            email: profileFormData.email.trim(),
            phone: profileFormData.phone.trim(),
          })
        );
      } catch (e) {}

      if (refreshUser) refreshUser();
      setShowEditProfileModal(false);
      showToast('Profile information successfully updated!');
    } catch (err) {
      setErrorMsg(err.message || 'Error saving profile.');
    } finally {
      setSaving(false);
    }
  };

  // 2. Handle Password Change (With Strong Password enforcement)
  const hasMinLength = passwordFormData.newPassword.length >= 8;
  const hasUpper = /[A-Z]/.test(passwordFormData.newPassword);
  const hasLower = /[a-z]/.test(passwordFormData.newPassword);
  const hasNumber = /[0-9]/.test(passwordFormData.newPassword);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(passwordFormData.newPassword);
  const isPassStrong = hasMinLength && hasUpper && hasLower && hasNumber && hasSpecial;

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (!isPassStrong) {
      setErrorMsg('New password must satisfy all 5 complexity requirements.');
      return;
    }
    if (passwordFormData.newPassword !== passwordFormData.confirmPassword) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }

    setSaving(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: passwordFormData.currentPassword,
          newPassword: passwordFormData.newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Password update failed.');
        setSaving(false);
        return;
      }

      setShowPasswordModal(false);
      setPasswordFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Security credentials updated successfully!');
    } catch (err) {
      setErrorMsg(err.message || 'Network error updating password.');
    } finally {
      setSaving(false);
    }
  };

  // 3. Handle Addresses (Add, Edit, Delete, Set Default)
  const handleOpenAddAddress = () => {
    setEditingAddressId(null);
    setAddressFormData({
      recipientName: name || 'Ashmit Raj',
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'India',
      isDefault: addresses.length === 0,
    });
    setErrorMsg(null);
    setShowAddressModal(true);
  };

  const handleOpenEditAddress = (addr) => {
    setEditingAddressId(addr.id || addr._id);
    setAddressFormData({
      recipientName: addr.recipientName || name || 'Ashmit Raj',
      street: addr.street || '',
      city: addr.city || '',
      state: addr.state || '',
      postalCode: addr.postalCode || '',
      country: addr.country || 'India',
      isDefault: Boolean(addr.isDefault),
    });
    setErrorMsg(null);
    setShowAddressModal(true);
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!addressFormData.street.trim() || !addressFormData.city.trim()) {
      setErrorMsg('Please enter street and city.');
      return;
    }

    setSaving(true);
    let updated;

    if (editingAddressId) {
      // Editing existing address
      updated = addresses.map((a) => {
        const idMatch = (a.id && a.id === editingAddressId) || (a._id && a._id === editingAddressId);
        if (idMatch) {
          return {
            ...a,
            ...addressFormData,
            id: editingAddressId,
          };
        }
        return addressFormData.isDefault ? { ...a, isDefault: false } : a;
      });
    } else {
      // Adding new address
      const newAddr = {
        ...addressFormData,
        id: `addr-${Date.now()}`,
      };
      if (addressFormData.isDefault) {
        updated = addresses.map((a) => ({ ...a, isDefault: false }));
        updated.push(newAddr);
      } else {
        updated = [...addresses, newAddr];
      }
    }

    await persistAddresses(updated);
    setSaving(false);
    setShowAddressModal(false);
    showToast(editingAddressId ? 'Address updated successfully!' : 'New address added to your address book!');
  };

  const handleDeleteAddress = async (idToDelete) => {
    if (confirm('Are you sure you want to remove this delivery address?')) {
      const updated = addresses.filter(
        (a) => (a.id && a.id !== idToDelete) || (a._id && a._id !== idToDelete)
      );
      // If we deleted default, set first remaining as default
      if (updated.length > 0 && !updated.some((a) => a.isDefault)) {
        updated[0].isDefault = true;
      }
      await persistAddresses(updated);
      showToast('Address removed.');
    }
  };

  const handleSetDefaultAddress = async (idToDefault) => {
    const updated = addresses.map((a) => ({
      ...a,
      isDefault: (a.id && a.id === idToDefault) || (a._id && a._id === idToDefault),
    }));
    await persistAddresses(updated);
    showToast('Default dispatch address updated!');
  };

  return (
    <div className="bg-ivory min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-burgundy text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 border border-gold/40 animate-in fade-in slide-in-from-bottom-4">
          <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Check className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold">{toastMsg}</span>
        </div>
      )}

      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <span className="text-xs uppercase tracking-widest text-gold-dark font-semibold">
            Personal Atelier Account
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mt-0.5">
            My Profile & Preferences
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* LEFT COLUMN: Profile Details Card */}
          <div className="bg-white p-6 rounded-3xl border border-beige shadow-sm space-y-6">
            <div className="text-center relative">
              <div className="w-20 h-20 rounded-full bg-burgundy/10 text-burgundy font-serif font-bold text-3xl flex items-center justify-center mx-auto mb-3 shadow-inner">
                {name ? name.charAt(0).toUpperCase() : 'A'}
              </div>
              <h2 className="font-serif text-lg font-bold text-charcoal">{name || 'Ashmit Raj'}</h2>
              <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-gold/15 text-gold-dark">
                {user?.role || 'Customer'}
              </span>
            </div>

            <div className="space-y-3 text-xs text-charcoal border-t border-beige pt-4">
              <div className="flex items-center space-x-2.5">
                <Mail className="w-4 h-4 text-gold-dark flex-shrink-0" />
                <span className="text-charcoal-muted truncate font-mono text-[11px]">
                  {email || 'ashmit.raj2024@lpu.in'}
                </span>
              </div>
              <div className="flex items-center space-x-2.5">
                <Phone className="w-4 h-4 text-gold-dark flex-shrink-0" />
                <span className="text-charcoal-muted font-mono text-[11px]">{phone || '+91 98111 22334'}</span>
              </div>
            </div>

            {/* Edit Profile & Password Actions */}
            <div className="pt-2 border-t border-beige space-y-2">
              <button
                type="button"
                onClick={handleOpenEditProfile}
                className="w-full flex items-center justify-center space-x-2 p-2.5 rounded-xl text-xs font-semibold bg-beige-light hover:bg-beige text-charcoal transition-colors border border-beige-dark"
              >
                <Pencil className="w-3.5 h-3.5 text-burgundy" />
                <span>Edit Profile & Contacts</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setShowPasswordModal(true);
                }}
                className="w-full flex items-center justify-center space-x-2 p-2.5 rounded-xl text-xs font-semibold bg-white hover:bg-beige-light text-charcoal transition-colors border border-beige-dark"
              >
                <Lock className="w-3.5 h-3.5 text-gold-dark" />
                <span>Change Password</span>
              </button>
            </div>

            {/* Quick Links */}
            <div className="space-y-2 pt-2 border-t border-beige">
              <Link
                href="/orders"
                className="w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-semibold text-charcoal hover:bg-beige transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <Package className="w-4 h-4 text-burgundy" />
                  <span>My Orders</span>
                </div>
                <span>→</span>
              </Link>
              <Link
                href="/wishlist"
                className="w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-semibold text-charcoal hover:bg-beige transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <Heart className="w-4 h-4 text-burgundy" />
                  <span>My Wishlist</span>
                </div>
                <span>→</span>
              </Link>
              {user?.role === 'admin' && (
                <Link
                  href="/admin"
                  className="w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-semibold text-burgundy bg-gold/10 hover:bg-gold/20 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Admin Dashboard</span>
                  </div>
                  <span>→</span>
                </Link>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Saved Delivery Addresses Section */}
          <div className="md:col-span-2 bg-white p-6 sm:p-7 rounded-3xl border border-beige shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-beige">
              <div>
                <h3 className="font-serif text-base font-bold text-charcoal flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-gold-dark" />
                  <span>Saved Delivery Addresses</span>
                  <span className="text-[11px] font-sans font-semibold bg-beige px-2 py-0.5 rounded-full text-charcoal-muted">
                    {addresses.length}
                  </span>
                </h3>
                <p className="text-xs text-charcoal-muted mt-0.5">
                  Addresses used for speedy checkout and personalized gift dispatches.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenAddAddress}
                className="bg-burgundy hover:bg-burgundy-dark text-white text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center space-x-1.5 transition-colors shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Address</span>
              </button>
            </div>

            {/* Address Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {addresses.map((addr, idx) => {
                const addrKey = addr.id || addr._id || `addr-${idx}`;
                return (
                  <div
                    key={addrKey}
                    className={`p-5 rounded-2xl border transition-all text-xs space-y-2 relative flex flex-col justify-between ${
                      addr.isDefault
                        ? 'border-emerald-300 bg-emerald-50/30 shadow-xs'
                        : 'border-beige bg-beige-light/30 hover:border-beige-dark'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        {addr.isDefault ? (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center space-x-1">
                            <Check className="w-3 h-3" />
                            <span>Default Delivery Address</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultAddress(addrKey)}
                            className="text-[10px] text-charcoal-muted hover:text-burgundy underline"
                          >
                            Set as default
                          </button>
                        )}
                      </div>

                      <p className="font-bold text-charcoal text-sm">
                        {addr.recipientName || name || 'Ashmit Raj'}
                      </p>
                      <p className="text-charcoal-muted mt-1 leading-relaxed">{addr.street}</p>
                      <p className="text-charcoal-muted">
                        {addr.city}, {addr.state} - {addr.postalCode}
                      </p>
                      <p className="text-charcoal-muted font-medium">{addr.country || 'India'}</p>
                    </div>

                    {/* Card Actions Row */}
                    <div className="pt-3 border-t border-beige/80 flex items-center justify-end space-x-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEditAddress(addr)}
                        className="px-2.5 py-1 rounded-lg border border-beige-dark bg-white hover:bg-beige text-charcoal text-xs font-semibold flex items-center space-x-1 transition-colors"
                        title="Edit Address"
                      >
                        <Pencil className="w-3 h-3 text-burgundy" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addrKey)}
                        className="p-1 rounded-lg border border-beige-dark bg-white hover:bg-red-50 text-red-600 transition-colors"
                        title="Delete Address"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ================= MODAL 1: Edit Profile (Name, Email, Mobile) ================= */}
      {showEditProfileModal && (
        <div className="fixed inset-0 z-50 bg-charcoal/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-beige max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-beige">
              <h3 className="font-serif text-lg font-bold text-charcoal flex items-center space-x-2">
                <Pencil className="w-4 h-4 text-burgundy" />
                <span>Edit Profile & Contacts</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowEditProfileModal(false)}
                className="w-8 h-8 rounded-full bg-beige-light hover:bg-beige text-charcoal-muted flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-charcoal mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={profileFormData.name}
                  onChange={(e) => setProfileFormData({ ...profileFormData, name: e.target.value })}
                  placeholder="e.g. Ashmit Raj"
                  className="w-full border border-beige-dark rounded-xl p-2.5 bg-white focus:outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <label className="block font-semibold text-charcoal mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={profileFormData.email}
                  onChange={(e) => setProfileFormData({ ...profileFormData, email: e.target.value })}
                  placeholder="ashmit.raj2024@lpu.in"
                  className="w-full border border-beige-dark rounded-xl p-2.5 bg-white focus:outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <label className="block font-semibold text-charcoal mb-1">Mobile Phone Number</label>
                <input
                  type="tel"
                  value={profileFormData.phone}
                  onChange={(e) => setProfileFormData({ ...profileFormData, phone: e.target.value })}
                  placeholder="+91 98111 22334"
                  className="w-full border border-beige-dark rounded-xl p-2.5 bg-white focus:outline-none focus:border-burgundy"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditProfileModal(false)}
                  className="px-4 py-2 border border-beige-dark rounded-xl text-charcoal hover:bg-beige transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-burgundy hover:bg-burgundy-dark text-white font-semibold rounded-xl transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL 2: Change Password (With Eye Toggle & Strong Rules) ================= */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 bg-charcoal/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-beige max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-beige">
              <h3 className="font-serif text-lg font-bold text-charcoal flex items-center space-x-2">
                <Lock className="w-4 h-4 text-gold-dark" />
                <span>Update Security Password</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                className="w-8 h-8 rounded-full bg-beige-light hover:bg-beige text-charcoal-muted flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSavePassword} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-charcoal mb-1">Current Password</label>
                <div className="relative">
                  <input
                    type={showCurrPass ? 'text' : 'password'}
                    value={passwordFormData.currentPassword}
                    onChange={(e) =>
                      setPasswordFormData({ ...passwordFormData, currentPassword: e.target.value })
                    }
                    placeholder="Enter current password..."
                    className="w-full border border-beige-dark rounded-xl py-2.5 pl-3 pr-10 bg-white focus:outline-none focus:border-burgundy font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrPass(!showCurrPass)}
                    className="absolute right-3 top-2.5 text-charcoal-muted hover:text-burgundy"
                  >
                    {showCurrPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-charcoal mb-1">
                  New Password (mix of upper, lower, number, symbol)
                </label>
                <div className="relative">
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    required
                    value={passwordFormData.newPassword}
                    onChange={(e) =>
                      setPasswordFormData({ ...passwordFormData, newPassword: e.target.value })
                    }
                    placeholder="Create strong password..."
                    className="w-full border border-beige-dark rounded-xl py-2.5 pl-3 pr-10 bg-white focus:outline-none focus:border-burgundy font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass(!showNewPass)}
                    className="absolute right-3 top-2.5 text-charcoal-muted hover:text-burgundy"
                  >
                    {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Real-time Checklist */}
                <div className="mt-2 p-2.5 bg-beige-light/40 border border-beige rounded-xl space-y-1">
                  <span className="text-[10px] font-semibold text-charcoal block mb-0.5">
                    Password Requirements:
                  </span>
                  <div className="grid grid-cols-2 gap-1 text-[10px]">
                    <div
                      className={`flex items-center space-x-1 ${
                        hasMinLength ? 'text-emerald-700 font-medium' : 'text-charcoal-muted'
                      }`}
                    >
                      {hasMinLength ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <XCircle className="w-3 h-3 opacity-40" />
                      )}
                      <span>Min 8 characters</span>
                    </div>
                    <div
                      className={`flex items-center space-x-1 ${
                        hasUpper ? 'text-emerald-700 font-medium' : 'text-charcoal-muted'
                      }`}
                    >
                      {hasUpper ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <XCircle className="w-3 h-3 opacity-40" />
                      )}
                      <span>Uppercase (A-Z)</span>
                    </div>
                    <div
                      className={`flex items-center space-x-1 ${
                        hasLower ? 'text-emerald-700 font-medium' : 'text-charcoal-muted'
                      }`}
                    >
                      {hasLower ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <XCircle className="w-3 h-3 opacity-40" />
                      )}
                      <span>Lowercase (a-z)</span>
                    </div>
                    <div
                      className={`flex items-center space-x-1 ${
                        hasNumber ? 'text-emerald-700 font-medium' : 'text-charcoal-muted'
                      }`}
                    >
                      {hasNumber ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <XCircle className="w-3 h-3 opacity-40" />
                      )}
                      <span>Number (0-9)</span>
                    </div>
                    <div
                      className={`flex items-center space-x-1 col-span-2 ${
                        hasSpecial ? 'text-emerald-700 font-medium' : 'text-charcoal-muted'
                      }`}
                    >
                      {hasSpecial ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <XCircle className="w-3 h-3 opacity-40" />
                      )}
                      <span>Special symbol (!@#$%...)</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-charcoal mb-1">Confirm New Password</label>
                <div className="relative">
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    required
                    value={passwordFormData.confirmPassword}
                    onChange={(e) =>
                      setPasswordFormData({ ...passwordFormData, confirmPassword: e.target.value })
                    }
                    placeholder="Re-enter new password..."
                    className="w-full border border-beige-dark rounded-xl py-2.5 pl-3 pr-10 bg-white focus:outline-none focus:border-burgundy font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                    className="absolute right-3 top-2.5 text-charcoal-muted hover:text-burgundy"
                  >
                    {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2 border border-beige-dark rounded-xl text-charcoal hover:bg-beige transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !isPassStrong}
                  className="px-5 py-2 bg-burgundy hover:bg-burgundy-dark text-white font-semibold rounded-xl transition-colors disabled:opacity-50"
                >
                  {saving ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL 3: Add / Edit Address ================= */}
      {showAddressModal && (
        <div className="fixed inset-0 z-50 bg-charcoal/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-beige max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-beige">
              <h3 className="font-serif text-lg font-bold text-charcoal flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-gold-dark" />
                <span>{editingAddressId ? 'Edit Delivery Address' : 'Add New Delivery Address'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddressModal(false)}
                className="w-8 h-8 rounded-full bg-beige-light hover:bg-beige text-charcoal-muted flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveAddress} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-charcoal mb-1">Recipient Name</label>
                <input
                  type="text"
                  required
                  value={addressFormData.recipientName}
                  onChange={(e) =>
                    setAddressFormData({ ...addressFormData, recipientName: e.target.value })
                  }
                  placeholder="e.g. Ashmit Raj"
                  className="w-full border border-beige-dark rounded-xl p-2.5 bg-white focus:outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <label className="block font-semibold text-charcoal mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  value={addressFormData.street}
                  onChange={(e) =>
                    setAddressFormData({ ...addressFormData, street: e.target.value })
                  }
                  placeholder="e.g. Lovely Professional University (LPU), Jalandhar - Delhi G.T. Road"
                  className="w-full border border-beige-dark rounded-xl p-2.5 bg-white focus:outline-none focus:border-burgundy"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-charcoal mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={addressFormData.city}
                    onChange={(e) =>
                      setAddressFormData({ ...addressFormData, city: e.target.value })
                    }
                    placeholder="e.g. Phagwara"
                    className="w-full border border-beige-dark rounded-xl p-2.5 bg-white focus:outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-charcoal mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={addressFormData.state}
                    onChange={(e) =>
                      setAddressFormData({ ...addressFormData, state: e.target.value })
                    }
                    placeholder="e.g. Punjab"
                    className="w-full border border-beige-dark rounded-xl p-2.5 bg-white focus:outline-none focus:border-burgundy"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-charcoal mb-1">Postal / PIN Code</label>
                  <input
                    type="text"
                    required
                    value={addressFormData.postalCode}
                    onChange={(e) =>
                      setAddressFormData({ ...addressFormData, postalCode: e.target.value })
                    }
                    placeholder="e.g. 144411"
                    className="w-full border border-beige-dark rounded-xl p-2.5 bg-white focus:outline-none focus:border-burgundy"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-charcoal mb-1">Country</label>
                  <input
                    type="text"
                    required
                    value={addressFormData.country}
                    onChange={(e) =>
                      setAddressFormData({ ...addressFormData, country: e.target.value })
                    }
                    placeholder="India"
                    className="w-full border border-beige-dark rounded-xl p-2.5 bg-white focus:outline-none focus:border-burgundy"
                  />
                </div>
              </div>

              <div className="pt-1">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addressFormData.isDefault}
                    onChange={(e) =>
                      setAddressFormData({ ...addressFormData, isDefault: e.target.checked })
                    }
                    className="accent-burgundy w-4 h-4 rounded"
                  />
                  <span className="text-xs text-charcoal font-medium">
                    Make this my primary / default delivery address
                  </span>
                </label>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-beige">
                <button
                  type="button"
                  onClick={() => setShowAddressModal(false)}
                  className="px-4 py-2 border border-beige-dark rounded-xl text-charcoal hover:bg-beige transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-burgundy hover:bg-burgundy-dark text-white font-semibold rounded-xl transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Address'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
