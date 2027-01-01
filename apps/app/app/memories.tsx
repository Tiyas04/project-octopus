import React, { useState } from "react";
import {
  Image,
  Modal,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { HW_COLORS, type MemoryPhotoDTO } from "@dayspace/shared";
import {
  HwKeycap,
  HwModule,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
} from "@/components/HardwareUI";
import { useAppData } from "@/providers/AppDataProvider";

export default function MemoriesScreen() {
  const router = useRouter();
  const { client, snapshot, loading, refresh, notify } = useAppData();

  const [favOnly, setFavOnly] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [lightbox, setLightbox] = useState<MemoryPhotoDTO | null>(null);

  const photos = (snapshot?.photos ?? []).filter((p) => (favOnly ? p.isFavorite : true));

  const saveFrame = async () => {
    if (!title.trim()) return;
    await client.createMemory({
      title: title.trim(),
      locationName: location.trim() || "Personal Archive",
      caption: caption.trim() || "Archived on DAYSPACE Mobile.",
      imageUrl: imageUrl.trim() || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800",
    });
    setTitle("");
    setLocation("");
    setImageUrl("");
    setCaption("");
    setShowAdd(false);
    await refresh();
    notify("FRAME ARCHIVED");
  };

  const toggleFav = async (photoId: string) => {
    await client.toggleMemoryFavorite(photoId);
    await refresh();
    setLightbox((prev) =>
      prev && prev.id === photoId ? { ...prev, isFavorite: !prev.isFavorite } : prev
    );
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      >
        <HwModule dark style={{ gap: 10 }}>
          <HwUnitHeader
            code="FLM-06"
            label={`35MM DARKROOM (${snapshot?.photos.length ?? 0})`}
            ledColor={HW_COLORS.amber}
            dark
            right={
              <HwKeycap
                variant="dark"
                label="Back"
                onPress={() => router.back()}
                style={{ paddingHorizontal: 10, paddingVertical: 5 }}
                textStyle={{ fontSize: 9 }}
              />
            }
          />
          <Text style={styles.heading}>Memory Vault</Text>

          <View style={styles.row}>
            <HwKeycap
              variant="orange"
              label={showAdd ? "Close Tray" : "+ Archive Frame"}
              onPress={() => setShowAdd((v) => !v)}
              style={{ flex: 1, paddingVertical: 8 }}
            />
            <HwKeycap
              variant={favOnly ? "orange" : "dark"}
              label={favOnly ? "★ Favs On" : "☆ Favs"}
              onPress={() => setFavOnly((v) => !v)}
              style={{ paddingVertical: 8, paddingHorizontal: 14 }}
            />
          </View>

          {showAdd && (
            <HwWell dark style={{ gap: 8 }}>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Frame title..."
                placeholderTextColor="#6A6962"
                style={styles.input}
              />
              <TextInput
                value={location}
                onChangeText={setLocation}
                placeholder="Location..."
                placeholderTextColor="#6A6962"
                style={styles.input}
              />
              <TextInput
                value={imageUrl}
                onChangeText={setImageUrl}
                placeholder="Image URL (optional)"
                placeholderTextColor="#6A6962"
                autoCapitalize="none"
                style={styles.input}
              />
              <TextInput
                value={caption}
                onChangeText={setCaption}
                placeholder="Caption..."
                placeholderTextColor="#6A6962"
                style={styles.input}
              />
              <HwKeycap
                variant="orange"
                label="Save Frame"
                disabled={!title.trim()}
                onPress={() => void saveFrame()}
              />
            </HwWell>
          )}
        </HwModule>

        <HwModule dark style={{ gap: 10 }}>
          <HwUnitHeader code="ROLL" label={`${photos.length} FRAMES`} ledColor={HW_COLORS.amber} dark />
          <HwWell dark style={{ gap: 10 }}>
            {photos.length === 0 ? (
              <Text style={styles.empty}>{"//"} EMPTY ROLL — ARCHIVE A FRAME ABOVE</Text>
            ) : (
              photos.map((photo, idx) => (
                <View key={photo.id} style={styles.frameBox}>
                  {/* Film sprocket row */}
                  <View style={styles.sprockets}>
                    {Array.from({ length: 8 }).map((_, s) => (
                      <View key={s} style={styles.sprocket} />
                    ))}
                  </View>

                  {photo.imageUrl.startsWith("http") ? (
                    <Image source={{ uri: photo.imageUrl }} style={styles.photoImg} />
                  ) : (
                    <View style={[styles.photoImg, styles.photoFallback]}>
                      <Text style={styles.empty}>FRAME {idx + 1}</Text>
                    </View>
                  )}

                  <View style={styles.metaRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.frameNum}>
                        {String(idx + 1).padStart(2, "0")}A {"//"} {photo.takenAt}
                      </Text>
                      <Text style={styles.frameTitle}>{photo.title}</Text>
                      <Text style={styles.frameLoc}>{photo.locationName}</Text>
                    </View>
                    <View style={styles.btnCol}>
                      <HwKeycap
                        variant="dark"
                        label="Open"
                        onPress={() => setLightbox(photo)}
                        style={{ paddingVertical: 5, paddingHorizontal: 10 }}
                        textStyle={{ fontSize: 9 }}
                      />
                      <HwKeycap
                        variant={photo.isFavorite ? "orange" : "dark"}
                        label={photo.isFavorite ? "★" : "☆"}
                        onPress={() => void toggleFav(photo.id)}
                        style={{ paddingVertical: 5, paddingHorizontal: 10 }}
                        textStyle={{ fontSize: 11 }}
                      />
                    </View>
                  </View>
                </View>
              ))
            )}
          </HwWell>
        </HwModule>
      </ScrollView>

      <Modal
        visible={Boolean(lightbox)}
        animationType="fade"
        transparent
        onRequestClose={() => setLightbox(null)}
      >
        <View style={styles.modalBackdrop}>
          <HwModule dark style={styles.modalCard}>
            {lightbox && (
              <>
                <HwUnitHeader
                  code="FLM-06"
                  label={lightbox.takenAt}
                  ledColor={HW_COLORS.amber}
                  dark
                  right={
                    <HwKeycap
                      variant="dark"
                      label="Close"
                      onPress={() => setLightbox(null)}
                      style={{ paddingHorizontal: 10, paddingVertical: 5 }}
                      textStyle={{ fontSize: 9 }}
                    />
                  }
                />
                {lightbox.imageUrl.startsWith("http") ? (
                  <Image source={{ uri: lightbox.imageUrl }} style={styles.lightboxImg} />
                ) : null}
                <Text style={styles.heading}>{lightbox.title}</Text>
                <Text style={styles.frameLoc}>
                  {lightbox.locationName} — {lightbox.caption}
                </Text>
                <HwKeycap
                  variant={lightbox.isFavorite ? "orange" : "dark"}
                  label={lightbox.isFavorite ? "★ Favorited" : "☆ Add Favorite"}
                  onPress={() => void toggleFav(lightbox.id)}
                />
              </>
            )}
          </HwModule>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HW_COLORS.graphite },
  scroll: { padding: 14, gap: 14, maxWidth: 1440, width: "100%", alignSelf: "center" },
  heading: { fontSize: 25, fontWeight: "800", letterSpacing: -0.5, color: HW_COLORS.silk },
  row: { flexDirection: "row", gap: 8 },
  input: {
    backgroundColor: "#1B1D22",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13.5,
    color: HW_COLORS.silk,
  },
  empty: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    letterSpacing: 1.4,
    color: HW_COLORS.silkMuted,
    textAlign: "center",
    paddingVertical: 20,
  },
  frameBox: {
    backgroundColor: "#191B1F",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.09)",
    padding: 8,
    gap: 8,
  },
  sprockets: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 4 },
  sprocket: { width: 12, height: 5, borderRadius: 1, backgroundColor: "rgba(255,255,255,0.12)" },
  photoImg: { width: "100%", height: 190, borderRadius: 4, backgroundColor: "#0E0F12" },
  photoFallback: { alignItems: "center", justifyContent: "center" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 2 },
  frameNum: { fontFamily: MONO_FONT, fontSize: 9, color: HW_COLORS.amber, fontWeight: "700" },
  frameTitle: { fontSize: 15, fontWeight: "700", color: HW_COLORS.silk },
  frameLoc: { fontSize: 12, color: HW_COLORS.silkMuted },
  btnCol: { flexDirection: "row", gap: 6 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    padding: 16,
  },
  modalCard: { gap: 10 },
  lightboxImg: { width: "100%", height: 280, borderRadius: 6, backgroundColor: "#0B0C0E" },
});
