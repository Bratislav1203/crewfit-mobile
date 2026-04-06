import { MyButton } from "@/components/ui/MyButton";
import { MyInput } from "@/components/ui/MyInput";
import { ScreenLayout } from "@/components/ui/ScreenLayout";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Alert, TouchableOpacity, TouchableWithoutFeedback } from "react-native";
import { ScrollView, Text, XStack, YStack, useTheme } from "tamagui";
import { useAuthStore } from "../../src/auth/auth.store";
import { useCrewStore } from "../../src/crews/crews.store";
import { CrewMember } from "../../src/crews/crews.types";
import { useExerciseStore } from "../../src/exercises/exercises.store";
import { useSetStore } from "../../src/sets/sets.store";
import { FeedItem } from "../../src/sets/sets.types";

type Tab = 'categories' | 'activity' | 'members';

export default function CrewScreen() {
    const user = useAuthStore((s) => s.user);
    const {
        userCrews,
        selectedCrewId,
        members,
        loading,
        error,
        fetchUserCrews,
        selectCrew,
        createCrew,
        addMember,
        leaveCrew, // Still needed for member tab footer
        removeMember,
        deleteCrew
    } = useCrewStore();

    const theme = useTheme();
    const router = useRouter();

    // Local state
    const [activeTab, setActiveTab] = useState<Tab>('categories');

    // Feature: Crew Selector
    const [isCrewSelectorOpen, setIsCrewSelectorOpen] = useState(false);

    // Feature: Create Crew (when no crews)
    const [newCrewName, setNewCrewName] = useState("");
    const [isCreatingCrew, setIsCreatingCrew] = useState(false);

    // Feature: Add Member



    useEffect(() => {
        fetchUserCrews();
    }, []);

    // Auto-select first crew if none selected and crews exist
    useEffect(() => {
        if (!loading && userCrews.length > 0 && !selectedCrewId) {
            selectCrew(userCrews[0].crewId);
        }
    }, [userCrews, loading, selectedCrewId]);


    const handleCreateCrew = async () => {
        if (!newCrewName.trim()) return;
        try {
            await createCrew(newCrewName);
            setNewCrewName("");
            setIsCreatingCrew(false);
        } catch (e: any) {
            Alert.alert("Error", e.message);
        }
    };



    const handleLeaveCrew = async () => {
        Alert.alert("Leave Crew", "Are you sure?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Leave", style: "destructive", onPress: async () => {
                    try {
                        await leaveCrew();
                    } catch (e: any) { Alert.alert("Error", e.message) }
                }
            }
        ]);
    }

    const handleDeleteCrew = async () => {
        Alert.alert("Delete Crew", "Are you sure?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete", style: "destructive", onPress: async () => {
                    try {
                        await deleteCrew();
                    } catch (e: any) { Alert.alert("Error", e.message) }
                }
            }
        ]);
    }


    const handleSelectCrew = (crewId: string) => {
        selectCrew(crewId);
        setIsCrewSelectorOpen(false);
    };

    // --- RENDER STATES ---

    // 1. Loading
    if (loading && userCrews.length === 0) {
        return (
            <ScreenLayout>
                <YStack f={1} jc="center" ai="center">
                    <Text color="$gray10">Loading crews...</Text>
                </YStack>
            </ScreenLayout>
        );
    }

    // 1.5. Error State
    if (error && userCrews.length === 0) {
        return (
            <ScreenLayout>
                <YStack f={1} jc="center" ai="center" p="$4" gap="$4">
                    <IconSymbol name="exclamationmark.triangle" size={48} color={theme.error.get()} />
                    <Text fontSize="$6" fontWeight="800" ta="center" color="$error">
                        Unable to load crews
                    </Text>
                    <Text ta="center" color="$gray10">{error}</Text>
                    <MyButton variant="outline" onPress={() => fetchUserCrews()} mt="$4">
                        <Text color="$color" fontWeight="700">Retry</Text>
                    </MyButton>
                </YStack>
            </ScreenLayout>
        );
    }

    // 2. No Crews (Onboarding)
    if (userCrews.length === 0 && !isCreatingCrew) {
        return (
            <ScreenLayout>
                <YStack f={1} jc="center" ai="center" p="$4" gap="$4">
                    <IconSymbol name="person.3" size={64} color={theme.accent.get()} />
                    <Text fontSize="$6" fontWeight="800" ta="center" color="$color">
                        You are not in a crew
                    </Text>
                    <MyButton variant="primary" onPress={() => setIsCreatingCrew(true)} mt="$4" w="100%">
                        <Text color="$accentColor" fontWeight="700">Create a new Crew</Text>
                    </MyButton>
                    <MyButton variant="ghost" onPress={() => fetchUserCrews()} mt="$2">
                        <Text color="$gray10" fontSize="$2">Refresh</Text>
                    </MyButton>
                </YStack>
            </ScreenLayout>
        );
    }

    // 3. Creating Crew
    if (isCreatingCrew) {
        return (
            <ScreenLayout>
                <YStack f={1} p="$4" gap="$4" jc="center">
                    <Text fontSize="$6" fontWeight="800" color="$color">Create Crew</Text>
                    <MyInput placeholder="Crew Name" value={newCrewName} onChangeText={setNewCrewName} />
                    <XStack gap="$3">
                        <MyButton f={1} variant="outline" onPress={() => setIsCreatingCrew(false)}>
                            <Text color="$color">Cancel</Text>
                        </MyButton>
                        <MyButton f={1} variant="primary" onPress={handleCreateCrew} disabled={loading || !newCrewName.trim()}>
                            <Text color="$accentColor" fontWeight="700">{loading ? "Creating..." : "Create"}</Text>
                        </MyButton>
                    </XStack>
                </YStack>
            </ScreenLayout>
        )
    }

    // 4. MAIN DASHBOARD with Crew Selector
    // Use robust ID comparison
    const currentCrew = userCrews.find(c => String(c.crewId) === String(selectedCrewId)) || userCrews[0];
    const isAdmin = currentCrew?.role?.toLowerCase() === 'admin';

    // Safe guard if something is weird
    if (!currentCrew) return null;

    return (
        <ScreenLayout>
            <YStack f={1} pt="$4">

                {/* TOP CREW SELECTOR */}
                <XStack px="$4" pb="$4" ai="center" jc="space-between" zIndex={10}>
                    <TouchableOpacity onPress={() => setIsCrewSelectorOpen(true)}>
                        <XStack ai="center" gap="$2">
                            <Text fontSize="$8" fontWeight="900" color="$color" numberOfLines={1} maxWidth={250}>
                                {currentCrew.name}
                            </Text>
                            <IconSymbol name="chevron.right" size={24} color={theme.color.get()} style={{ transform: [{ rotate: '90deg' }] }} />
                        </XStack>
                    </TouchableOpacity>

                    {/* Could put a small avatar or profile link here if needed, but keeping clean */}
                </XStack>

                {/* CREW SELECTOR DROPDOWN (Manual Modal Overlay) */}
                {isCrewSelectorOpen && (
                    <TouchableWithoutFeedback onPress={() => setIsCrewSelectorOpen(false)}>
                        <YStack position="absolute" top={0} left={0} right={0} bottom={0} zIndex={100} bg="rgba(0,0,0,0.5)">
                            <YStack mt={100} mx="$4" bg="$surface" borderRadius="$4" p="$2" shadowColor="black" shadowOpacity={0.3} shadowRadius={10} elevation={5}>
                                <Text p="$3" color="$gray10" fontSize="$2" fontWeight="700">SWITCH CREW</Text>
                                <ScrollView maxHeight={300} bounces={false}>
                                    {userCrews.map(c => (
                                        <TouchableOpacity key={c.crewId} onPress={() => handleSelectCrew(c.crewId)}>
                                            <XStack p="$3" ai="center" jc="space-between" bg={c.crewId === selectedCrewId ? "$gray4" : "transparent"} borderRadius="$3">
                                                <Text color="$color" fontWeight={c.crewId === selectedCrewId ? "700" : "400"}>{c.name}</Text>
                                                {c.crewId === selectedCrewId && <IconSymbol name="waveform.path.ecg" size={16} color={theme.accent.get()} />}
                                            </XStack>
                                        </TouchableOpacity>
                                    ))}
                                    <TouchableOpacity onPress={() => { setIsCrewSelectorOpen(false); setIsCreatingCrew(true); }}>
                                        <XStack p="$3" ai="center" gap="$2" borderTopWidth={1} borderColor="$borderColor" mt="$2">
                                            <IconSymbol name="plus" size={16} color={theme.color.get()} />
                                            <Text color="$color">Create new crew</Text>
                                        </XStack>
                                    </TouchableOpacity>
                                </ScrollView>
                            </YStack>
                        </YStack>
                    </TouchableWithoutFeedback>
                )}


                {/* TABS */}
                <XStack px="$4" gap="$2" mb="$4">
                    <TabButton
                        label="Competitions"
                        icon="trophy"
                        isActive={activeTab === 'categories'}
                        onPress={() => setActiveTab('categories')}
                    />
                    <TabButton
                        label="Activity"
                        icon="waveform.path.ecg"
                        isActive={activeTab === 'activity'}
                        onPress={() => setActiveTab('activity')}
                    />
                    <TabButton
                        label="Members"
                        icon="person.3"
                        isActive={activeTab === 'members'}
                        onPress={() => setActiveTab('members')}
                    />
                </XStack>

                {/* CONTENT AREA */}
                <ScrollView f={1} bounces={false} contentContainerStyle={{ paddingBottom: 20 }}>
                    <YStack px="$4" gap="$4">

                        {activeTab === 'categories' && (
                            <CategoryList currentCrewName={currentCrew.name} />
                        )}

                        {activeTab === 'activity' && (
                            <ActivityFeed />
                        )}

                        {activeTab === 'members' && (
                            <YStack gap="$4">
                                {/* Add Member Header */}
                                <XStack jc="space-between" ai="center">
                                    <Text fontSize="$5" fontWeight="700" color="$color">Team Members</Text>
                                    <MyButton
                                        variant="outline"
                                        h={32}
                                        px="$3"
                                        onPress={() => router.push("/add-member")}
                                        bg="$surface"
                                    >
                                        <Text fontSize="$2" fontWeight="700" color="$color">Add</Text>
                                    </MyButton>
                                </XStack>

                                <YStack gap="$2">
                                    {members.map((member) => (
                                        <CrewMemberItem
                                            key={member.id}
                                            member={member}
                                            currentUserId={user?.id || ""}
                                            onRemove={() => removeMember(member.id)}
                                            theme={theme}
                                            isAdmin={isAdmin}
                                        />
                                    ))}
                                </YStack>

                                <YStack mt="$6" pt="$4" borderTopWidth={1} borderColor="$borderColor" gap="$3">
                                    <MyButton variant="outline" onPress={handleLeaveCrew} borderColor="$error" >
                                        <Text color="$error" fontWeight="700">Leave Crew</Text>
                                    </MyButton>
                                    {isAdmin && (
                                        <MyButton variant="ghost" onPress={handleDeleteCrew}>
                                            <Text color="$error" fontWeight="700">Delete Crew (Admin)</Text>
                                        </MyButton>
                                    )}
                                </YStack>
                            </YStack>
                        )}

                    </YStack>
                </ScrollView>
            </YStack>
        </ScreenLayout>
    );
}

