import React, { useState, useEffect } from 'react';
import ProfileCard from './components/ProfileCard';
import StatusMessage from './components/StatusMessage';

const PROFILES = [
  {
    id: 'visually-challenged',
    name: 'Visually Challenged',
    icon: '👁️',
    description: 'Enhanced contrast, text size, and screen reader support',
  },
  {
    id: 'hearing-impaired',
    name: 'Hearing Impaired',
    icon: '👂',
    description: 'Visual captions, transcripts, and visual indicators',
  },
  {
    id: 'motor-impaired',
    name: 'Motor Impaired',
    icon: '🖐️',
    description: 'Larger click targets, keyboard navigation, and reduced motion',
  },
  {
    id: 'autistic',
    name: 'Autistic',
    icon: '🧩',
    description: 'Reduced distractions, simplified layouts, and sensory-friendly design',
  },
];

function App() {
  const [activeProfile, setActiveProfile] = useState(null);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    loadActiveProfile();
  }, []);

  const loadActiveProfile = async () => {
    try {
      const result = await chrome.storage.local.get(['activeProfile']);
      if (result.activeProfile) {
        setActiveProfile(result.activeProfile);
        showStatus(`Active: ${formatProfileName(result.activeProfile)}`, 'info');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const handleProfileSelect = async (profileId) => {
    try {
      setActiveProfile(profileId);
      await chrome.storage.local.set({ activeProfile: profileId });

      // Notify content script
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab?.id) {
        chrome.tabs.sendMessage(tab.id, {
          action: 'profileChanged',
          profile: profileId,
        });
      }

      showStatus(`Profile set to: ${formatProfileName(profileId)}`, 'success');
    } catch (error) {
      console.error('Error setting profile:', error);
      showStatus('Error setting profile', 'error');
    }
  };

  const handleDisable = async () => {
    try {
      setActiveProfile(null);
      await chrome.storage.local.remove(['activeProfile']);

      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab?.id) {
        chrome.tabs.sendMessage(tab.id, {
          action: 'profileChanged',
          profile: null,
        });
      }

      showStatus('Ally disabled', 'info');
    } catch (error) {
      console.error('Error disabling profile:', error);
      showStatus('Error disabling profile', 'error');
    }
  };

  const showStatus = (message, type = 'info') => {
    setStatus({ message, type });
    setTimeout(() => {
      setStatus(null);
    }, 3000);
  };

  const formatProfileName = (profileId) => {
    return profileId
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <div className="container">
      <header>
        <h1>Ally</h1>
        <p className="subtitle">Choose your accessibility profile</p>
      </header>

      <div className="profiles">
        {PROFILES.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
            isActive={activeProfile === profile.id}
            onSelect={handleProfileSelect}
          />
        ))}
      </div>

      <div className="actions">
        <button onClick={handleDisable} className="btn btn-secondary">
          Disable Ally
        </button>
        {status && (
          <StatusMessage message={status.message} type={status.type} />
        )}
      </div>
    </div>
  );
}

export default App;

