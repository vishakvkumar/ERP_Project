'use client';

import React, { createContext, useContext, useState } from 'react';
import { User, Tenant } from '../types';
import { INITIAL_USERS, INITIAL_TENANTS } from './seed-data';

interface TenantContextType {
  activeTenant: Tenant | undefined;
  activeUser: User;
  allUsers: User[];
  allTenants: Tenant[];
  switchUser: (userId: string) => void;
  switchTenant: (tenantId: string) => void;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export const TenantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allUsers] = useState<User[]>(INITIAL_USERS);
  const [allTenants] = useState<Tenant[]>(INITIAL_TENANTS);
  
  // Default to Company Admin for Tenant 1 (Sophia Sterling)
  const [activeUser, setActiveUser] = useState<User>(INITIAL_USERS[1]);
  const [activeTenant, setActiveTenant] = useState<Tenant | undefined>(
    INITIAL_TENANTS.find(t => t.id === INITIAL_USERS[1].tenantId)
  );

  const switchUser = (userId: string) => {
    const user = allUsers.find(u => u.id === userId);
    if (user) {
      setActiveUser(user);
      if (user.role === 'super_admin') {
        setActiveTenant(allTenants[0]);
      } else if (user.tenantId) {
        const tenant = allTenants.find(t => t.id === user.tenantId);
        setActiveTenant(tenant);
      }
    }
  };

  const switchTenant = (tenantId: string) => {
    const tenant = allTenants.find(t => t.id === tenantId);
    if (tenant) {
      setActiveTenant(tenant);
      const matchingUser = allUsers.find(u => u.tenantId === tenantId);
      if (matchingUser) {
        setActiveUser(matchingUser);
      }
    }
  };

  return (
    <TenantContext.Provider value={{
      activeTenant,
      activeUser,
      allUsers,
      allTenants,
      switchUser,
      switchTenant
    }}>
      {children}
    </TenantContext.Provider>
  );
};

export const useTenant = () => {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
};