// --- SUBCOMPONENTS ---

function TabButton({ label, icon, isActive, onPress }: { label: string, icon: any, isActive: boolean, onPress: () => void }) {
    const theme = useTheme();
    return (
        <TouchableOpacity onPress={onPress} style={{ flex: 1 }}>
            <YStack
                ai="center"
                jc="center"
                gap="$2"
                py="$3"
                borderRadius="$4"
                bg={isActive ? "$gray5" : "transparent"}
            // borderWidth={1} 
            // borderColor={isActive ? "$borderColor" : "transparent"}
            >
                <IconSymbol
                    name={icon}
                    size={20}
                    color={isActive ? theme.color.get() : theme.gray10.get()}
                />
                <Text fontSize="$2" fontWeight={isActive ? "700" : "500"} color={isActive ? "$color" : "$gray10"}>
                    {label}
                </Text>
            </YStack>
        </TouchableOpacity>
    );
}

function CategoryList({ currentCrewName }: { currentCrewName: string }) {
    const router = useRouter();
    const theme = useTheme();

    const { exercises, fetchExercises, loading: loadingExercises } = useExerciseStore();
    const { selectedCrewId, userCrews } = useCrewStore();

    // Find current crew to check role (ensure ID comparison is safe)
    const currentCrew = userCrews.find(c => String(c.crewId) === String(selectedCrewId));
    // Check if role is admin (accounting for potential casing differences or checks)
    const isAdmin = currentCrew?.role?.toLowerCase() === 'admin';

    useEffect(() => {
        if (selectedCrewId) {
            fetchExercises(selectedCrewId);
        }
    }, [selectedCrewId]);

    const handleCategoryPress = (exercise: typeof exercises[0]) => {
        router.push({
            pathname: "/log-entry",
            params: {
                categoryName: exercise.name,
                unit: exercise.unit,
                crewName: currentCrewName,
                crewExerciseId: exercise.id
            }
        });
    };

    return (
        <YStack gap="$3">
            <XStack jc="space-between" ai="center" mb="$2">
                <Text fontSize="$5" fontWeight="700" color="$color">Exercises</Text>
                {isAdmin && (
                    <MyButton variant="ghost" h={30} px="$2" onPress={() => router.push("/add-exercise")}>
                        <Text color="$accent" fontWeight="700" fontSize="$2">+ Add</Text>
                    </MyButton>
                )}
            </XStack>

            {exercises.map((exercise) => (
                <TouchableOpacity key={exercise.id} onPress={() => handleCategoryPress(exercise)}>
                    <YStack p="$4" bg="$surface" borderRadius="$4" borderWidth={1} borderColor="$borderColor">
                        <XStack jc="space-between" ai="center">
                            <Text fontSize="$5" fontWeight="800" color="$color">{exercise.name}</Text>

                            <XStack ai="center" gap="$3">
                                <YStack px="$2" py="$1" bg="$gray5" borderRadius="$4">
                                    <Text fontSize="$2" fontWeight="700" color="$gray10">{exercise.unit}</Text>
                                </YStack>
                                <IconSymbol name="chevron.right" size={20} color={theme.gray10.get()} />
                            </XStack>
                        </XStack>
                    </YStack>
                </TouchableOpacity>
            ))}
            {exercises.length === 0 && !loadingExercises && (
                <Text color="$gray10" textAlign="center" mt="$4">No exercises found. Add one to start!</Text>
            )}
        </YStack>
    );
}

