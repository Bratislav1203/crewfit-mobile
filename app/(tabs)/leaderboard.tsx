import { useAuthStore } from '@/src/auth/auth.store';
import { buildUrl } from '@/src/config/api.config';
import { useCrewStore } from '@/src/crews/crews.store';
import { useExerciseStore } from '@/src/exercises/exercises.store';
import {
    AbsoluteLeaderboardItem,
    AbsoluteLeaderboardResponse,
    AbsolutePeriod,
    MedalBucket,
    MedalLeaderboardItem,
    MedalLeaderboardResponse,
    MedalScope,
} from '@/src/sets/sets.types';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

// ============================================================
// CONSTANTS
// ============================================================

type ActiveTab = 'absolute' | 'medal';

const ABSOLUTE_PERIODS: { label: string; value: AbsolutePeriod }[] = [
    { label: 'Day', value: 'day' },
    { label: 'Week', value: 'week' },
    { label: 'Month', value: 'month' },
    { label: 'Year', value: 'year' },
    { label: 'All Time', value: 'alltime' },
];

const SCOPES: { label: string; value: MedalScope }[] = [
    { label: 'Month', value: 'month' },
    { label: 'Year', value: 'year' },
    { label: 'All Time', value: 'alltime' },
];

const BUCKETS: { label: string; value: MedalBucket }[] = [
    { label: 'By Week', value: 'week' },
    { label: 'By Month', value: 'month' },
];

const RANK_COLORS: Record<number, string> = {
    1: '#FFD700',
    2: '#C0C0C0',
    3: '#CD7F32',
};

// ============================================================
// HELPERS
// ============================================================

function formatDateISO(d: Date): string {
    return d.toISOString().split('T')[0];
}

function getDisplayDate(date: Date, period: string): string {
    switch (period) {
        case 'day':
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        case 'week': {
            const day = date.getDay();
            const monday = new Date(date);
            monday.setDate(date.getDate() - ((day + 6) % 7));
            const sunday = new Date(monday);
            sunday.setDate(monday.getDate() + 6);
            const monStr = monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            const sunStr = monday.getMonth() === sunday.getMonth()
                ? sunday.getDate().toString()
                : sunday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            return `${monStr} – ${sunStr}`;
        }
        case 'month':
            return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        case 'year':
            return date.getFullYear().toString();
        default:
            return 'All Time';
    }
}

// ============================================================
// FETCH HELPERS
// ============================================================

async function fetchAbsolute(
    token: string,
    crewId: string,
    disciplineId: string,
    period: AbsolutePeriod,
    date: string,
): Promise<AbsoluteLeaderboardResponse> {
    const params = new URLSearchParams();
    params.append('crewId', crewId);
    params.append('disciplineId', disciplineId);
    params.append('period', period);
    if (period !== 'alltime') {
        params.append('date', date);
    }
    const url = buildUrl(`/sets/leaderboard/absolute?${params.toString()}`);
    const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Failed to fetch leaderboard');
    return res.json();
}

async function fetchMedals(
    token: string,
    crewId: string,
    scope: MedalScope,
    bucket: MedalBucket,
    date: string,
    disciplineId?: string,
): Promise<MedalLeaderboardResponse> {
    const params = new URLSearchParams();
    params.append('crewId', crewId);
    params.append('scope', scope);
    params.append('bucket', bucket);
    if (scope !== 'alltime') {
        params.append('date', date);
    }
    if (disciplineId) {
        params.append('disciplineId', disciplineId);
    }
    const url = buildUrl(`/sets/leaderboard/medals?${params.toString()}`);
    const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Failed to fetch medals');
    return res.json();
}

// ============================================================
// MAIN SCREEN
// ============================================================

