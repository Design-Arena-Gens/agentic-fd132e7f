import { type FormEvent, useState } from 'react';

import { FinancialPreferencesForm } from '../components/settings/FinancialPreferencesForm';
import { PublicProfileForm } from '../components/settings/PublicProfileForm';
import { useAuth } from '../context/AuthContext';

export const SettingsPage = () => {
  const { user, updateProfile, updatePreferences } = useAuth();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPreferences, setSavingPreferences] = useState(false);

  if (!user) {
    return null;
  }

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setSavingProfile(true);
    try {
      await updateProfile({
        username: formData.get('username') as string,
        email: formData.get('email') as string,
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePreferencesSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setSavingPreferences(true);
    try {
      await updatePreferences({
        full_name: formData.get('full_name') as string,
        currency: formData.get('currency') as string,
        monthly_income_target: formData.get('monthly_income_target') as string,
        savings_goal: formData.get('savings_goal') as string,
      });
    } finally {
      setSavingPreferences(false);
    }
  };

  return (
    <div className="space-y-6">
      <PublicProfileForm user={user} onSubmit={handleProfileSubmit} saving={savingProfile} />
      <FinancialPreferencesForm user={user} onSubmit={handlePreferencesSubmit} saving={savingPreferences} />
    </div>
  );
};