function DisciplineFilterDropdown({
    exercises,
    selectedExerciseId,
    onSelect,
    theme,
}: {
    exercises: any[];
    selectedExerciseId: string | null;
    onSelect: (id: string | null) => void;
    theme: any;
}) {
    const [open, setOpen] = useState(false);
    const selectedName = selectedExerciseId
        ? exercises.find((e) => e.id === selectedExerciseId)?.name || "Select"
        : "All Disciplines";

    return (
        <YStack zIndex={50}>
            <TouchableOpacity onPress={() => setOpen(!open)}>
                <XStack
                    bg="$surface"
                    borderRadius="$4"
                    borderWidth={1}
                    borderColor={selectedExerciseId ? "$accent" : "$borderColor"}
                    px="$4"
                    py="$3"
                    ai="center"
                    jc="space-between"
                >
                    <Text
                        color={selectedExerciseId ? "$accent" : "$color"}
                        fontWeight="700"
                        fontSize="$4"
                    >
                        {selectedName}
                    </Text>
                    <IconSymbol
                        name={open ? "chevron.up" : "chevron.down"}
                        size={16}
                        color={theme.gray10.get()}
                    />
                </XStack>
            </TouchableOpacity>

            {open && (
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
                        {/* All Disciplines option */}
                        <TouchableOpacity
                            onPress={() => {
                                onSelect(null);
                                setOpen(false);
                            }}
                        >
                            <XStack
                                px="$4"
                                py="$3"
                                ai="center"
                                bg={!selectedExerciseId ? "rgba(249,115,22,0.12)" : "transparent"}
                                borderBottomWidth={1}
                                borderColor="$borderColor"
                            >
                                <Text
                                    color={!selectedExerciseId ? "$accent" : "$color"}
                                    fontWeight={!selectedExerciseId ? "800" : "400"}
                                >
                                    All Disciplines
                                </Text>
                            </XStack>
                        </TouchableOpacity>
                        {exercises.map((ex) => (
                            <TouchableOpacity
                                key={ex.id}
                                onPress={() => {
                                    onSelect(ex.id);
                                    setOpen(false);
                                }}
                            >
                                <XStack
                                    px="$4"
                                    py="$3"
                                    ai="center"
                                    jc="space-between"
                                    bg={selectedExerciseId === ex.id ? "rgba(249,115,22,0.12)" : "transparent"}
                                    borderBottomWidth={1}
                                    borderColor="$borderColor"
                                >
                                    <Text
                                        color={selectedExerciseId === ex.id ? "$accent" : "$color"}
                                        fontWeight={selectedExerciseId === ex.id ? "800" : "400"}
                                    >
                                        {ex.name}
                                    </Text>
                                    <Text fontSize="$2" color="$gray10">{ex.unit}</Text>
                                </XStack>
                            </TouchableOpacity>
                        ))}
                    </YStack>
                </YStack>
            )}
        </YStack>
    );
}

