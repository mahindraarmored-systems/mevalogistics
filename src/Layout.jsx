import React, { useState } from 'react';
import { Package, Bell, ChevronDown, LogOut, User, Settings, CheckCircle2 } from 'lucide-react';

export default function Layout({ children, currentScreen, setCurrentScreen, user, onLogout }) {
  // State to manage our new dropdowns
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Helper to toggle profile and close bell
  const toggleProfile = () => {
    setIsProfileOpen(!isProfileOpen);
    setIsNotificationsOpen(false);
  };

  // Helper to toggle bell and close profile
  const toggleNotifications = () => {
    setIsNotificationsOpen(!isNotificationsOpen);
    setIsProfileOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
      
      {/* --- GLOBAL NAVBAR --- */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-200 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          
        
          {/* Brand Logo */}
<div 
  className="flex items-center cursor-pointer"
  onClick={() => currentScreen === 'selection' || currentScreen === 'logistics-login' ? setCurrentScreen('selection') : null}
>
  <img 
    src="http://mahindraarmored.com/images/logo.png" 
    alt="Mahindra Armored"
    className="h-7 w-auto object-contain"
  />
</div>

          {/* Dynamic User Profile & Actions (Only shows if logged in) */}
          {user && (
            <div className="flex items-center gap-5 relative">
              
              {/* NOTIFICATION BELL */}
              <div className="relative">
                <button 
                  onClick={toggleNotifications}
                  className={`cursor-pointer relative p-2 transition-colors rounded-full ${isNotificationsOpen ? 'bg-brand-50 text-brand' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                >
                  <Bell size={20} />
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-brand rounded-full border-2 border-white"></span>
                </button>

                {/* Notification Dropdown Panel */}
                {isNotificationsOpen && (
                  <div className="absolute right-0 mt-3 w-80 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-in slide-in-from-top-2 duration-200">
                    <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                      <h3 className="text-sm font-bold text-gray-900">Recent Activity</h3>
                      <span className="text-xs font-semibold text-brand cursor-pointer hover:text-brand-600 transition-colors">Mark all read</span>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                      {/* Mock Notification 1 */}
                      <div className="p-4 hover:bg-gray-50 cursor-pointer transition-colors flex gap-3">
                        <div className="mt-0.5"><CheckCircle2 size={16} className="text-green-500" /></div>
                        <div>
                          <p className="text-sm text-gray-800"><span className="font-semibold text-gray-900">REQ-2049</span> has been updated to <span className="text-brand font-medium">In Transit</span>.</p>
                          <p className="text-xs text-gray-400 mt-1">2 mins ago</p>
                        </div>
                      </div>
                      {/* Mock Notification 2 */}
                      <div className="p-4 hover:bg-gray-50 cursor-pointer transition-colors flex gap-3">
                        <div className="mt-0.5"><Package size={16} className="text-blue-500" /></div>
                        <div>
                          <p className="text-sm text-gray-800">New vendor quote uploaded for <span className="font-semibold text-gray-900">REQ-2051</span>.</p>
                          <p className="text-xs text-gray-400 mt-1">1 hour ago</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-3 border-t border-gray-100 text-center">
                      <button className="text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors">View All Notifications</button>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="h-8 w-px bg-gray-200"></div>

              {/* USER PROFILE */}
              <div className="relative">
                <div 
                  onClick={toggleProfile}
                  className="flex items-center gap-3 cursor-pointer group select-none"
                >
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-bold text-gray-900 group-hover:text-brand transition-colors">{user.name}</p>
                    <p className="text-xs text-gray-500 font-medium">{user.role}</p>
                  </div>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-sm transition-all duration-300 ${isProfileOpen ? 'ring-2 ring-brand ring-offset-2 bg-brand' : 'group-hover:scale-105 bg-gray-900'}`}>
                    {user.initials}
                  </div>
                  <ChevronDown size={16} className={`text-gray-400 group-hover:text-gray-600 transition-transform duration-300 ${isProfileOpen ? 'rotate-180' : ''}`} />
                </div>

                {/* Profile Dropdown Panel */}
                {isProfileOpen && (
                  <div className="absolute right-0 mt-4 w-56 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-in slide-in-from-top-2 duration-200">
                    <div className="p-4 border-b border-gray-100 bg-gray-50 sm:hidden">
                      <p className="text-sm font-bold text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.role}</p>
                    </div>
                    <div className="p-2">
                      <button className="cursor-pointer w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                        <User size={16} className="text-gray-400" /> My Profile
                      </button>
                      <button className="cursor-pointer w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                        <Settings size={16} className="text-gray-400" /> Settings
                      </button>
                      
                      <div className="h-px bg-gray-100 my-2"></div>
                      
                      <button 
                        onClick={() => {
                          setIsProfileOpen(false);
                          onLogout();
                        }}
                        className="cursor-pointer w-full flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <LogOut size={16} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      </nav>

      {/* --- INJECTED PAGE CONTENT --- */}
      <main className="flex-grow flex flex-col">
        {children}
      </main>

      {/* --- GLOBAL FOOTER --- */}
      <footer className="py-8 border-t border-gray-200 text-center px-6 mt-auto bg-white">
        <div className="max-w-4xl mx-auto space-y-2">
          <p className="text-sm text-gray-500 font-semibold tracking-wide uppercase">
            Mahindra Emirates Vehicle Armouring
          </p>
          <div className="flex items-center justify-center gap-3 text-xs text-gray-400">
            <span>Movement Management System</span>
            <span>•</span>
            <span>UAE Facility</span>
            <span>•</span>
            <span>© 2026</span>
          </div>
        </div>
      </footer>

    </div>
  );
}