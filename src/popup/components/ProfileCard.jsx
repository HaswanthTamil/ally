import React from 'react';

function ProfileCard({ profile, isActive, onSelect }) {
  return (
    <div
      className={`profile-card ${isActive ? 'active' : ''}`}
      onClick={() => onSelect(profile.id)}
    >
      <div className="profile-icon">{profile.icon}</div>
      <h3>{profile.name}</h3>
      <p>{profile.description}</p>
    </div>
  );
}

export default ProfileCard;