function ActivityFeed() {
    const theme = useTheme();
    const { selectedCrewId } = useCrewStore();
    const { exercises } = useExerciseStore();
    const { feed, fetchFeed, loading, error } = useSetStore();
    const { members } = useCrewStore(); // Need members for filtering

    // State
    const [date, setDate] = useState(new Date());
    const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
    const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
    const [showCalendar, setShowCalendar] = useState(false);

    // Helpers
    const formatDate = (d: Date) => d.toISOString().split('T')[0];
    const displayDate = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

    // Check if a date is today (comparing date-only, ignoring time)
    const isToday = (d: Date) => {
        const now = new Date();
        return d.getFullYear() === now.getFullYear() &&
            d.getMonth() === now.getMonth() &&
            d.getDate() === now.getDate();
    };

    // Check if a date is in the future
    const isFuture = (d: Date) => {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        const check = new Date(d);
        check.setHours(0, 0, 0, 0);
        return check > now;
    };

    const canGoForward = !isToday(date);

    // Fetch on change or focus
    useFocusEffect(
        useCallback(() => {
            if (!selectedCrewId) return;
            if (!date) return;

            const formattedDate = formatDate(date);
            if (!formattedDate) return;

            fetchFeed({
                crewId: selectedCrewId,
                date: formattedDate,
                exerciseIds: selectedExerciseId ? [selectedExerciseId] : undefined,
                userIds: selectedMemberId ? [selectedMemberId] : undefined
            });
        }, [selectedCrewId, date, selectedExerciseId, selectedMemberId])
    );

    // Log feed data when it changes
    useEffect(() => {
        if (feed) {
            console.log("📊 Activity Feed Data loaded in UI:", JSON.stringify(feed, null, 2));
        }
    }, [feed]);

    const changeDate = (days: number) => {
        const newDate = new Date(date);
        newDate.setDate(date.getDate() + days);
        // Block future dates
        if (isFuture(newDate)) return;
        setDate(newDate);
    };

    const handleSelectDate = (d: Date) => {
        if (isFuture(d)) return;
        setDate(d);
        setShowCalendar(false);
    };

    const jumpToToday = () => {
        setDate(new Date());
        setShowCalendar(false);
    };

    return (
        <YStack gap="$4">
            {/* 1. Date Header + Calendar (relative wrapper for absolute calendar) */}
            <YStack zIndex={50}>
                <XStack ai="center" jc="space-between" mb="$2">
                    <TouchableOpacity onPress={() => changeDate(-1)}>
                        <XStack p="$2" bg="$surface" borderRadius="$4" borderWidth={1} borderColor="$borderColor">
                            <IconSymbol name="chevron.left" size={20} color={theme.color.get()} />
                        </XStack>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => setShowCalendar(!showCalendar)}>
                        <YStack ai="center">
                            <Text fontSize="$2" color="$gray10" textTransform="uppercase" letterSpacing={1}>Activity for</Text>
                            <XStack ai="center" gap="$2">
                                <Text fontSize="$5" fontWeight="700" color="$accent">{displayDate(date)}</Text>
                                <IconSymbol name="calendar" size={16} color={theme.accent?.get() || '#F97316'} />
                            </XStack>
                            {isToday(date) && (
                                <Text fontSize="$1" color="$accent" fontWeight="600" mt={2}>TODAY</Text>
                            )}
                        </YStack>
                    </TouchableOpacity>

                    {canGoForward ? (
                        <TouchableOpacity onPress={() => changeDate(1)}>
                            <XStack p="$2" bg="$surface" borderRadius="$4" borderWidth={1} borderColor="$borderColor">
                                <IconSymbol name="chevron.right" size={20} color={theme.color.get()} />
                            </XStack>
                        </TouchableOpacity>
                    ) : (
                        <XStack p="$2" opacity={0.2}>
                            <IconSymbol name="chevron.right" size={20} color={theme.gray10.get()} />
                        </XStack>
                    )}
                </XStack>

                {/* "Today" quick jump */}
                {!isToday(date) && !showCalendar && (
                    <XStack jc="center" mt={-8} mb="$1">
                        <TouchableOpacity onPress={jumpToToday}>
                            <XStack px="$3" py="$1.5" bg="$accent" borderRadius="$10" ai="center" gap="$1.5">
                                <IconSymbol name="arrow.uturn.left" size={12} color="white" />
                                <Text color="white" fontSize="$2" fontWeight="700">Back to Today</Text>
                            </XStack>
                        </TouchableOpacity>
                    </XStack>
                )}

                {/* Calendar Picker — absolute overlay */}
                {showCalendar && (
                    <YStack position="absolute" top="100%" left={0} right={0} zIndex={100} pt="$2">
                        <CalendarPicker
                            selectedDate={date}
                            onSelectDate={handleSelectDate}
                            onClose={() => setShowCalendar(false)}
                            theme={theme}
                        />
                    </YStack>
                )}
            </YStack>

            {/* 2. Discipline Filter (Dropdown) */}
            <DisciplineFilterDropdown
                exercises={exercises}
                selectedExerciseId={selectedExerciseId}
                onSelect={setSelectedExerciseId}
                theme={theme}
            />

            {/* 3. Winner Highlight (Only if one exercise selected & winner exists) */}
            {selectedExerciseId && feed?.winner && (
                <XStack p="$3" bg="rgba(255, 215, 0, 0.1)" borderRadius="$4" borderColor="#fbbf24" borderWidth={1} ai="center" gap="$3" mb="$2">
                    <IconSymbol name="trophy.fill" size={24} color="#fbbf24" />
                    <YStack f={1}>
                        <Text color="#fbbf24" fontWeight="800" textTransform="uppercase" fontSize="$2" mb={4}>Daily Winner</Text>

                        {/* Winner Name */}
                        <Text color="$color" fontSize="$5" fontWeight="900" lineHeight={24}>
                            {feed.items.find((i: FeedItem) => i.user.id === feed.winner?.userId)?.user.username || "Champion"}
                        </Text>

                        {/* Winner Stats */}
                        <Text color="$gray10" fontSize="$4" fontWeight="500">
                            {feed.winner.totalAmount}
                            {" "}
                            <Text fontSize="$3" textTransform="lowercase">
                                {feed.items.find((i: FeedItem) => i.user.id === feed.winner?.userId)?.crewExercise.unit || ""}
                            </Text>
                        </Text>
                    </YStack>
                </XStack>
            )}

            {/* 4. Feed List */}
            {error ? (
                <YStack py="$8" ai="center" jc="center" gap="$4">
                    <IconSymbol name="exclamationmark.triangle" size={32} color={theme.error.get()} />
                    <Text color="$error" ta="center">Failed to load activity.</Text>
                    <MyButton variant="outline" onPress={() => fetchFeed({
                        crewId: selectedCrewId!,
                        date: formatDate(date),
                        exerciseIds: selectedExerciseId ? [selectedExerciseId] : undefined,
                        userIds: selectedMemberId ? [selectedMemberId] : undefined
                    })}>
                        <Text color="$color">Retry</Text>
                    </MyButton>
                </YStack>
            ) : loading ? (
                <YStack py="$8" ai="center" jc="center">
                    <Text color="$gray10">Loading activity...</Text>
                </YStack>
            ) : (!feed?.items || feed.items.length === 0) ? (
                <YStack py="$8" ai="center" jc="center" gap="$2" opacity={0.5}>
                    <IconSymbol name="figure.run" size={32} color={theme.gray10.get()} />
                    <Text color="$gray10">No activity recorded for this day.</Text>
                </YStack>
            ) : (
                <FeedList items={feed.items} />
            )}
        </YStack>
    );
}

