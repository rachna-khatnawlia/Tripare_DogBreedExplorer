import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import BreedGallery from "@/components/BreedDetails/BreedGallery";
import BreedHero from "@/components/BreedDetails/BreedHero";
import DetailTabBar, {
  type DetailTab,
} from "@/components/BreedDetails/DetailTabBar";
import OverviewTab from "@/components/BreedDetails/OverviewTab";
import TraitsTab from "@/components/BreedDetails/TraitsTab";
import ErrorBoundary from "@/components/Common/ErrorBoundary";
import StatusView from "@/components/Common/StatusView";
import Strings from "@/constants/strings";
import { useTheme } from "@/hooks/use-theme";
import type { BreedDetailsScreenProps } from "@/navigation/types";
import { useBreedStore } from "@/store/useBreedStore";
import { commonStyles } from "@/styles/commonStyles";
import {
  contentMaxWidth,
  horizontalPadding,
  moderateScaleVertical,
} from "@/styles/responsiveSize";

const BreedDetailsScreen = ({ route, navigation }: BreedDetailsScreenProps) => {
  const { id } = route?.params;
  const theme = useTheme();

  const breed = useBreedStore((s) => s?.breedsById[id]); // Cached record → instant render
  const refreshSingleBreed = useBreedStore((s) => s?.refreshSingleBreed);

  console.log(breed,"breed")
  const [loading, setLoading] = useState(!breed); // Only block the screen when nothing is cached
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");

  // Show cached data immediately, then refresh this breed from /breeds/:id in the background
  const loadBreed = async () => {
    setLoading(true);
    await refreshSingleBreed(id);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    refreshSingleBreed(id)?.finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [id, refreshSingleBreed]);

  const breedName = breed?.attributes?.name;
  useEffect(() => {
    if (breedName) navigation.setOptions({ title: breedName });
  }, [breedName, navigation]);

  if (!breed) {
    return (
      <View style={[commonStyles.flex1, { backgroundColor: theme.background }]}>
        {loading ? (
          <StatusView loading message={Strings.LOADING_DETAILS} />
        ) : (
          <StatusView
            title={Strings.BREED_LOAD_FAILED}
            message={Strings.BREED_NOT_CACHED}
            actionTitle={Strings.RETRY}
            onAction={loadBreed}
          />
        )}
      </View>
    );
  }

  const attrs = breed?.attributes;

  return (
    <ScrollView
      style={[commonStyles.flex1, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={[commonStyles.centeredContainer, styles.page]}>
        <BreedHero attrs={attrs} />
        <DetailTabBar activeTab={activeTab} onChange={setActiveTab} />

        {/* key resets the boundary when switching tabs */}
        <ErrorBoundary
          key={activeTab}
          title={Strings.TAB_ERROR_TITLE}
          onReset={() => setActiveTab("overview")}
        >
          {activeTab === "overview" && <OverviewTab attrs={attrs} />}
          {activeTab === "traits" && <TraitsTab traits={attrs?.traits} />}
          {activeTab === "gallery" && (
            <BreedGallery images={attrs?.images ?? []} breedName={attrs?.name} />
          )}
        </ErrorBoundary>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingVertical: moderateScaleVertical(16),
    paddingBottom: moderateScaleVertical(36),
  },
  page: {
    maxWidth: contentMaxWidth,
    paddingHorizontal: horizontalPadding,
    gap: moderateScaleVertical(14),
  },
});

export default BreedDetailsScreen;
