import { useEffect, useMemo, useState } from "react";
import { SHA256 } from "crypto-js";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { useKycWriteGuard } from "@/core/auth/use-kyc-write-guard";
import { AccountInfoTabContent } from "@/modules/account/components/account-info-tab-content";
import { AccountSectionNav } from "@/modules/account/components/account-section-nav";
import {
  type AccountTabKey,
  isAccountTabKey,
  resolveAccountFallbackTab,
} from "@/modules/account/account-tabs";
import { authSagaAction } from "@/state/auth/auth.saga";
import {
  selectAuthError,
  selectAuthLoading,
  selectMerchantInfo,
  selectUser,
} from "@/state/auth/auth.slice";
import type { KYCPayload } from "@/state/auth/auth.types";
import { merchantAccountSagaAction } from "@/modules/account/state/merchant-account.saga";
import {
  selectMerchantAccount,
  selectMerchantAccountLoading,
  selectMerchantAccountSaving,
  selectMerchantIntegrationKey,
  selectMerchantIntegrationLoading,
} from "@/modules/account/state/merchant-account.slice";

export default function AccountInfoPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useAppSelector(selectUser);
  const authMerchantInfo = useAppSelector(selectMerchantInfo);
  const merchant = useAppSelector(selectMerchantAccount);
  const loading = useAppSelector(selectMerchantAccountLoading);
  const saving = useAppSelector(selectMerchantAccountSaving);
  const integrationLoading = useAppSelector(selectMerchantIntegrationLoading);
  const integration = useAppSelector(selectMerchantIntegrationKey);
  const authLoading = useAppSelector(selectAuthLoading);
  const authError = useAppSelector(selectAuthError);
  const { canWrite, kycStatus, writeBlockedReason } = useKycWriteGuard();

  const [activeTab, setActiveTab] = useState<AccountTabKey>("kyc");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [partnerId, setPartnerId] = useState("");
  const [publicKeyMerchant, setPublicKeyMerchant] = useState("");
  const [payinCallbackURL, setPayinCallbackURL] = useState("");
  const [payoutCallbackURL, setPayoutCallbackURL] = useState("");

  const merchantId = useMemo(
    () => user?.merchantId || (authMerchantInfo?.merchantId as string) || "",
    [authMerchantInfo?.merchantId, user?.merchantId],
  );
  const merchantName =
    (merchant?.merchant_name as string) ||
    (merchant?.merchantName as string) ||
    "";
  const tabFromQuery = searchParams.get("tab");

  useEffect(() => {
    const nextTab = isAccountTabKey(tabFromQuery)
      ? tabFromQuery
      : resolveAccountFallbackTab(kycStatus);
    setActiveTab((currentTab) =>
      currentTab === nextTab ? currentTab : nextTab,
    );
  }, [kycStatus, tabFromQuery]);
  useEffect(() => {
    if (!merchantId) return;
    dispatch(merchantAccountSagaAction.getMerchantDetail(merchantId));
    dispatch(merchantAccountSagaAction.getIntegrationKey());
  }, [dispatch, merchantId]);
  useEffect(() => {
    if (!merchant) return;
    setContactName((merchant.contact_name as string) || "");
    setContactPhone((merchant.contact_phone as string) || "");
    setEmail((merchant.email as string) || "");
    setAddress((merchant.address as string) || "");
  }, [merchant]);
  useEffect(() => {
    if (!integration) return;
    setPartnerId(integration.partnerId || "");
    setPublicKeyMerchant(integration.publicKeyMerchant || "");
    setPayinCallbackURL(integration.payinCallbackURL || "");
    setPayoutCallbackURL(integration.payoutCallbackURL || "");
  }, [integration]);

  const handleTabChange = (nextTab: AccountTabKey) => {
    setActiveTab((currentTab) =>
      currentTab === nextTab ? currentTab : nextTab,
    );

    if (searchParams.get("tab") === nextTab) return;

    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("tab", nextTab);
    setSearchParams(nextParams, { replace: true });
  };

  const handleSaveProfile = () => {
    if (!canWrite || !merchantId) return;
    dispatch(
      merchantAccountSagaAction.updateMerchant(
        {
          merchantId,
          contact_name: contactName,
          contact_phone: contactPhone,
          email,
          address,
        },
        () => window.alert("Cập nhật thông tin thành công"),
        () => dispatch(merchantAccountSagaAction.getMerchantDetail(merchantId)),
      ),
    );
  };

  const handleSaveIntegration = () => {
    if (!canWrite) return;
    dispatch(
      merchantAccountSagaAction.saveIntegrationKey(
        { partnerId, publicKeyMerchant, payinCallbackURL, payoutCallbackURL },
        () => {
          window.alert("Cập nhật integration key thành công");
          dispatch(merchantAccountSagaAction.getIntegrationKey());
        },
      ),
    );
  };

  const handleChangePassword = () => {
    if (!oldPassword || !newPassword) return;
    dispatch(
      authSagaAction.changePassword(
        {
          oldPassword: SHA256(oldPassword).toString(),
          newPassword: SHA256(newPassword).toString(),
        },
        () => window.alert("Đổi mật khẩu thành công. Vui lòng đăng nhập lại."),
      ),
    );
  };

  const handleSubmitKyc = (payload: KYCPayload) =>
    dispatch(authSagaAction.kyc(payload));

  return (
    <div className="space-y-4 px-4 lg:px-6">
      <h2 className="text-2xl font-semibold tracking-tight">
        {t("accountInfo.title")}
      </h2>

      <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <AccountSectionNav
          value={activeTab}
          kycStatus={kycStatus}
          onChange={handleTabChange}
        />
        <div className="min-w-0">
          <AccountInfoTabContent
            activeTab={activeTab}
            canWrite={canWrite}
            writeBlockedReason={writeBlockedReason}
            kycStatus={kycStatus}
            authLoading={authLoading}
            authError={authError}
            merchantId={merchantId}
            merchantName={merchantName}
            loading={loading}
            saving={saving}
            contactName={contactName}
            contactPhone={contactPhone}
            email={email}
            address={address}
            oldPassword={oldPassword}
            newPassword={newPassword}
            integrationLoading={integrationLoading}
            partnerId={partnerId}
            publicKeyMerchant={publicKeyMerchant}
            payinCallbackURL={payinCallbackURL}
            payoutCallbackURL={payoutCallbackURL}
            onContactNameChange={setContactName}
            onContactPhoneChange={setContactPhone}
            onEmailChange={setEmail}
            onAddressChange={setAddress}
            onSaveProfile={handleSaveProfile}
            onOldPasswordChange={setOldPassword}
            onNewPasswordChange={setNewPassword}
            onChangePassword={handleChangePassword}
            onPartnerIdChange={setPartnerId}
            onPublicKeyMerchantChange={setPublicKeyMerchant}
            onPayinCallbackURLChange={setPayinCallbackURL}
            onPayoutCallbackURLChange={setPayoutCallbackURL}
            onSaveIntegration={handleSaveIntegration}
            onSubmitKyc={handleSubmitKyc}
          />
        </div>
      </div>
    </div>
  );
}