// --- CALENDAR PICKER COMPONENT ---

function CalendarPicker({
    selectedDate,
    onSelectDate,
    onClose,
    theme
}: {
    selectedDate: Date;
    onSelectDate: (d: Date) => void;
    onClose: () => void;
    theme: any;
}) {
    const [viewMonth, setViewMonth] = useState(selectedDate.getMonth());
    const [viewYear, setViewYear] = useState(selectedDate.getFullYear());

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun

    // Adjust so Monday = 0
    const startOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];

    const isSameDay = (a: Date, b: Date) =>
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();

    const isFutureDay = (y: number, m: number, d: number) => {
        const check = new Date(y, m, d);
        check.setHours(0, 0, 0, 0);
        return check > today;
    };

    const canGoNextMonth = () => {
        // Can't go to a month that's entirely in the future
        const firstOfNext = new Date(viewYear, viewMonth + 1, 1);
        firstOfNext.setHours(0, 0, 0, 0);
        return firstOfNext <= today;
    };

    const prevMonth = () => {
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear(viewYear - 1);
        } else {
            setViewMonth(viewMonth - 1);
        }
    };

    const nextMonth = () => {
        if (!canGoNextMonth()) return;
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear(viewYear + 1);
        } else {
            setViewMonth(viewMonth + 1);
        }
    };

    // Build grid cells
    const cells: (number | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    // Fill remaining to complete last row
    while (cells.length % 7 !== 0) cells.push(null);

    return (
        <YStack bg="$surface" borderRadius="$4" borderWidth={1} borderColor="$borderColor" p="$3" gap="$3">
            {/* Month/Year Header */}
            <XStack ai="center" jc="space-between">
                <TouchableOpacity onPress={prevMonth}>
                    <XStack p="$2">
                        <IconSymbol name="chevron.left" size={18} color={theme.color.get()} />
                    </XStack>
                </TouchableOpacity>
                <Text fontSize="$4" fontWeight="800" color="$color">
                    {monthNames[viewMonth]} {viewYear}
                </Text>
                {canGoNextMonth() ? (
                    <TouchableOpacity onPress={nextMonth}>
                        <XStack p="$2">
                            <IconSymbol name="chevron.right" size={18} color={theme.color.get()} />
                        </XStack>
                    </TouchableOpacity>
                ) : (
                    <XStack p="$2" opacity={0.2}>
                        <IconSymbol name="chevron.right" size={18} color={theme.gray10.get()} />
                    </XStack>
                )}
            </XStack>

            {/* Day Name Headers */}
            <XStack jc="space-around">
                {dayNames.map(dn => (
                    <YStack key={dn} w={36} ai="center">
                        <Text fontSize={11} fontWeight="600" color="$gray10">{dn}</Text>
                    </YStack>
                ))}
            </XStack>

            {/* Day Grid */}
            <YStack gap="$1">
                {Array.from({ length: cells.length / 7 }, (_, row) => (
                    <XStack key={row} jc="space-around">
                        {cells.slice(row * 7, row * 7 + 7).map((day, col) => {
                            if (day === null) {
                                return <YStack key={`empty-${col}`} w={36} h={36} />;
                            }

                            const cellDate = new Date(viewYear, viewMonth, day);
                            const isSelected = isSameDay(cellDate, selectedDate);
                            const isTodayCell = isSameDay(cellDate, today);
                            const isFuture = isFutureDay(viewYear, viewMonth, day);

                            return (
                                <TouchableOpacity
                                    key={day}
                                    onPress={() => !isFuture && onSelectDate(cellDate)}
                                    disabled={isFuture}
                                >
                                    <YStack
                                        w={36}
                                        h={36}
                                        ai="center"
                                        jc="center"
                                        borderRadius="$10"
                                        bg={isSelected ? "$accent" : isTodayCell ? "$gray5" : "transparent"}
                                        opacity={isFuture ? 0.2 : 1}
                                        borderWidth={isTodayCell && !isSelected ? 1 : 0}
                                        borderColor="$accent"
                                    >
                                        <Text
                                            fontSize="$3"
                                            fontWeight={isSelected || isTodayCell ? "800" : "400"}
                                            color={isSelected ? "white" : isFuture ? "$gray10" : "$color"}
                                        >
                                            {day}
                                        </Text>
                                    </YStack>
                                </TouchableOpacity>
                            );
                        })}
                    </XStack>
                ))}
            </YStack>

            {/* Quick Actions */}
            <XStack jc="space-between" ai="center" pt="$2" borderTopWidth={1} borderColor="$borderColor">
                <TouchableOpacity onPress={() => {
                    const t = new Date();
                    setViewMonth(t.getMonth());
                    setViewYear(t.getFullYear());
                    onSelectDate(t);
                }}>
                    <XStack px="$3" py="$2" bg="$gray5" borderRadius="$3" ai="center" gap="$1.5">
                        <IconSymbol name="arrow.uturn.left" size={12} color={theme.accent?.get() || '#F97316'} />
                        <Text fontSize="$2" fontWeight="700" color="$accent">Today</Text>
                    </XStack>
                </TouchableOpacity>
                <TouchableOpacity onPress={onClose}>
                    <XStack px="$3" py="$2">
                        <Text fontSize="$2" fontWeight="600" color="$gray10">Close</Text>
                    </XStack>
                </TouchableOpacity>
            </XStack>
        </YStack>
    );
}

