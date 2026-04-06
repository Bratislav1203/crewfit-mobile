import CalendarGrid from "@/components/streak/CalendarGrid";
import StreakCard from "@/components/streak/StreakCard";
import WeeklyProgress from "@/components/streak/WeeklyProgress";
import { ScreenLayout } from "@/components/ui/ScreenLayout";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useCrewStore } from "@/src/crews/crews.store";
import { useExerciseStore } from "@/src/exercises/exercises.store";
import { getUserProfile, getUserStats, getUserStreak } from "@/src/users/user.api";
import { StreakResponse, UserProfileResponse } from "@/src/users/user.types";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Dimensions, TouchableOpacity, TouchableWithoutFeedback } from "react-native";
import { LineChart } from "react-native-gifted-charts";
import { ScrollView, Text, XStack, YStack, useTheme } from "tamagui";
import { useAuthStore } from "../src/auth/auth.store";

const screenWidth = Dimensions.get("window").width;

export default function UserDetailsScreen() {
    const { userId } = useLocalSearchParams<{ userId: string }>();
    const { accessToken } = useAuthStore();
    const router = useRouter();
    const theme = useTheme();

    // Profile
    const [profile, setProfile] = useState<UserProfileResponse | null>(null);
    const [profileLoading, setProfileLoading] = useState(true);
    const [profileError, setProfileError] = useState<string | null>(null);

    // Streak
    const [streak, setStreak] = useState<StreakResponse | null>(null);
    const [streakLoading, setStreakLoading] = useState(true);
    const [streakError, setStreakError] = useState<string | null>(null);

    // Stats
    const { selectedCrewId } = useCrewStore();
    const { exercises, fetchExercises } = useExerciseStore();
    const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
    const [exerciseDropdownOpen, setExerciseDropdownOpen] = useState(false);
    const now = new Date();
    const [selectedMonth, setSelectedMonth] = useState(
        `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    );
    const [statsResponse, setStatsResponse] = useState<any>(null);
    const [statsLoading, setStatsLoading] = useState(false);
    const [statsError, setStatsError] = useState<string | null>(null);

    // -------- Load profile & streak --------
    const loadProfile = useCallback(async () => {
        if (!userId || !accessToken) return;
        setProfileLoading(true);
        setProfileError(null);
        try {
            const data = await getUserProfile(accessToken, userId);
            setProfile(data);
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : 'Failed to load profile';
            setProfileError(msg);
        } finally {
            setProfileLoading(false);
        }
    }, [userId, accessToken]);

    const loadStreak = useCallback(async () => {
        if (!userId || !accessToken) return;
        setStreakLoading(true);
        setStreakError(null);
        try {
            const data = await getUserStreak(accessToken, userId);
            setStreak(data);
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : 'Failed to load streak';
            setStreakError(msg);
        } finally {
            setStreakLoading(false);
        }
    }, [userId, accessToken]);

    useEffect(() => {
        loadProfile();
        loadStreak();
    }, [loadProfile, loadStreak]);

    // -------- Exercises --------
    useEffect(() => {
        if (selectedCrewId) {
            fetchExercises(selectedCrewId);
        }
    }, [selectedCrewId]);

    useEffect(() => {
        if (exercises.length > 0 && !selectedExerciseId) {
            setSelectedExerciseId(exercises[0].id);
        }
    }, [exercises]);

    // -------- Stats --------
    useEffect(() => {
        const fetchStats = async () => {
            if (!userId || !accessToken || !selectedExerciseId) return;
            setStatsLoading(true);
            setStatsError(null);
            try {
                const data = await getUserStats(accessToken, userId, selectedExerciseId, selectedMonth);
                setStatsResponse(data);
            } catch (e: unknown) {
                const msg = e instanceof Error ? e.message : 'Failed to load stats';
                setStatsError(msg);
            } finally {
                setStatsLoading(false);
            }
        };
        fetchStats();
    }, [userId, accessToken, selectedExerciseId, selectedMonth]);

    // -------- Month helpers --------
    const changeMonth = (delta: number) => {
        const [y, m] = selectedMonth.split('-').map(Number);
        const d = new Date(y, m - 1 + delta, 1);
        setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    };
    const monthDisplayLabel = (() => {
        const [y, m] = selectedMonth.split('-').map(Number);
        return new Date(y, m - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    })();

    // -------- Error screens --------
    const is403 = profileError?.includes('403') || profileError?.toLowerCase().includes('forbidden');
    const is404 = profileError?.includes('404') || profileError?.toLowerCase().includes('not found');

    if (profileLoading) {
        return (
            <ScreenLayout>
                <YStack f={1} ai="center" jc="center">
                    <ActivityIndicator size="large" color="#F97316" />
                </YStack>
            </ScreenLayout>
        );
    }

    if (is403) {
        return (
            <ScreenLayout>
                <YStack f={1} ai="center" jc="center" px="$6" gap="$4">
                    <Text fontSize={40}>🔒</Text>
                    <Text color="$color" fontSize="$5" fontWeight="800" textAlign="center">
                        Nemaš pristup profilu ovog korisnika
                    </Text>
                    <Text color="$gray10" fontSize="$3" textAlign="center">
                        Niste u zajedničkom crew-u.
                    </Text>
                    <TouchableOpacity onPress={() => router.back()}>
                        <XStack bg="$accent" px="$5" py="$3" borderRadius="$4">
                            <Text color="$accentColor" fontWeight="700">Go Back</Text>
                        </XStack>
                    </TouchableOpacity>
                </YStack>
            </ScreenLayout>
        );
    }

    if (is404) {
        return (
            <ScreenLayout>
                <YStack f={1} ai="center" jc="center" px="$6" gap="$4">
                    <Text fontSize={40}>❓</Text>
                    <Text color="$color" fontSize="$5" fontWeight="800" textAlign="center">
                        Korisnik ne postoji.
                    </Text>
                    <TouchableOpacity onPress={() => router.back()}>
                        <XStack bg="$accent" px="$5" py="$3" borderRadius="$4">
                            <Text color="$accentColor" fontWeight="700">Go Back</Text>
                        </XStack>
                    </TouchableOpacity>
                </YStack>
            </ScreenLayout>
        );
    }

    if (profileError) {
        return (
            <ScreenLayout>
                <YStack f={1} ai="center" jc="center" px="$6" gap="$4">
                    <Text fontSize={40}>⚠️</Text>
                    <Text color="$error" fontSize="$3" textAlign="center">{profileError}</Text>
                    <TouchableOpacity onPress={loadProfile}>
                        <XStack bg="$accent" px="$5" py="$3" borderRadius="$4">
                            <Text color="$accentColor" fontWeight="700">Retry</Text>
                        </XStack>
                    </TouchableOpacity>
                </YStack>
            </ScreenLayout>
        );
    }

    const currentExercise = exercises.find((ex) => ex.id === selectedExerciseId);

    return (
        <ScreenLayout>
            <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
                <YStack f={1} gap="$5" pb="$8" px="$4" pt="$3">

                    {/* BACK + HEADER */}
                    <YStack gap="$3">
                        <TouchableOpacity onPress={() => router.back()}>
                            <XStack ai="center" gap="$2">
                                <IconSymbol name="chevron.left" size={20} color={theme.accent?.get() || '#F97316'} />
                                <Text color="$accent" fontSize="$3" fontWeight="600">Back</Text>
                            </XStack>
                        </TouchableOpacity>

                        <XStack ai="center" gap="$4">
                            {/* Avatar */}
                            <YStack w={56} h={56} borderRadius="$10" bg="$accent" jc="center" ai="center">
                                <Text fontSize="$6" fontWeight="900" color="$accentColor">
                                    {(profile?.username?.[0] || '?').toUpperCase()}
                                </Text>
                            </YStack>
                            <YStack f={1}>
                                <Text fontSize={28} fontWeight="900" color="$color">{profile?.username}</Text>
                                {profile?.email && (
                                    <Text fontSize="$2" color="$gray10">{profile.email}</Text>
                                )}
                            </YStack>
                        </XStack>

                        {/* Shared Crews */}
                        {profile?.sharedCrews && profile.sharedCrews.length > 0 && (
                            <XStack flexWrap="wrap" gap="$2" mt="$1">
                                {profile.sharedCrews.map((sc) => (
                                    <XStack key={sc.crewId} bg="$surface" borderRadius="$3" px="$3" py="$1.5" borderWidth={1} borderColor="$borderColor" ai="center" gap="$1.5">
                                        <Text fontSize="$2" color="$color" fontWeight="600">{sc.name}</Text>
                                        {sc.role === 'admin' && (
                                            <YStack bg="$accent" borderRadius="$2" px="$1.5" py={1}>
                                                <Text fontSize={9} color="$accentColor" fontWeight="800">ADMIN</Text>
                                            </YStack>
                                        )}
                                    </XStack>
                                ))}
                            </XStack>
                        )}
                    </YStack>

                    {/* STREAK */}
                    <YStack gap="$3">
                        <Text fontSize="$5" fontWeight="900" color="$color">🔥 Streak</Text>
                        {streakLoading ? (
                            <YStack py="$4" ai="center"><ActivityIndicator color="#F97316" /></YStack>
                        ) : streakError ? (
                            <YStack bg="$surface" p="$4" borderRadius="$4" borderWidth={1} borderColor="$borderColor" ai="center" gap="$2">
                                <Text color="$error" fontSize="$3">{streakError}</Text>
                                <TouchableOpacity onPress={loadStreak}>
                                    <XStack bg="$accent" px="$4" py="$2" borderRadius="$4">
                                        <Text color="$accentColor" fontWeight="700">Retry</Text>
                                    </XStack>
                                </TouchableOpacity>
                            </YStack>
                        ) : streak ? (
                            <YStack gap="$3">
                                <StreakCard streak={streak} />
                                <WeeklyProgress
                                    current={streak.weekly.thisWeekCount}
                                    target={streak.weekly.target}
                                    isSuccess={streak.weekly.thisWeekSuccess}
                                />
                                <CalendarGrid activeDays={streak.activeDays} />
                            </YStack>
                        ) : null}
                    </YStack>

                    {/* STATS */}
                    <YStack gap="$3">
                        <Text fontSize="$5" fontWeight="900" color="$color">📊 Stats</Text>

                        {/* Exercise Dropdown */}
                        <YStack zIndex={100}>
                            <TouchableOpacity onPress={() => setExerciseDropdownOpen(!exerciseDropdownOpen)}>
                                <XStack bg="$surface" borderRadius="$4" borderWidth={1} borderColor={exerciseDropdownOpen ? "$accent" : "$borderColor"} px="$4" py="$3" ai="center" jc="space-between">
                                    <Text color="$color" fontWeight="600">{currentExercise?.name || 'Select discipline'}</Text>
                                    <XStack ai="center" gap="$2">
                                        {currentExercise && (
                                            <YStack bg="$gray5" px="$2" py="$1" borderRadius="$3">
                                                <Text fontSize="$1" color="$gray10">{currentExercise.unit}</Text>
                                            </YStack>
                                        )}
                                        <IconSymbol name={exerciseDropdownOpen ? "chevron.up" : "chevron.down"} size={14} color={theme.gray10?.get() || '#888'} />
                                    </XStack>
                                </XStack>
                            </TouchableOpacity>
                            {exerciseDropdownOpen && (
                                <YStack position="absolute" top="100%" left={0} right={0} zIndex={200} mt="$1">
                                    <TouchableWithoutFeedback onPress={() => setExerciseDropdownOpen(false)}>
                                        <YStack
                                            position="absolute" top={-1000} bottom={-1000} left={-1000} right={-1000}
                                            backgroundColor="rgba(0,0,0,0.3)"
                                        />
                                    </TouchableWithoutFeedback>
                                    <YStack bg="$surface" borderRadius="$4" borderWidth={1} borderColor="$borderColor" overflow="hidden"
                                        shadowColor="black" shadowOpacity={0.3} shadowRadius={10} elevation={5}>
                                        {exercises.map((ex) => (
                                            <TouchableOpacity key={ex.id} onPress={() => { setSelectedExerciseId(ex.id); setExerciseDropdownOpen(false); }}>
                                                <XStack px="$4" py="$3" ai="center" jc="space-between"
                                                    bg={selectedExerciseId === ex.id ? "rgba(249,115,22,0.12)" : "transparent"}
                                                    borderBottomWidth={1} borderColor="$borderColor">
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
                                    <IconSymbol name="chevron.left" size={18} color={theme.color?.get() || '#fff'} />
                                </XStack>
                            </TouchableOpacity>
                            <Text color="$color" fontSize="$4" fontWeight="800">{monthDisplayLabel}</Text>
                            <TouchableOpacity onPress={() => changeMonth(1)}>
                                <XStack p="$2" bg="$surface" borderRadius="$4" borderWidth={1} borderColor="$borderColor">
                                    <IconSymbol name="chevron.right" size={18} color={theme.color?.get() || '#fff'} />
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
                                            const dateOnly = raw.includes('T') ? raw.split('T')[0] : raw;
                                            const label = dateOnly.slice(8);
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

                </YStack>
            </ScrollView>
        </ScreenLayout>
    );
}
