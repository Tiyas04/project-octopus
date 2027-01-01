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
import { HW_COLORS, type RecipeDTO } from "@dayspace/shared";
import {
  HwKeycap,
  HwModule,
  HwTicket,
  HwUnitHeader,
  HwWell,
  MONO_FONT,
} from "@/components/HardwareUI";
import { useAppData } from "@/providers/AppDataProvider";

const PRESETS = ["Pasta", "Curry", "Ramen", "Salad"];

export default function FoodScreen() {
  const router = useRouter();
  const { client, snapshot, loading, refresh, notify } = useAppData();

  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<RecipeDTO[]>([]);
  const [viewing, setViewing] = useState<{ recipe: RecipeDTO; isSaved: boolean } | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [prepMin, setPrepMin] = useState("25");
  const [servings, setServings] = useState("2");
  const [ingText, setIngText] = useState("");
  const [stepsText, setStepsText] = useState("");

  const savedRecipes = snapshot?.recipes ?? [];

  const runSearch = async (term: string) => {
    const q = term.trim();
    if (!q) return;
    setQuery(q);
    setSearching(true);
    try {
      const data = await client.searchFood(q);
      setResults(data.results);
    } finally {
      setSearching(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCuisine("");
    setPrepMin("25");
    setServings("2");
    setIngText("");
    setStepsText("");
    setShowForm(false);
  };

  const openEdit = (rec: RecipeDTO) => {
    setViewing(null);
    setEditingId(rec.id);
    setTitle(rec.title);
    setCuisine(rec.cuisine);
    setPrepMin(String(rec.prepMinutes));
    setServings(String(rec.servings));
    setIngText(rec.ingredients.join("\n"));
    setStepsText(rec.instructions.join("\n"));
    setShowForm(true);
  };

  const submitForm = async () => {
    if (!title.trim()) return;
    const ingredients = ingText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const instructions = stepsText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const patch = {
      title: title.trim(),
      cuisine: cuisine.trim() || "Home Kitchen",
      category: "Meal",
      prepMinutes: Math.max(1, Number(prepMin) || 20),
      servings: Math.max(1, Number(servings) || 2),
      ingredients: ingredients.length ? ingredients : ["Add ingredients"],
      instructions: instructions.length ? instructions : ["Add steps"],
    };
    if (editingId) {
      await client.updateRecipe(editingId, patch);
      notify("RECIPE UPDATED");
    } else {
      await client.createRecipe({
        ...patch,
        imageUrl: "https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg",
        saved: true,
        collection: "Personal Recipes",
      });
      notify("RECIPE SAVED");
    }
    resetForm();
    await refresh();
  };

  const saveResult = async (rec: RecipeDTO) => {
    const { id: _ignore, ...rest } = rec;
    void _ignore;
    await client.createRecipe({ ...rest, saved: true });
    setViewing(null);
    await refresh();
    notify("SAVED TO COOKBOOK");
  };

  const removeRecipe = async (id: string) => {
    await client.deleteRecipe(id);
    if (viewing?.recipe.id === id) setViewing(null);
    await refresh();
    notify("RECIPE DELETED");
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      >
        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader
            code="KTC-13"
            label="FOOD & RECIPES"
            ledColor="#D95124"
            right={
              <HwKeycap
                label="Back"
                onPress={() => router.back()}
                style={{ paddingHorizontal: 10, paddingVertical: 5 }}
                textStyle={{ fontSize: 9 }}
              />
            }
          />
          <Text style={styles.heading}>Cookbook Box</Text>

          <View style={styles.row}>
            <HwWell style={{ flex: 1, paddingVertical: 7, paddingHorizontal: 10 }}>
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search TheMealDB..."
                placeholderTextColor={HW_COLORS.subtle}
                style={styles.input}
                onSubmitEditing={() => void runSearch(query)}
              />
            </HwWell>
            <HwKeycap
              variant="orange"
              label={searching ? "..." : "Find"}
              onPress={() => void runSearch(query)}
            />
          </View>

          <View style={styles.row}>
            {PRESETS.map((p) => (
              <HwKeycap
                key={p}
                label={p}
                onPress={() => void runSearch(p)}
                style={{ flex: 1, paddingVertical: 6, paddingHorizontal: 4 }}
                textStyle={{ fontSize: 9 }}
              />
            ))}
          </View>

          <HwKeycap
            variant={showForm ? "dark" : "light"}
            label={showForm ? "Close Editor" : "+ Write Recipe"}
            onPress={() => (showForm ? resetForm() : setShowForm(true))}
          />
        </HwModule>

        {showForm && (
          <HwModule style={{ gap: 8 }}>
            <HwUnitHeader
              code="EDIT"
              label={editingId ? "UPDATE CARD" : "NEW CARD"}
              ledColor={HW_COLORS.orange}
            />
            <HwWell style={{ gap: 8 }}>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Recipe title"
                style={styles.wellInput}
              />
              <View style={styles.row}>
                <TextInput
                  value={cuisine}
                  onChangeText={setCuisine}
                  placeholder="Cuisine"
                  style={[styles.wellInput, { flex: 1 }]}
                />
                <TextInput
                  value={prepMin}
                  onChangeText={setPrepMin}
                  keyboardType="number-pad"
                  placeholder="Min"
                  style={[styles.wellInput, { width: 64 }]}
                />
                <TextInput
                  value={servings}
                  onChangeText={setServings}
                  keyboardType="number-pad"
                  placeholder="Srv"
                  style={[styles.wellInput, { width: 64 }]}
                />
              </View>
              <TextInput
                value={ingText}
                onChangeText={setIngText}
                multiline
                placeholder="Ingredients (one per line)"
                style={[styles.wellInput, { minHeight: 80, textAlignVertical: "top" }]}
              />
              <TextInput
                value={stepsText}
                onChangeText={setStepsText}
                multiline
                placeholder="Method steps (one per line)"
                style={[styles.wellInput, { minHeight: 90, textAlignVertical: "top" }]}
              />
              <HwKeycap
                variant="orange"
                label={editingId ? "Save Changes" : "Print Card"}
                onPress={() => void submitForm()}
              />
            </HwWell>
          </HwModule>
        )}

        {results.length > 0 && (
          <HwModule style={{ gap: 10 }}>
            <HwUnitHeader
              code="LIVE"
              label={`THEMEALDB (${results.length})`}
              ledColor="#D95124"
            />
            <HwWell style={{ gap: 8 }}>
              {results.map((rec) => (
                <HwTicket key={rec.id} style={{ gap: 8 }}>
                  <View style={styles.cardRow}>
                    <Image source={{ uri: rec.imageUrl }} style={styles.thumb} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.meta}>
                        {rec.cuisine.toUpperCase()} · {rec.category.toUpperCase()}
                      </Text>
                      <Text style={styles.title} numberOfLines={2}>
                        {rec.title}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.row}>
                    <HwKeycap
                      label="Open"
                      onPress={() => setViewing({ recipe: rec, isSaved: false })}
                      style={{ flex: 1, paddingVertical: 7 }}
                      textStyle={{ fontSize: 9.5 }}
                    />
                    <HwKeycap
                      variant="orange"
                      label="Save"
                      onPress={() => void saveResult(rec)}
                      style={{ flex: 1, paddingVertical: 7 }}
                      textStyle={{ fontSize: 9.5 }}
                    />
                  </View>
                </HwTicket>
              ))}
            </HwWell>
          </HwModule>
        )}

        <HwModule style={{ gap: 10 }}>
          <HwUnitHeader
            code="BOX"
            label={`SAVED (${savedRecipes.length})`}
            ledColor="#D95124"
          />
          <HwWell style={{ gap: 8 }}>
            {savedRecipes.length === 0 ? (
              <HwTicket style={{ alignItems: "center", paddingVertical: 20 }}>
                <Text style={styles.empty}>{"//"} NO SAVED RECIPES</Text>
              </HwTicket>
            ) : (
              savedRecipes.map((rec) => (
                <HwTicket key={rec.id} style={{ gap: 8 }}>
                  <View style={styles.cardRow}>
                    {rec.imageUrl.startsWith("http") ? (
                      <Image source={{ uri: rec.imageUrl }} style={styles.thumb} />
                    ) : null}
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.meta}>
                        {rec.cuisine.toUpperCase()} · {rec.prepMinutes}M · {rec.servings} SRV
                      </Text>
                      <Text style={styles.title} numberOfLines={2}>
                        {rec.title}
                      </Text>
                      <Text style={styles.sub}>{rec.ingredients.length} ingredients</Text>
                    </View>
                  </View>
                  <View style={styles.row}>
                    <HwKeycap
                      label="Open"
                      onPress={() => setViewing({ recipe: rec, isSaved: true })}
                      style={{ flex: 1, paddingVertical: 7 }}
                      textStyle={{ fontSize: 9.5 }}
                    />
                    <HwKeycap
                      label="Edit"
                      onPress={() => openEdit(rec)}
                      style={{ flex: 1, paddingVertical: 7 }}
                      textStyle={{ fontSize: 9.5 }}
                    />
                    <HwKeycap
                      label="Del"
                      onPress={() => void removeRecipe(rec.id)}
                      style={{ paddingVertical: 7, paddingHorizontal: 14 }}
                      textStyle={{ fontSize: 9.5, color: HW_COLORS.orange }}
                    />
                  </View>
                </HwTicket>
              ))
            )}
          </HwWell>
        </HwModule>
      </ScrollView>

      {/* Full Recipe Modal */}
      <Modal
        visible={Boolean(viewing)}
        animationType="slide"
        transparent
        onRequestClose={() => setViewing(null)}
      >
        <View style={styles.modalBackdrop}>
          <SafeAreaView style={styles.modalSheet}>
            {viewing && (
              <ScrollView contentContainerStyle={{ padding: 14, gap: 12 }}>
                <HwUnitHeader
                  code="KTC-13"
                  label={viewing.recipe.cuisine.toUpperCase()}
                  ledColor="#D95124"
                  right={
                    <HwKeycap
                      label="Close"
                      onPress={() => setViewing(null)}
                      style={{ paddingHorizontal: 10, paddingVertical: 5 }}
                      textStyle={{ fontSize: 9 }}
                    />
                  }
                />
                {viewing.recipe.imageUrl.startsWith("http") ? (
                  <Image source={{ uri: viewing.recipe.imageUrl }} style={styles.heroImg} />
                ) : null}
                <Text style={styles.heading}>{viewing.recipe.title}</Text>
                <Text style={styles.meta}>
                  {viewing.recipe.prepMinutes} MIN · SERVES {viewing.recipe.servings}
                </Text>

                <View style={styles.row}>
                  {viewing.isSaved ? (
                    <>
                      <HwKeycap
                        label="Edit"
                        onPress={() => openEdit(viewing.recipe)}
                        style={{ flex: 1 }}
                      />
                      <HwKeycap
                        label="Delete"
                        onPress={() => void removeRecipe(viewing.recipe.id)}
                        style={{ flex: 1 }}
                        textStyle={{ color: HW_COLORS.orange }}
                      />
                    </>
                  ) : (
                    <HwKeycap
                      variant="orange"
                      label="Save to Cookbook"
                      onPress={() => void saveResult(viewing.recipe)}
                      style={{ flex: 1 }}
                    />
                  )}
                </View>

                <HwTicket style={{ gap: 6 }}>
                  <Text style={styles.sectionHead}>
                    INGREDIENTS ({viewing.recipe.ingredients.length})
                  </Text>
                  {viewing.recipe.ingredients.map((ing, i) => (
                    <Text key={i} style={styles.bodyText}>
                      • {ing}
                    </Text>
                  ))}
                </HwTicket>

                <HwTicket style={{ gap: 8 }}>
                  <Text style={styles.sectionHead}>
                    METHOD ({viewing.recipe.instructions.length} STEPS)
                  </Text>
                  {viewing.recipe.instructions.map((step, i) => (
                    <Text key={i} style={styles.bodyText}>
                      {i + 1}. {step}
                    </Text>
                  ))}
                </HwTicket>
              </ScrollView>
            )}
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "transparent" },
  scroll: { padding: 14, gap: 14, maxWidth: 1440, width: "100%", alignSelf: "center" },
  heading: { fontSize: 25, fontWeight: "800", letterSpacing: -0.5, color: HW_COLORS.ink },
  row: { flexDirection: "row", gap: 6, alignItems: "center" },
  input: { fontSize: 14, fontWeight: "600", color: HW_COLORS.ink },
  wellInput: {
    backgroundColor: HW_COLORS.ticket,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "rgba(24,25,27,0.16)",
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13.5,
    color: HW_COLORS.ink,
  },
  cardRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  thumb: { width: 64, height: 64, borderRadius: 6, backgroundColor: HW_COLORS.well },
  heroImg: { width: "100%", height: 210, borderRadius: 8, backgroundColor: HW_COLORS.well },
  meta: { fontFamily: MONO_FONT, fontSize: 9, fontWeight: "700", color: "#D95124" },
  title: { fontSize: 15.5, fontWeight: "700", color: HW_COLORS.ink },
  sub: { fontSize: 11.5, color: HW_COLORS.muted },
  empty: { fontFamily: MONO_FONT, fontSize: 10, letterSpacing: 1.5, color: HW_COLORS.subtle },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(12,13,15,0.75)", justifyContent: "flex-end" },
  modalSheet: {
    backgroundColor: HW_COLORS.panelTop,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: "90%",
    borderTopWidth: 2,
    borderTopColor: HW_COLORS.ink,
  },
  sectionHead: { fontFamily: MONO_FONT, fontSize: 10, fontWeight: "700", color: "#D95124", letterSpacing: 1.4 },
  bodyText: { fontSize: 14, lineHeight: 21, color: HW_COLORS.ink },
});
