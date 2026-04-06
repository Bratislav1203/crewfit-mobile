import { IconSymbol } from "@/components/ui/icon-symbol";
import { useState } from "react";
import { TouchableOpacity } from "react-native";
import { Text, XStack, YStack, useTheme } from "tamagui";

interface CalendarGridProps {
    activeDays: string[]; // YYYY-MM-DD format
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getMonthData(year: number, month: number) {
    // Use UTC to match backend activeDays format
    const firstDay = new Date(Date.UTC(year, month, 1));
    const lastDay = new Date(Date.UTC(year, month + 1, 0));
    const daysInMonth = lastDay.getUTCDate();

    // JS getUTCDay() returns 0=Sun..6=Sat; convert to Mon-based (0=Mon..6=Sun)
    let startDow = firstDay.getUTCDay() - 1;
    if (startDow < 0) startDow = 6;

    return { daysInMonth, startDow };
}

function formatYMD(year: number, month: number, day: number): string {
    const m = String(month + 1).padStart(2, "0");
    const d = String(day).padStart(2, "0");
    return `${year}-${m}-${d}`;
}

export default function CalendarGrid({ activeDays }: CalendarGridProps) {
    const theme = useTheme();
    const now = new Date();
    const [viewYear, setViewYear] = useState(now.getUTCFullYear());
    const [viewMonth, setViewMonth] = useState(now.getUTCMonth());

    const { daysInMonth, startDow } = getMonthData(viewYear, viewMonth);
    const activeSet = new Set(activeDays);

    const todayStr = formatYMD(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const monthLabel = new Date(Date.UTC(viewYear, viewMonth)).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    });

    const prevMonth = () => {
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear(viewYear - 1);
        } else {
            setViewMonth(viewMonth - 1);
        }
    };

    const nextMonth = () => {
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear(viewYear + 1);
        } else {
            setViewMonth(viewMonth + 1);
        }
    };

    // Build grid cells: leading blanks + day numbers
    const cells: (number | null)[] = [];
    for (let i = 0; i < startDow; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    // Pad to complete final row
    while (cells.length % 7 !== 0) cells.push(null);

    return (
        <YStack bg="$surface" borderRadius="$4" borderWidth={1} borderColor="$borderColor" p="$4" gap="$3">
            {/* Month navigation */}
            <XStack ai="center" jc="space-between">
                <TouchableOpacity onPress={prevMonth}>
                    <XStack p="$1">
                        <IconSymbol name="chevron.left" size={18} color={theme.color.get()} />
                    </XStack>
                </TouchableOpacity>
                <Text color="$color" fontSize="$4" fontWeight="800">{monthLabel}</Text>
                <TouchableOpacity onPress={nextMonth}>
                    <XStack p="$1">
                        <IconSymbol name="chevron.right" size={18} color={theme.color.get()} />
                    </XStack>
                </TouchableOpacity>
            </XStack>

            {/* Day headers */}
            <XStack>
                {DAY_LABELS.map((label) => (
                    <YStack key={label} f={1} ai="center" py="$1">
                        <Text color="$gray10" fontSize={11} fontWeight="600">{label}</Text>
                    </YStack>
                ))}
            </XStack>

            {/* Calendar grid */}
            {Array.from({ length: cells.length / 7 }, (_, rowIdx) => (
                <XStack key={rowIdx}>
                    {cells.slice(rowIdx * 7, rowIdx * 7 + 7).map((day, colIdx) => {
                        if (day === null) {
                            return <YStack key={`blank-${colIdx}`} f={1} h={36} />;
                        }

                        const dateStr = formatYMD(viewYear, viewMonth, day);
                        const isActive = activeSet.has(dateStr);
                        const isToday = dateStr === todayStr;

                        return (
                            <YStack key={day} f={1} ai="center" jc="center" h={36}>
                                <YStack
                                    w={30}
                                    h={30}
                                    ai="center"
                                    jc="center"
                                    borderRadius="$10"
                                    borderWidth={isToday ? 2 : 0}
                                    borderColor={isToday ? "$accent" : "transparent"}
                                    bg={isActive ? "rgba(249,115,22,0.15)" : "transparent"}
                                >
                                    <Text
                                        fontSize={13}
                                        fontWeight={isToday ? "900" : isActive ? "700" : "400"}
                                        color={isActive ? "$accent" : "$color"}
                                    >
                                        {day}
                                    </Text>
                                    {isActive && (
                                        <YStack
                                            position="absolute"
                                            bottom={1}
                                            w={5}
                                            h={5}
                                            borderRadius="$10"
                                            bg="$accent"
                                        />
                                    )}
                                </YStack>
                            </YStack>
                        );
                    })}
                </XStack>
            ))}

            {/* Legend */}
            <XStack ai="center" gap="$3" mt="$1" jc="center">
                <XStack ai="center" gap="$1">
                    <YStack w={8} h={8} borderRadius="$10" bg="$accent" />
                    <Text color="$gray10" fontSize={11}>Active day</Text>
                </XStack>
                <XStack ai="center" gap="$1">
                    <YStack w={8} h={8} borderRadius="$10" borderWidth={2} borderColor="$accent" />
                    <Text color="$gray10" fontSize={11}>Today</Text>
                </XStack>
            </XStack>
        </YStack>
    );
}