// --- HELPER COMPONENTS FOR ACTIVITY FEED ---

function FeedList({ items }: { items: FeedItem[] }) {
    const theme = useTheme();

    // Calculate totals per User + Exercise
    const totals = items.reduce((acc, item) => {
        const key = `${item.user.id}_${item.crewExercise.id}`;
        // Prioritize value first (if exists), then amount (legacy/new simple)
        // Note: For advanced sets (weight/reps), we usually sum 'reps' or 'weight * reps', but for now let's sum 'amount' or 'value' or 'reps'
        const val = item.value ?? item.amount ?? item.reps ?? 0;
        acc[key] = (acc[key] || 0) + val;
        return acc;
    }, {} as Record<string, number>);

    // Sort items by date descending (Newest first)
    const sortedItems = [...items].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
        <YStack gap="$2.5">
            {sortedItems.map((item) => {
                const totalKey = `${item.user.id}_${item.crewExercise.id}`;
                const total = totals[totalKey] || 0;
                return <TimelineCard key={item.id} item={item} theme={theme} totalForDay={total} />;
            })}
        </YStack>
    );
}

function TimelineCard({ item, theme, totalForDay }: { item: FeedItem; theme: any, totalForDay: number }) {
    const router = useRouter();
    const isBodyweight = item.weight === 0 || item.weight === null;
    const timeString = new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    // Use username from backend, fallback to '?'
    const username = item.user.username || "Unknown";
    const initial = (username[0] || "?").toUpperCase();

    const navigateToProfile = () => {
        router.push({ pathname: '/user-details', params: { userId: item.user.id } });
    };

    return (
        <XStack
            bg="$surface"
            p="$3"
            borderRadius="$4"
            borderWidth={1}
            borderColor="$borderColor"
            gap="$3"
            ai="flex-start"
        >
            {/* 1. Avatar — tappable */}
            <TouchableOpacity onPress={navigateToProfile}>
                <YStack w={40} h={40} borderRadius="$10" bg="$gray5" jc="center" ai="center">
                    <Text fontSize="$4" fontWeight="800" color="$color">{initial}</Text>
                </YStack>
            </TouchableOpacity>

            {/* 2. Content */}
            <YStack f={1} gap="$1">
                {/* Header: [Username] logged [Exercise] */}
                <Text fontSize="$3" color="$color" lineHeight={20}>
                    <TouchableOpacity onPress={navigateToProfile}>
                        <Text fontWeight="800">{username}</Text>
                    </TouchableOpacity>
                    <Text color="$gray10"> logged </Text>
                    <Text fontWeight="700" color="$accent">{item.crewExercise.name}</Text>
                </Text>

                {/* Main Value: Amount + Unit (or Weight/Reps logic) */}
                <XStack ai="center" gap="$2">
                    <Text fontSize="$5" fontWeight="900" color="$color">
                        {item.weight != null && item.reps != null ? (
                            /* Weighted or Bodyweight Reps */
                            isBodyweight ? (
                                `${item.reps} reps`
                            ) : (
                                <Text>{item.weight} kg <Text fontSize="$3" fontWeight="400" color="$gray10">× {item.reps}</Text></Text>
                            )
                        ) : item.value != null ? (
                            /* Direct Value (Distance/Time) */
                            <Text>{item.value} <Text fontSize="$4" fontWeight="500" color="$gray10">{item.crewExercise.unit}</Text></Text>
                        ) : (
                            /* Fallback to simple amount if other fields empty */
                            `${item.amount} ${item.crewExercise.unit}`
                        )}
                    </Text>
                </XStack>

                {/* Note */}
                {item.notes && (
                    <Text fontSize="$3" color="$gray10" fontStyle="italic">
                        "{item.notes}"
                    </Text>
                )}
            </YStack>

            {/* 3. Time & Total */}
            <YStack ai="flex-end" gap="$1">
                <Text fontSize="$2" color="$gray10">{timeString}</Text>
                <Text fontSize="$2" color="$gray10" fontWeight="600">
                    total {totalForDay} {item.crewExercise.unit}
                </Text>
            </YStack>
        </XStack>
    );
}

