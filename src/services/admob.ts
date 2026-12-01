import { Capacitor } from '@capacitor/core';
import { AdMob, AdmobConsentStatus, RewardAdPluginEvents } from '@capacitor-community/admob';

const ANDROID_TEST_REWARDED_AD_ID = 'ca-app-pub-3940256099942544/5224354917';
const ANDROID_TEST_INTERSTITIAL_AD_ID = 'ca-app-pub-3940256099942544/1033173712';

const REWARDED_AD_UNIT_ID =
  import.meta.env.VITE_ADMOB_REWARDED_ID || ANDROID_TEST_REWARDED_AD_ID;
const INTERSTITIAL_AD_UNIT_ID =
  import.meta.env.VITE_ADMOB_INTERSTITIAL_ID || ANDROID_TEST_INTERSTITIAL_AD_ID;

const IS_TESTING = !import.meta.env.VITE_ADMOB_REWARDED_ID;

let initialized = false;

export async function initAds(): Promise<void> {
  if (!Capacitor.isNativePlatform() || initialized) return;
  try {
    await AdMob.initialize({
      initializeForTesting: IS_TESTING,
    });
    initialized = true;
    try {
      const consentInfo = await AdMob.requestConsentInfo();
      if (
        consentInfo.isConsentFormAvailable &&
        consentInfo.status === AdmobConsentStatus.REQUIRED
      ) {
        await AdMob.showConsentForm();
      }
    } catch {
      // non-blocking consent flow
    }
  } catch {
    // will retry on demand
  }
}

export async function showRewardedAdForLetterHint(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    await new Promise((r) => setTimeout(r, 600));
    return true;
  }

  await initAds();

  return new Promise<boolean>((resolve) => {
    let earned = false;
    let settled = false;

    const cleanupAndResolve = async (
      result: boolean,
      handles: Array<{ remove: () => Promise<void> }>,
    ) => {
      if (settled) return;
      settled = true;
      await Promise.all(handles.map((h) => h.remove().catch(() => {})));
      resolve(result);
    };

    (async () => {
      const handles: Array<{ remove: () => Promise<void> }> = [];
      try {
        handles.push(
          await AdMob.addListener(RewardAdPluginEvents.Rewarded, () => {
            earned = true;
          }),
        );
        handles.push(
          await AdMob.addListener(RewardAdPluginEvents.Dismissed, () => {
            cleanupAndResolve(earned, handles);
          }),
        );
        handles.push(
          await AdMob.addListener(RewardAdPluginEvents.FailedToLoad, () => {
            cleanupAndResolve(false, handles);
          }),
        );
        handles.push(
          await AdMob.addListener(RewardAdPluginEvents.FailedToShow, () => {
            cleanupAndResolve(false, handles);
          }),
        );

        await AdMob.prepareRewardVideoAd({
          adId: REWARDED_AD_UNIT_ID,
          isTesting: IS_TESTING,
        });
        await AdMob.showRewardVideoAd();
      } catch {
        cleanupAndResolve(false, handles);
      }
    })();
  });
}

export async function showLightInterstitial(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  await initAds();
  try {
    await AdMob.prepareInterstitial({
      adId: INTERSTITIAL_AD_UNIT_ID,
      isTesting: IS_TESTING,
    });
    await AdMob.showInterstitial();
  } catch {
    // non-blocking
  }
}