export default function LeaderboardScreen() {
    const { selectedCrewId, userCrews } = useCrewStore();
    const { exercises, fetchExercises } = useExerciseStore();
    const accessToken = useAuthStore((s) => s.accessToken);

    // --- Shared state ---
    const [activeTab, setActiveTab] = useState<ActiveTab>('absolute');
    const [selectedCrewDropdownOpen, setSelectedCrewDropdownOpen] = useState(false);
    const [selectedDisciplineId, setSelectedDisciplineId] = useState<string | null>(null);
    const [disciplineDropdownOpen, setDisciplineDropdownOpen] = useState(false);

    // --- Absolute tab state ---
    const [absPeriod, setAbsPeriod] = useState<AbsolutePeriod>('week');
    const [absDate, setAbsDate] = useState(new Date());
    const [absData, setAbsData] = useState<AbsoluteLeaderboardItem[]>([]);
    const [absLoading, setAbsLoading] = useState(false);
    const [absError, setAbsError] = useState<string | null>(null);

    // --- Medals tab state ---
    const [medalScope, setMedalScope] = useState<MedalScope>('month');
    const [medalBucket, setMedalBucket] = useState<MedalBucket>('week');
    const [medalDate, setMedalDate] = useState(new Date());
    const [medalDisciplineId, setMedalDisciplineId] = useState<string | null>(null); // null = all
    const [medalDisciplineDropdownOpen, setMedalDisciplineDropdownOpen] = useState(false);
    const [scopeDropdownOpen, setScopeDropdownOpen] = useState(false);
    const [bucketDropdownOpen, setBucketDropdownOpen] = useState(false);
    const [medalData, setMedalData] = useState<MedalLeaderboardItem[]>([]);
    const [medalLoading, setMedalLoading] = useState(false);
    const [medalError, setMedalError] = useState<string | null>(null);

    const crewName = userCrews.find((c) => c.crewId === selectedCrewId)?.name || 'Crew';

    // Fetch disciplines when crew changes
    useFocusEffect(
        useCallback(() => {
            if (selectedCrewId) fetchExercises(selectedCrewId);
        }, [selectedCrewId])
    );

    // Auto-select first discipline
    useEffect(() => {
        if (exercises.length > 0 && !selectedDisciplineId) {
            setSelectedDisciplineId(exercises[0].id);
        }
    }, [exercises]);

    // --- Absolute fetch ---
    useEffect(() => {
        if (activeTab !== 'absolute') return;
        if (!selectedCrewId || !selectedDisciplineId || !accessToken) return;

        let cancelled = false;
        setAbsLoading(true);
        setAbsError(null);

        fetchAbsolute(accessToken, selectedCrewId, selectedDisciplineId, absPeriod, formatDateISO(absDate))
            .then((res) => {
                if (!cancelled) setAbsData(res.items);
            })
            .catch((e) => {
                if (!cancelled) setAbsError(e.message);
            })
            .finally(() => {
                if (!cancelled) setAbsLoading(false);
            });

        return () => { cancelled = true; };
    }, [activeTab, selectedCrewId, selectedDisciplineId, absPeriod, absDate, accessToken]);

    // --- Medals fetch ---
    useEffect(() => {
        if (activeTab !== 'medal') return;
        if (!selectedCrewId || !accessToken) return;

        let cancelled = false;
        setMedalLoading(true);
        setMedalError(null);

        fetchMedals(accessToken, selectedCrewId, medalScope, medalBucket, formatDateISO(medalDate), medalDisciplineId ?? undefined)
            .then((res) => {
                if (!cancelled) setMedalData(res.items);
            })
            .catch((e) => {
                if (!cancelled) setMedalError(e.message);
            })
            .finally(() => {
                if (!cancelled) setMedalLoading(false);
            });

        return () => { cancelled = true; };
    }, [activeTab, selectedCrewId, medalScope, medalBucket, medalDate, medalDisciplineId, accessToken]);

    // --- Date navigation ---
    const changeAbsDate = (dir: number) => {
        const d = new Date(absDate);
        switch (absPeriod) {
            case 'day': d.setDate(d.getDate() + dir); break;
            case 'week': d.setDate(d.getDate() + 7 * dir); break;
            case 'month': d.setMonth(d.getMonth() + dir); break;
            case 'year': d.setFullYear(d.getFullYear() + dir); break;
        }
        setAbsDate(d);
    };

    const changeMedalDate = (dir: number) => {
        const d = new Date(medalDate);
        switch (medalScope) {
            case 'month': d.setMonth(d.getMonth() + dir); break;
            case 'year': d.setFullYear(d.getFullYear() + dir); break;
        }
        setMedalDate(d);
    };

    const selectedDiscipline = exercises.find((e) => e.id === selectedDisciplineId);
    const medalSelectedName = medalDisciplineId
        ? exercises.find((e) => e.id === medalDisciplineId)?.name || 'Discipline'
        : 'All Disciplines';

    // ============================================================
    // RENDER
    // ============================================================

    return (
        <SafeAreaView style={s.safeArea}>
            <StatusBar barStyle="light-content" />
            <View style={s.container}>
                {/* Header */}
                <View style={s.header}>
                    <Text style={s.crewLabel}>{crewName}</Text>
                    <Text style={s.title}>LEADERBOARD</Text>
                </View>

                {/* Tab Toggle */}
                <View style={s.tabBar}>
                    <TouchableOpacity
                        style={[s.tab, activeTab === 'absolute' && s.tabActive]}
                        onPress={() => setActiveTab('absolute')}
                    >
                        <Text style={[s.tabText, activeTab === 'absolute' && s.tabTextActive]}>
                            🔢 Absolute
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[s.tab, activeTab === 'medal' && s.tabActive]}
                        onPress={() => setActiveTab('medal')}
                    >
                        <Text style={[s.tabText, activeTab === 'medal' && s.tabTextActive]}>
                            🥇 Medals
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* ===== ABSOLUTE TAB FILTERS ===== */}
                {activeTab === 'absolute' && (
                    <>
                        {/* Discipline dropdown */}
                        <View style={s.section}>
                            <Text style={s.sectionLabel}>DISCIPLINE</Text>
                            <TouchableOpacity
                                style={s.dropdown}
                                onPress={() => setDisciplineDropdownOpen(!disciplineDropdownOpen)}
                            >
                                <Text style={s.dropdownText}>
                                    {selectedDiscipline?.name || 'Select discipline'}
                                </Text>
                                <Text style={s.chevron}>{disciplineDropdownOpen ? '▲' : '▼'}</Text>
                            </TouchableOpacity>
                            {disciplineDropdownOpen && (
                                <View style={s.dropdownMenu}>
                                    <ScrollView style={{ maxHeight: 250 }} nestedScrollEnabled>
                                        {exercises.map((disc) => (
                                            <TouchableOpacity
                                                key={disc.id}
                                                style={[s.dropdownItem, selectedDisciplineId === disc.id && s.dropdownItemActive]}
                                                onPress={() => { setSelectedDisciplineId(disc.id); setDisciplineDropdownOpen(false); }}
                                            >
                                                <Text style={[s.dropdownItemText, selectedDisciplineId === disc.id && s.dropdownItemTextActive]}>
                                                    {disc.name}
                                                </Text>
                                                <Text style={s.dropdownItemUnit}>{disc.unit}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            )}
                        </View>

                        {/* Period pills */}
                        <View style={s.pillRow}>
                            {ABSOLUTE_PERIODS.map((p) => (
                                <TouchableOpacity
                                    key={p.value}
                                    style={[s.pill, absPeriod === p.value && s.pillActive]}
                                    onPress={() => setAbsPeriod(p.value)}
                                >
                                    <Text style={[s.pillText, absPeriod === p.value && s.pillTextActive]}>
                                        {p.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Date nav */}
                        {absPeriod !== 'alltime' && (
                            <View style={s.dateNav}>
                                <TouchableOpacity style={s.dateBtn} onPress={() => changeAbsDate(-1)}>
                                    <Text style={s.dateBtnText}>‹</Text>
                                </TouchableOpacity>
                                <View style={s.dateCenter}>
                                    <Text style={s.dateText}>{getDisplayDate(absDate, absPeriod)}</Text>
                                    <Text style={s.dateSub}>{absPeriod.toUpperCase()}</Text>
                                </View>
                                <TouchableOpacity style={s.dateBtn} onPress={() => changeAbsDate(1)}>
                                    <Text style={s.dateBtnText}>›</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </>
                )}

                {/* ===== MEDALS TAB FILTERS — 3 dropdowns in one row ===== */}
                {activeTab === 'medal' && (
                    <>
                        <View style={s.filterRow}>
                            {/* Discipline mini-dropdown */}
                            <View style={s.miniDropdownWrap}>
                                <TouchableOpacity
                                    style={s.miniDropdown}
                                    onPress={() => { setMedalDisciplineDropdownOpen(!medalDisciplineDropdownOpen); setScopeDropdownOpen(false); setBucketDropdownOpen(false); }}
                                >
                                    <Text style={s.miniDropdownText} numberOfLines={1}>
                                        {medalDisciplineId ? (exercises.find(e => e.id === medalDisciplineId)?.name || '...') : 'All'}
                                    </Text>
                                    <Text style={s.miniChevron}>{medalDisciplineDropdownOpen ? '▲' : '▼'}</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Scope mini-dropdown */}
                            <View style={s.miniDropdownWrap}>
                                <TouchableOpacity
                                    style={s.miniDropdown}
                                    onPress={() => { setScopeDropdownOpen(!scopeDropdownOpen); setMedalDisciplineDropdownOpen(false); setBucketDropdownOpen(false); }}
                                >
                                    <Text style={s.miniDropdownText}>
                                        {SCOPES.find(sc => sc.value === medalScope)?.label}
                                    </Text>
                                    <Text style={s.miniChevron}>{scopeDropdownOpen ? '▲' : '▼'}</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Bucket mini-dropdown */}
                            <View style={s.miniDropdownWrap}>
                                <TouchableOpacity
                                    style={s.miniDropdown}
                                    onPress={() => { setBucketDropdownOpen(!bucketDropdownOpen); setMedalDisciplineDropdownOpen(false); setScopeDropdownOpen(false); }}
                                >
                                    <Text style={s.miniDropdownText}>
                                        {BUCKETS.find(b => b.value === medalBucket)?.label}
                                    </Text>
                                    <Text style={s.miniChevron}>{bucketDropdownOpen ? '▲' : '▼'}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Discipline dropdown menu */}
                        {medalDisciplineDropdownOpen && (
                            <View style={s.dropdownMenu}>
                                <ScrollView style={{ maxHeight: 250 }} nestedScrollEnabled>
                                    <TouchableOpacity
                                        style={[s.dropdownItem, medalDisciplineId === null && s.dropdownItemActive]}
                                        onPress={() => { setMedalDisciplineId(null); setMedalDisciplineDropdownOpen(false); }}
                                    >
                                        <Text style={[s.dropdownItemText, medalDisciplineId === null && s.dropdownItemTextActive]}>
                                            All Disciplines
                                        </Text>
                                    </TouchableOpacity>
                                    {exercises.map((disc) => (
                                        <TouchableOpacity
                                            key={disc.id}
                                            style={[s.dropdownItem, medalDisciplineId === disc.id && s.dropdownItemActive]}
                                            onPress={() => { setMedalDisciplineId(disc.id); setMedalDisciplineDropdownOpen(false); }}
                                        >
                                            <Text style={[s.dropdownItemText, medalDisciplineId === disc.id && s.dropdownItemTextActive]}>
                                                {disc.name}
                                            </Text>
                                            <Text style={s.dropdownItemUnit}>{disc.unit}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                        )}

                        {/* Scope dropdown menu */}
                        {scopeDropdownOpen && (
                            <View style={s.dropdownMenu}>
                                {SCOPES.map((sc) => (
                                    <TouchableOpacity
                                        key={sc.value}
                                        style={[s.dropdownItem, medalScope === sc.value && s.dropdownItemActive]}
                                        onPress={() => { setMedalScope(sc.value); setScopeDropdownOpen(false); }}
                                    >
                                        <Text style={[s.dropdownItemText, medalScope === sc.value && s.dropdownItemTextActive]}>
                                            {sc.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        {/* Bucket dropdown menu */}
                        {bucketDropdownOpen && (
                            <View style={s.dropdownMenu}>
                                {BUCKETS.map((b) => (
                                    <TouchableOpacity
                                        key={b.value}
                                        style={[s.dropdownItem, medalBucket === b.value && s.dropdownItemActive]}
                                        onPress={() => { setMedalBucket(b.value); setBucketDropdownOpen(false); }}
                                    >
                                        <Text style={[s.dropdownItemText, medalBucket === b.value && s.dropdownItemTextActive]}>
                                            {b.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        {/* Date nav */}
                        {medalScope !== 'alltime' && (
                            <View style={s.dateNav}>
                                <TouchableOpacity style={s.dateBtn} onPress={() => changeMedalDate(-1)}>
                                    <Text style={s.dateBtnText}>‹</Text>
                                </TouchableOpacity>
                                <View style={s.dateCenter}>
                                    <Text style={s.dateText}>{getDisplayDate(medalDate, medalScope)}</Text>
                                    <Text style={s.dateSub}>{medalScope.toUpperCase()}</Text>
                                </View>
                                <TouchableOpacity style={s.dateBtn} onPress={() => changeMedalDate(1)}>
                                    <Text style={s.dateBtnText}>›</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </>
                )}

                {/* ===== LIST ===== */}
                {activeTab === 'absolute' ? (
                    <AbsoluteList
                        data={absData}
                        loading={absLoading}
                        error={absError}
                        unit={selectedDiscipline?.unit || ''}
                        hasDiscipline={!!selectedDisciplineId}
                    />
                ) : (
                    <MedalList
                        data={medalData}
                        loading={medalLoading}
                        error={medalError}
                    />
                )}
            </View>
        </SafeAreaView>
    );
}

// ============================================================
// ABSOLUTE LIST
// ============================================================

function AbsoluteList({
    data, loading, error, unit, hasDiscipline,
}: {
    data: AbsoluteLeaderboardItem[];
    loading: boolean;
    error: string | null;
    unit: string;
    hasDiscipline: boolean;
}) {
    if (!hasDiscipline) {
        return <EmptyState icon="📋" text="Select a discipline to view results." />;
    }
    if (loading) return <LoadingState />;
    if (error) return <ErrorState message={error} />;
    if (data.length === 0) return <EmptyState icon="🏆" text="No results for this period." />;

    return (
        <FlatList
            data={data}
            keyExtractor={(item) => item.userId}
            contentContainerStyle={s.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
                <AbsoluteCard item={item} unit={unit} />
            )}
        />
    );
}

function AbsoluteCard({ item, unit }: { item: AbsoluteLeaderboardItem; unit: string }) {
    const borderColor = RANK_COLORS[item.rank] || '#2A2A3E';
    const isTop3 = item.rank <= 3;

    return (
        <View style={[s.card, { borderColor, borderWidth: isTop3 ? 2 : 1 }]}>
            {/* Rank */}
            <View style={s.rankBadge}>
                {isTop3 ? (
                    <Text style={s.rankEmoji}>{['🥇', '🥈', '🥉'][item.rank - 1]}</Text>
                ) : (
                    <Text style={s.rankNumber}>{item.rank}</Text>
                )}
            </View>

            {/* Username */}
            <View style={s.cardNameCol}>
                <Text style={s.cardUsername} numberOfLines={1}>{item.username}</Text>
            </View>

            {/* Total */}
            <View style={s.cardValueCol}>
                <Text style={[s.cardValue, isTop3 && { color: borderColor }]}>{item.total}</Text>
                <Text style={s.cardUnit}>{unit}</Text>
            </View>
        </View>
    );
}

// ============================================================
// MEDAL LIST
// ============================================================

function MedalList({
    data, loading, error,
}: {
    data: MedalLeaderboardItem[];
    loading: boolean;
    error: string | null;
}) {
    if (loading) return <LoadingState />;
    if (error) return <ErrorState message={error} />;
    if (data.length === 0) return <EmptyState icon="🏆" text="No results for this period." />;

    return (
        <FlatList
            data={data}
            keyExtractor={(item) => item.userId}
            contentContainerStyle={s.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
                <MedalCard item={item} />
            )}
        />
    );
}

function MedalCard({ item }: { item: MedalLeaderboardItem }) {
    const borderColor = RANK_COLORS[item.rank] || '#2A2A3E';
    const isTop3 = item.rank <= 3;

    return (
        <View style={[s.card, { borderColor, borderWidth: isTop3 ? 2 : 1 }]}>
            {/* Rank */}
            <View style={s.rankBadge}>
                {isTop3 ? (
                    <Text style={s.rankEmoji}>{['🥇', '🥈', '🥉'][item.rank - 1]}</Text>
                ) : (
                    <Text style={s.rankNumber}>{item.rank}</Text>
                )}
            </View>

            {/* Name + medals */}
            <View style={s.cardNameCol}>
                <Text style={s.cardUsername} numberOfLines={1}>{item.username}</Text>
                <View style={s.medalRow}>
                    <Text style={s.medalGold}>🥇{item.gold}</Text>
                    <Text style={s.medalSilver}>🥈{item.silver}</Text>
                    <Text style={s.medalBronze}>🥉{item.bronze}</Text>
                </View>
            </View>

            {/* Points */}
            <View style={s.cardValueCol}>
                <Text style={[s.cardValue, isTop3 && { color: borderColor }]}>{item.points}</Text>
                <Text style={s.cardUnit}>pts</Text>
            </View>
        </View>
    );
}

// ============================================================
// SHARED STATES
// ============================================================

function LoadingState() {
    return (
        <View style={s.stateContainer}>
            <ActivityIndicator size="large" color="#F97316" />
            <Text style={s.stateText}>Loading...</Text>
        </View>
    );
}

function ErrorState({ message }: { message: string }) {
    return (
        <View style={s.stateContainer}>
            <Text style={{ fontSize: 28 }}>⚠️</Text>
            <Text style={[s.stateText, { color: '#EF4444' }]}>{message}</Text>
        </View>
    );
}

function EmptyState({ icon, text }: { icon: string; text: string }) {
    return (
        <View style={s.stateContainer}>
            <Text style={{ fontSize: 28, opacity: 0.5 }}>{icon}</Text>
            <Text style={[s.stateText, { opacity: 0.5 }]}>{text}</Text>
        </View>
    );
}

// ============================================================
// STYLES
// ============================================================

const s = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#0F0F1A',
    },
    container: {
        flex: 1,
        paddingHorizontal: 16,
        gap: 8,
    },

    // Header
    header: {
        paddingTop: 4,
        marginBottom: 0,
    },
    crewLabel: {
        fontSize: 11,
        color: '#888',
        textTransform: 'uppercase',
        letterSpacing: 2,
    },
    title: {
        fontSize: 22,
        fontWeight: '900',
        color: '#FFF',
    },

    // Tabs
    tabBar: {
        flexDirection: 'row',
        backgroundColor: '#1A1A2E',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#2A2A3E',
        overflow: 'hidden',
    },
    tab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
    },
    tabActive: {
        backgroundColor: '#F97316',
        borderRadius: 10,
    },
    tabText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#888',
    },
    tabTextActive: {
        color: '#FFF',
    },

    // Section
    section: {
        gap: 4,
        zIndex: 50,
    },
    sectionLabel: {
        fontSize: 11,
        color: '#888',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },

    // Dropdown
    dropdown: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#1A1A2E',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#2A2A3E',
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    dropdownText: {
        color: '#FFF',
        fontWeight: '700',
        fontSize: 15,
    },
    chevron: {
        color: '#888',
        fontSize: 12,
    },
    dropdownMenu: {
        backgroundColor: '#1A1A2E',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#2A2A3E',
        overflow: 'hidden',
        marginTop: 4,
    },
    dropdownItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A3E',
    },
    dropdownItemActive: {
        backgroundColor: 'rgba(249,115,22,0.12)',
    },
    dropdownItemText: {
        color: '#FFF',
        fontSize: 14,
    },
    dropdownItemTextActive: {
        color: '#F97316',
        fontWeight: '800',
    },
    dropdownItemUnit: {
        color: '#888',
        fontSize: 12,
    },

    // Filter row (3 mini-dropdowns)
    filterRow: {
        flexDirection: 'row',
        gap: 8,
    },
    miniDropdownWrap: {
        flex: 1,
    },
    miniDropdown: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#1A1A2E',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#2A2A3E',
        paddingHorizontal: 10,
        paddingVertical: 10,
    },
    miniDropdownText: {
        color: '#FFF',
        fontWeight: '700',
        fontSize: 13,
        flex: 1,
    },
    miniChevron: {
        color: '#888',
        fontSize: 10,
        marginLeft: 4,
    },

    // Pills
    pillRow: {
        flexDirection: 'row',
        gap: 6,
        flexWrap: 'wrap',
    },
    pill: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        backgroundColor: '#1A1A2E',
        borderWidth: 1,
        borderColor: '#2A2A3E',
    },
    pillActive: {
        backgroundColor: '#F97316',
        borderColor: '#F97316',
    },
    pillAccent: {
        backgroundColor: 'rgba(249,115,22,0.15)',
        borderColor: '#F97316',
    },
    pillText: {
        color: '#FFF',
        fontWeight: '700',
        fontSize: 13,
    },
    pillTextActive: {
        color: '#FFF',
    },
    pillTextAccent: {
        color: '#F97316',
    },

    // Date nav
    dateNav: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    dateBtn: {
        backgroundColor: '#1A1A2E',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#2A2A3E',
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dateBtnText: {
        color: '#FFF',
        fontSize: 22,
        fontWeight: '700',
    },
    dateCenter: {
        alignItems: 'center',
    },
    dateText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
    },
    dateSub: {
        color: '#888',
        fontSize: 10,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },

    // List
    listContent: {
        paddingBottom: 60,
        gap: 8,
    },

    // Cards
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1A1A2E',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 14,
        gap: 12,
    },
    rankBadge: {
        width: 36,
        alignItems: 'center',
        justifyContent: 'center',
    },
    rankEmoji: {
        fontSize: 20,
    },
    rankNumber: {
        color: '#888',
        fontSize: 18,
        fontWeight: '800',
    },
    cardNameCol: {
        flex: 1,
        gap: 2,
    },
    cardUsername: {
        color: '#FFF',
        fontSize: 15,
        fontWeight: '700',
    },
    cardValueCol: {
        alignItems: 'flex-end',
    },
    cardValue: {
        color: '#F97316',
        fontSize: 20,
        fontWeight: '900',
    },
    cardUnit: {
        color: '#888',
        fontSize: 11,
        textTransform: 'uppercase',
    },

    // Medals row
    medalRow: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 2,
    },
    medalGold: {
        color: '#FFD700',
        fontSize: 13,
        fontWeight: '800',
    },
    medalSilver: {
        color: '#C0C0C0',
        fontSize: 13,
        fontWeight: '800',
    },
    medalBronze: {
        color: '#CD7F32',
        fontSize: 13,
        fontWeight: '800',
    },

    // States
    stateContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        gap: 12,
    },
    stateText: {
        color: '#888',
        fontSize: 14,
    },
});