function CrewMemberItem({ member, currentUserId, onRemove, theme, isAdmin }: { member: CrewMember, currentUserId: string, onRemove: () => void, theme: any, isAdmin: boolean }) {
    if (!member.user) return null;

    const router = useRouter();
    const [isConfirming, setIsConfirming] = useState(false);

    const isMe = member.user.id === currentUserId;
    const canRemove = isAdmin && !isMe;
    const username = member.user.username?.trim();
    const email = member.user.email;

    // If username exists, use it. Otherwise fallback to email.
    const displayName = username || email;
    const initial = (displayName?.[0] || "?").toUpperCase();

    // Only show email in the second line if we are showing a username in the first line
    const showSecondaryEmail = !!username && username !== email;

    const navigateToProfile = () => {
        router.push({ pathname: '/user-details', params: { userId: member.user.id } });
    };

    return (
        <YStack>
            <XStack ai="center" py="$3" px="$3" bg="$surface" borderRadius="$4" borderWidth={1} borderColor="$borderColor" gap="$3">
                <TouchableOpacity onPress={navigateToProfile} style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 }}>
                    <YStack w={40} h={40} borderRadius="$10" bg="$gray5" jc="center" ai="center">
                        <Text fontSize="$4" fontWeight="bold" color="$color">{initial}</Text>
                    </YStack>
                    <YStack f={1}>
                        <XStack ai="center" gap="$2">
                            <Text color="$color" fontSize="$3" fontWeight="700">
                                {displayName}
                            </Text>
                            {member.role === 'admin' && (
                                <YStack px="$2" py="$1" bg="$accent" borderRadius="$4">
                                    <Text fontSize={10} color="$accentColor" fontWeight="800">ADMIN</Text>
                                </YStack>
                            )}
                        </XStack>
                        {showSecondaryEmail && (
                            <Text color="$gray10" fontSize="$2">{email}</Text>
                        )}
                    </YStack>
                </TouchableOpacity>

                {canRemove && (
                    isConfirming ? (
                        <XStack gap="$2">
                            <MyButton
                                w={36}
                                h={36}
                                bg="$gray4"
                                onPress={() => setIsConfirming(false)}
                                p="$0"
                                jc="center"
                                ai="center"
                            >
                                <IconSymbol name="xmark" size={16} color={theme.gray10.get()} />
                            </MyButton>
                            <MyButton
                                w={36}
                                h={36}
                                bg="$accent"
                                onPress={onRemove}
                                p="$0"
                                jc="center"
                                ai="center"
                            >
                                <IconSymbol name="checkmark" size={16} color="white" />
                            </MyButton>
                        </XStack>
                    ) : (
                        <MyButton
                            w={36}
                            h={36}
                            bg="$gray4"
                            onPress={() => setIsConfirming(true)}
                            p="$0"
                            jc="center"
                            ai="center"
                        >
                            <IconSymbol name="xmark" size={16} color={theme.gray10.get()} />
                        </MyButton>
                    )
                )}
            </XStack>
            {isConfirming && (
                <Text color="$accent" fontSize="$2" textAlign="right" mt="$1" mr="$2">
                    Remove this member from the crew?
                </Text>
            )}
        </YStack>
    )
}
