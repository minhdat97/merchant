import { AccountIntegrationTab } from "@/modules/account/components/account-integration-tab";
import { AccountKycOnboarding } from "@/modules/account/components/account-kyc-onboarding";
import { AccountPasswordTab } from "@/modules/account/components/account-password-tab";
import { AccountProfileTab } from "@/modules/account/components/account-profile-tab";
import type { AccountTabKey } from "@/modules/account/account-tabs";
import type { KYCStatus, KYCPayload } from "@/state/auth/auth.types";

interface AccountInfoTabContentProps {
  activeTab: AccountTabKey;
  canWrite: boolean;
  writeBlockedReason?: string | null;
  kycStatus: KYCStatus;
  authLoading: boolean;
  authError: string | null;
  merchantId: string;
  merchantName: string;
  loading: boolean;
  saving: boolean;
  contactName: string;
  contactPhone: string;
  email: string;
  address: string;
  oldPassword: string;
  newPassword: string;
  integrationLoading: boolean;
  partnerId: string;
  publicKeyMerchant: string;
  payinCallbackURL: string;
  payoutCallbackURL: string;
  onContactNameChange: (value: string) => void;
  onContactPhoneChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onAddressChange: (value: string) => void;
  onSaveProfile: () => void;
  onOldPasswordChange: (value: string) => void;
  onNewPasswordChange: (value: string) => void;
  onChangePassword: () => void;
  onPartnerIdChange: (value: string) => void;
  onPublicKeyMerchantChange: (value: string) => void;
  onPayinCallbackURLChange: (value: string) => void;
  onPayoutCallbackURLChange: (value: string) => void;
  onSaveIntegration: () => void;
  onSubmitKyc: (payload: KYCPayload) => void;
}

export function AccountInfoTabContent({
  activeTab,
  canWrite,
  writeBlockedReason,
  kycStatus,
  authLoading,
  authError,
  merchantId,
  merchantName,
  loading,
  saving,
  contactName,
  contactPhone,
  email,
  address,
  oldPassword,
  newPassword,
  integrationLoading,
  partnerId,
  publicKeyMerchant,
  payinCallbackURL,
  payoutCallbackURL,
  onContactNameChange,
  onContactPhoneChange,
  onEmailChange,
  onAddressChange,
  onSaveProfile,
  onOldPasswordChange,
  onNewPasswordChange,
  onChangePassword,
  onPartnerIdChange,
  onPublicKeyMerchantChange,
  onPayinCallbackURLChange,
  onPayoutCallbackURLChange,
  onSaveIntegration,
  onSubmitKyc,
}: AccountInfoTabContentProps) {
  if (activeTab === "kyc") {
    return (
      <AccountKycOnboarding
        status={kycStatus}
        loading={authLoading}
        error={authError}
        defaultMerchantName={merchantName}
        defaultContactName={contactName}
        defaultPhone={contactPhone}
        defaultSettlementMails={email}
        onSubmit={onSubmitKyc}
      />
    );
  }

  if (activeTab === "profile") {
    return (
      <AccountProfileTab
        loading={loading}
        saving={saving}
        canWrite={canWrite}
        writeBlockedReason={writeBlockedReason}
        merchantId={merchantId}
        merchantName={merchantName}
        contactName={contactName}
        contactPhone={contactPhone}
        email={email}
        address={address}
        onContactNameChange={onContactNameChange}
        onContactPhoneChange={onContactPhoneChange}
        onEmailChange={onEmailChange}
        onAddressChange={onAddressChange}
        onSave={onSaveProfile}
      />
    );
  }

  if (activeTab === "password") {
    return (
      <AccountPasswordTab
        oldPassword={oldPassword}
        newPassword={newPassword}
        onOldPasswordChange={onOldPasswordChange}
        onNewPasswordChange={onNewPasswordChange}
        onSubmit={onChangePassword}
      />
    );
  }

  return (
    <AccountIntegrationTab
      loading={integrationLoading}
      saving={saving}
      canWrite={canWrite}
      writeBlockedReason={writeBlockedReason}
      partnerId={partnerId}
      publicKeyMerchant={publicKeyMerchant}
      payinCallbackURL={payinCallbackURL}
      payoutCallbackURL={payoutCallbackURL}
      onPartnerIdChange={onPartnerIdChange}
      onPublicKeyMerchantChange={onPublicKeyMerchantChange}
      onPayinCallbackURLChange={onPayinCallbackURLChange}
      onPayoutCallbackURLChange={onPayoutCallbackURLChange}
      onSave={onSaveIntegration}
    />
  );
}
