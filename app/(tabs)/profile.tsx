import CalendarGrid from "@/components/streak/CalendarGrid";
import StreakCard from "@/components/streak/StreakCard";
import WeeklyProgress from "@/components/streak/WeeklyProgress";
import { MyButton } from "@/components/ui/MyButton";
import { MyInput } from "@/components/ui/MyInput";
import { ScreenLayout } from "@/components/ui/ScreenLayout";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useCrewStore } from "@/src/crews/crews.store";
import { useExerciseStore } from "@/src/exercises/exercises.store";
import { getUserStats, getUserStreak, updateWeeklyTarget } from "@/src/users/user.api";
import { StreakResponse } from "@/src/users/user.types";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Dimensions, TouchableOpacity } from "react-native";
import { LineChart } from "react-native-gifted-charts";
import { ScrollView, Text, XStack, YStack, useTheme } from "tamagui";
import { useAuthStore } from "../../src/auth/auth.store";

const screenWidth = Dimensions.get("window").width;

const WEEKLY_TARGET_OPTIONS = [1, 2, 3, 4, 5, 6, 7];

export default function ProfileScreen() {
  const { user, accessToken, logout, updateUsername } = useAuthStore();
  const router = useRouter();
  const theme = useTheme();

  // Username editing
  const [isEditing, setIsEditing] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Streak
  const [streak, setStreak] = useState<StreakResponse | null>(null);
  const [streakLoading, setStreakLoading] = useState(true);
  const [streakError, setStreakError] = useState<string | null>(null);

  // Target dropdown
  const [targetDropdownOpen, setTargetDropdownOpen] = useState(false);
  const [targetUpdating, setTargetUpdating] = useState(false);

  // --- Stats ---
  const { selectedCrewId } = useCrewStore();
  const { exercises, fetchExercises } = useExerciseStore();
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [exerciseDropdownOpen, setExerciseDropdownOpen] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [statsResponse, setStatsResponse] = useState<any>(null);

  const loadStreak = useCallback(async () => {
    if (!user?.id || !accessToken) {
      setStreakLoading(false);
      return;
    }
    setStreakLoading(true);
    setStreakError(null);
    try {
      const data = await getUserStreak(accessToken, user.id);
      setStreak(data);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to load streak";
      setStreakError(msg);
    } finally {
      setStreakLoading(false);
    }
  }, [user?.id, accessToken]);

  useEffect(() => {
    loadStreak();
  }, [loadStreak]);

  // Fetch exercises for the selected crew
  useEffect(() => {
    if (selectedCrewId) {
      fetchExercises(selectedCrewId);
    }
  }, [selectedCrewId]);

  // Auto-select first exercise when exercises load
  useEffect(() => {
    if (exercises.length > 0 && !selectedExerciseId) {
      setSelectedExerciseId(exercises[0].id);
    }
  }, [exercises]);

  // Fetch stats when exercise or month changes
  useEffect(() => {
    const fetchStats = async () => {
      if (!user?.id || !accessToken || !selectedExerciseId) return;
      setStatsLoading(true);
      setStatsError(null);
      console.log(`[Stats] Fetching: userId=${user.id}, exerciseId=${selectedExerciseId}, month=${selectedMonth}`);
      try {
        const data = await getUserStats(accessToken, user.id, selectedExerciseId, selectedMonth);
        console.log('[Stats] Response:', JSON.stringify(data, null, 2));
        setStatsResponse(data);
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Failed to load stats';
        console.error(`[Stats] Error for userId=${user.id}, exerciseId=${selectedExerciseId}, month=${selectedMonth}:`, msg);
        setStatsError(msg);
      } finally {
        setStatsLoading(false);
      }
    };
    fetchStats();
  }, [user?.id, accessToken, selectedExerciseId, selectedMonth]);

  // Month navigation helpers
  const changeMonth = (delta: number) => {
    const [y, m] = selectedMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };
  const monthDisplayLabel = (() => {
    const [y, m] = selectedMonth.split('-').map(Number);
    return new Date(y, m - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  })();

  const handleLogout = async () => {
    await logout();
    router.replace("/(auth)/login");
  };

  const startEditing = () => {
    setEditUsername(user?.username || "");
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditUsername("");
  };

  const saveUsername = async () => {
    const trimmed = editUsername.trim();
    if (!trimmed || trimmed === user?.username) {
      cancelEditing();
      return;
    }

    setIsSaving(true);
    try {
      await updateUsername(trimmed);
      setIsEditing(false);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to update username";
      Alert.alert("Error", msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleTargetChange = async (newTarget: number) => {
    if (!accessToken) return;
    setTargetDropdownOpen(false);
    setTargetUpdating(true);
    try {
      await updateWeeklyTarget(accessToken, newTarget);
      await loadStreak();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to update target";
      Alert.alert("Error", msg);
    } finally {
      setTargetUpdating(false);
    }
  };

  return (
    <ScreenLayout>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
        <YStack f={1} gap="$5" pb="$8" px="$4" pt="$3">

          {/* HEADER */}
          <YStack mb="$4">
            <Text fontSize={32} fontWeight="900" color="$color">
              PROFILE
            </Text>
            <Text fontSize="$4" color="$gray10">
              Manage your account
            </Text>
          </YStack>

          <YStack gap="$4">

            {/* Username Section */}
            <YStack p="$4" bg="$surface" borderRadius="$4" borderColor="$borderColor" borderWidth={1}>
              <Text color="$gray10" fontSize="$3" mb="$2">Username</Text>

              {isEditing ? (
                <YStack gap="$3">
                  <MyInput
                    value={editUsername}
                    onChangeText={setEditUsername}
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholder="Enter username"
                  />
                  <XStack gap="$3">
                    <MyButton
                      f={1}
                      variant="outline"
                      h={40}
                      onPress={cancelEditing}
                      disabled={isSaving}
                    >
                      <Text color="$color">Cancel</Text>
                    </MyButton>
                    <MyButton
                      f={1}
                      variant="primary"
                      h={40}
                      onPress={saveUsername}
                      disabled={isSaving || !editUsername.trim()}
                    >
                      <Text color="$accentColor" fontWeight="700">
                        {isSaving ? "Saving..." : "Save"}
                      </Text>
                    </MyButton>
                  </XStack>
                  <Text fontSize="$2" color="$gray10">
                    This will be visible to your crew members.
                  </Text>
                </YStack>
              ) : (
                <XStack jc="space-between" ai="center">
                  <Text color="$color" fontSize="$5" fontWeight="700">
                    {user?.username}
                  </Text>
                  <MyButton
                    variant="ghost"
                    w={40}
                    h={40}
                    p={0}
                    jc="center"
                    ai="center"
                    onPress={startEditing}
                  >
                    <IconSymbol name="pencil" size={20} color={theme.colorFocus.get()} />
                  </MyButton>
                </XStack>
              )}
            </YStack>

            {/* ===================== STREAK SECTION ===================== */}
            {streakLoading ? (
              <YStack py="$8" ai="center" jc="center">
                <Text color="$gray10">Loading streak data...</Text>
              </YStack>
            ) : streakError ? (
              <YStack py="$6" ai="center" jc="center" gap="$3">
                <IconSymbol name="exclamationmark.triangle" size={28} color="#EF4444" />
                <Text color="$error" ta="center" fontSize="$3">{streakError}</Text>
                <MyButton variant="outline" onPress={loadStreak}>
                  <Text color="$color">Retry</Text>
                </MyButton>
              </YStack>
            ) : streak ? (
              <YStack gap="$4">
                {/* Streak Card */}
                <StreakCard streak={streak} />

                {/* Weekly Progress Bar */}
                <WeeklyProgress
                  current={streak.weekly.thisWeekCount}
                  target={streak.weekly.target}
                />

                {/* Weekly Target Selector */}
                <YStack zIndex={50}>
                  <Text color="$gray10" fontSize="$2" textTransform="uppercase" letterSpacing={1} mb="$2">
                    Change Weekly Target
                  </Text>
                  <TouchableOpacity onPress={() => setTargetDropdownOpen(!targetDropdownOpen)}>
                    <XStack
                      bg="$surface"
                      borderRadius="$4"
                      borderWidth={1}
                      borderColor="$borderColor"
                      px="$4"
                      py="$3"
                      ai="center"
                      jc="space-between"
                      opacity={targetUpdating ? 0.5 : 1}
                    >
                      <Text color="$color" fontWeight="700" fontSize="$4">
                        {targetUpdating
                          ? "Updating..."
                          : `${streak.weekly.target} day${streak.weekly.target !== 1 ? "s" : ""} / week`}
                      </Text>
                      <IconSymbol
                        name={targetDropdownOpen ? "chevron.up" : "chevron.down"}
                        size={16}
                        color={theme.gray10.get()}
                      />
                    </XStack>
                  </TouchableOpacity>

                  {targetDropdownOpen && (
                    <YStack
                      position="absolute"
                      top="100%"
                      left={0}
                      right={0}
                      zIndex={100}
                      pt="$1"
                    >
                      <YStack
                        bg="$surface"
                        borderRadius="$4"
                        borderWidth={1}
                        borderColor="$borderColor"
                        overflow="hidden"
                        shadowColor="black"
                        shadowOpacity={0.3}
                        shadowRadius={10}
                        elevation={5}
                      >
                        {WEEKLY_TARGET_OPTIONS.map((opt) => (
                          <TouchableOpacity
                            key={opt}
                            onPress={() => handleTargetChange(opt)}
                          >
                            <XStack
                              px="$4"
                              py="$3"
                              ai="center"
                              jc="space-between"
                              bg={streak.weekly.target === opt ? "rgba(249,115,22,0.12)" : "transparent"}
                              borderBottomWidth={opt < 7 ? 1 : 0}
                              borderColor="$borderColor"
                            >
                              <Text
                                color={streak.weekly.target === opt ? "$accent" : "$color"}
                                fontWeight={streak.weekly.target === opt ? "800" : "400"}
                              >
                                {opt} day{opt !== 1 ? "s" : ""} / week
                              </Text>
                              {streak.weekly.target === opt && (
                                <IconSymbol name="checkmark" size={16} color="#F97316" />
                              )}
                            </XStack>
                          </TouchableOpacity>
                        ))}
                      </YStack>
                    </YStack>
                  )}
                </YStack>

                {/* Activity Calendar */}
                <CalendarGrid activeDays={streak.activeDays} />
              </YStack>
            ) : null}

            {/* ===== STATS SECTION ===== */}
            <YStack gap="$4">
              <Text color="$accent" fontSize="$5" fontWeight="900">📊 Stats</Text>

              {/* Exercise Dropdown */}
              <YStack zIndex={50}>
                <Text color="$gray10" fontSize="$2" textTransform="uppercase" letterSpacing={1} mb="$2">Discipline</Text>
                <TouchableOpacity onPress={() => setExerciseDropdownOpen(!exerciseDropdownOpen)}>
                  <XStack
                    bg="$surface" borderRadius="$4" borderWidth={1}
                    borderColor={selectedExerciseId ? "$accent" : "$borderColor"}
                    px="$4" py="$3" ai="center" jc="space-between"
                  >
                    <Text color={selectedExerciseId ? "$accent" : "$color"} fontWeight="700" fontSize="$4">
                      {exercises.find(e => e.id === selectedExerciseId)?.name || 'Select exercise'}
                    </Text>
                    <IconSymbol name={exerciseDropdownOpen ? "chevron.up" : "chevron.down"} size={16} color={theme.gray10.get()} />
                  </XStack>
                </TouchableOpacity>
                {exerciseDropdownOpen && (
                  <YStack position="absolute" top="100%" left={0} right={0} zIndex={100} pt="$1">
                    <YStack bg="$surface" borderRadius="$4" borderWidth={1} borderColor="$borderColor" overflow="hidden"
                      shadowColor="black" shadowOpacity={0.3} shadowRadius={10} elevation={5}
                    >
                      {exercises.map((ex) => (
                        <TouchableOpacity key={ex.id} onPress={() => { setSelectedExerciseId(ex.id); setExerciseDropdownOpen(false); }}>
                          <XStack px="$4" py="$3" ai="center" jc="space-between"
                            bg={selectedExerciseId === ex.id ? "rgba(249,115,22,0.12)" : "transparent"}
                            borderBottomWidth={1} borderColor="$borderColor"
                          >
                            <Text color={selectedExerciseId === ex.id ? "$accent" : "$color"}
                              fontWeight={selectedExerciseId === ex.id ? "800" : "400"}>{ex.name}</Text>
                            <Text fontSize="$2" color="$gray10">{ex.unit}</Text>
                          </XStack>
                        </TouchableOpacity>
                      ))}
                    </YStack>
                  </YStack>
                )}
              </YStack>

              {/* Month Selector */}
              <XStack ai="center" jc="space-between">
                <TouchableOpacity onPress={() => changeMonth(-1)}>
                  <XStack p="$2" bg="$surface" borderRadius="$4" borderWidth={1} borderColor="$borderColor">
                    <IconSymbol name="chevron.left" size={18} color={theme.color.get()} />
                  </XStack>
                </TouchableOpacity>
                <Text color="$color" fontSize="$4" fontWeight="800">{monthDisplayLabel}</Text>
                <TouchableOpacity onPress={() => changeMonth(1)}>
                  <XStack p="$2" bg="$surface" borderRadius="$4" borderWidth={1} borderColor="$borderColor">
                    <IconSymbol name="chevron.right" size={18} color={theme.color.get()} />
                  </XStack>
                </TouchableOpacity>
              </XStack>

              {/* Chart + Data */}
              <YStack p="$4" bg="$surface" borderRadius="$4" borderColor="$borderColor" borderWidth={1} gap="$3" overflow="hidden">
                {statsLoading ? (
                  <YStack py="$6" ai="center" jc="center">
                    <ActivityIndicator color="#F97316" />
                  </YStack>
                ) : statsError ? (
                  <Text color="$error">Stats error: {statsError}</Text>
                ) : statsResponse?.monthlyChart?.values?.length > 0 ? (
                  <YStack gap="$4">
                    {/* Line Chart */}
                    <LineChart
                      data={statsResponse.monthlyChart.values.map((value: number, index: number) => {
                        const raw = statsResponse.monthlyChart.labels[index] || '';
                        // Handle both "2026-01-17" and "2026-01-17T20:00:00" formats
                        const dateOnly = raw.includes('T') ? raw.split('T')[0] : raw;
                        const label = dateOnly.slice(8); // just DD
                        return { value: Math.ceil(value), label };
                      })}
                      height={220}
                      width={screenWidth - 100}
                      spacing={30}
                      initialSpacing={20}
                      endSpacing={10}
                      thickness={3}
                      color="#F97316"
                      startFillColor="rgba(249,115,22,0.3)"
                      endFillColor="rgba(249,115,22,0.05)"
                      startOpacity={0.9}
                      endOpacity={0.1}
                      hideDataPoints={false}
                      dataPointsColor="#F97316"
                      dataPointsRadius={4}
                      yAxisTextStyle={{ color: '#888', fontSize: 10 }}
                      xAxisLabelTextStyle={{ color: '#888', fontSize: 9 }}
                      rulesColor="rgba(255,255,255,0.05)"
                      showVerticalLines
                      verticalLinesColor="rgba(255,255,255,0.05)"
                      curved
                      areaChart
                      stepValue={Math.ceil((Math.max(...statsResponse.monthlyChart.values, 0) || 10) / 5)}
                      noOfSections={5}
                      yAxisLabelTexts={Array.from({ length: 6 }, (_, i) =>
                        (i * Math.ceil((Math.max(...statsResponse.monthlyChart.values, 0) || 10) / 5)).toString()
                      )}
                      yAxisThickness={0}
                      yAxisColor="transparent"
                    />

                    {/* This Month */}
                    <YStack gap="$2" pt="$3" borderTopWidth={1} borderColor="$borderColor">
                      <XStack ai="center" gap="$2">
                        <Text fontSize={16}>📅</Text>
                        <Text color="$color" fontSize="$4" fontWeight="800">This Month</Text>
                      </XStack>
                      <YStack ai="center">
                        <Text color="$gray10" fontSize="$2">Best Day</Text>
                        <Text color="$accent" fontSize="$5" fontWeight="800">
                          {Math.ceil(statsResponse.personalBests?.monthly?.bestDay?.value ?? 0)}
                        </Text>
                        {statsResponse.personalBests?.monthly?.bestDay?.date && (
                          <Text color="$gray10" fontSize="$2">
                            {(() => { const [y, m, d] = statsResponse.personalBests.monthly.bestDay.date.split('-'); const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return `${months[parseInt(m) - 1]} ${parseInt(d)}, ${y}`; })()}
                          </Text>
                        )}
                      </YStack>
                      <XStack jc="space-between" mt="$2">
                        <YStack ai="center" f={1}>
                          <Text color="$gray10" fontSize="$2">Total Volume</Text>
                          <Text color="$color" fontSize="$5" fontWeight="800">
                            {Math.ceil(statsResponse.monthSummary?.totalVolume ?? 0)}
                          </Text>
                        </YStack>
                        <YStack ai="center" f={1}>
                          <Text color="$gray10" fontSize="$2">Active Days</Text>
                          <Text color="$color" fontSize="$5" fontWeight="800">
                            {statsResponse.monthSummary?.activeDays ?? 0}
                          </Text>
                        </YStack>
                      </XStack>
                    </YStack>

                    {/* All Time */}
                    <YStack gap="$2" pt="$3" borderTopWidth={1} borderColor="$borderColor">
                      <XStack ai="center" gap="$2">
                        <Text fontSize={16}>🏆</Text>
                        <Text color="$color" fontSize="$4" fontWeight="800">All Time</Text>
                      </XStack>
                      <YStack ai="center">
                        <Text color="$gray10" fontSize="$2">Best Day</Text>
                        <Text color="#FFD700" fontSize="$5" fontWeight="800">
                          {Math.ceil(statsResponse.personalBests?.ever?.bestDay?.value ?? 0)}
                        </Text>
                        {statsResponse.personalBests?.ever?.bestDay?.date && (
                          <Text color="$gray10" fontSize="$2">
                            {(() => { const [y, m, d] = statsResponse.personalBests.ever.bestDay.date.split('-'); const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return `${months[parseInt(m) - 1]} ${parseInt(d)}, ${y}`; })()}
                          </Text>
                        )}
                      </YStack>
                      <XStack jc="space-between" mt="$2">
                        <YStack ai="center" f={1}>
                          <Text color="$gray10" fontSize="$2">Total Reps Ever</Text>
                          <Text color="#FFD700" fontSize="$5" fontWeight="800">
                            {Math.ceil(statsResponse.allTimeSummary?.totalVolume ?? 0)}
                          </Text>
                        </YStack>
                        <YStack ai="center" f={1}>
                          <Text color="$gray10" fontSize="$2">Active Days Ever</Text>
                          <Text color="#FFD700" fontSize="$5" fontWeight="800">
                            {statsResponse.allTimeSummary?.activeDays ?? 0}
                          </Text>
                        </YStack>
                      </XStack>
                    </YStack>

                    {/* Personal Best (Ever) */}
                    <YStack gap="$2" pt="$3" borderTopWidth={1} borderColor="$borderColor">
                      <XStack ai="center" gap="$2">
                        <Text fontSize={16}>💪</Text>
                        <Text color="$color" fontSize="$4" fontWeight="800">Personal Best (Ever)</Text>
                      </XStack>
                      <XStack jc="space-between">
                        <YStack ai="center" f={1}>
                          <Text color="$gray10" fontSize="$2">Single Set</Text>
                          <Text color="#FFD700" fontSize="$5" fontWeight="800">
                            {Math.ceil(statsResponse.personalBests?.ever?.singleSet ?? 0)}
                          </Text>
                        </YStack>
                        <YStack ai="center" f={1}>
                          <Text color="$gray10" fontSize="$2">Best Day</Text>
                          <Text color="#FFD700" fontSize="$5" fontWeight="800">
                            {Math.ceil(statsResponse.personalBests?.ever?.bestDay?.value ?? 0)}
                          </Text>
                        </YStack>
                      </XStack>
                    </YStack>


                  </YStack>
                ) : (
                  <Text color="$gray10">No stats data yet.</Text>
                )}
              </YStack>
            </YStack>

            {/* Logout */}
            <MyButton variant="outline" onPress={handleLogout} borderColor="$red10">
              <Text color="$red10" fontWeight="700">Log Out</Text>
            </MyButton>
          </YStack>
        </YStack>
      </ScrollView>
    </ScreenLayout>
  );
}
