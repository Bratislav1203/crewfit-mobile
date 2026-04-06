import { useAuthStore } from '@/src/auth/auth.store';
import { useDailyEventsStore } from '@/src/events/events.store';
import React, { useEffect } from 'react';
import { Dimensions, Modal, StyleSheet } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming
} from 'react-native-reanimated';
import { Button, Text, YStack } from 'tamagui';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const EVENT_CONFIG = {
    FIRST_PLACE: {
        title: 'You won!',
        subtitle: 'You dominated yesterday',
        color: '#FFD700', // Gold
        icon: '🏆',
    },
    SECOND_PLACE: {
        title: 'So close!',
        subtitle: 'You finished 2nd yesterday',
        color: '#C0C0C0', // Silver
        icon: '🥈',
    },
    LOST_STREAK: {
        title: 'Streak lost',
        subtitle: 'You missed yesterday',
        color: '#EF4444', // Red
        icon: '💔',
    },
    WEEK_COMPLETE: {
        title: 'Week complete!',
        subtitle: 'You finished the week strong',
        color: '#10B981', // Emerald
        icon: '📅',
    },
};

export function DailyEventModal() {
    const { currentEvent, dismissCurrentEvent, fetchEvents } = useDailyEventsStore();
    const { accessToken } = useAuthStore();

    const opacity = useSharedValue(0);
    const scale = useSharedValue(0.8);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ scale: scale.value }],
    }));

    useEffect(() => {
        if (accessToken) {
            fetchEvents(accessToken);
        }
    }, []);

    useEffect(() => {
        if (currentEvent) {
            opacity.value = withTiming(1, { duration: 400 });
            scale.value = withSpring(1, { damping: 15, stiffness: 100 });
        } else {
            opacity.value = 0;
            scale.value = 0.8;
        }
    }, [currentEvent]);

    const handleDismiss = () => {
        if (!accessToken) return;
        opacity.value = withTiming(0, { duration: 200 });
        scale.value = withTiming(0.8, { duration: 200 });
        setTimeout(() => {
            dismissCurrentEvent(accessToken);
        }, 250);
    };

    if (!currentEvent) return null;

    const config = EVENT_CONFIG[currentEvent.type as keyof typeof EVENT_CONFIG] || EVENT_CONFIG.WEEK_COMPLETE;
    const payload = currentEvent.payload as any;
    const highlightNumber = payload?.total || payload?.rank;
    const disciplineName = payload?.discipline?.name;
    const winnerName = payload?.winner?.username || 'neko drugi';

    const subtitleText = currentEvent.type === 'SECOND_PLACE'
        ? (disciplineName ? `Završio si drugi u ${disciplineName}.` : 'Završio si drugi.')
        : config.subtitle;

    return (
        <Modal
            transparent
            visible={!!currentEvent}
            animationType="none"
        >
            <YStack f={1} jc="center" ai="center">
                {/* Backdrop */}
                <YStack
                    position="absolute" top={0} left={0} right={0} bottom={0}
                    bg="rgba(0,0,0,0.7)"
                    onPress={handleDismiss}
                />

                <Animated.View style={[styles.modalContent, animatedStyle]}>
                    <YStack
                        bg="$surface"
                        borderRadius="$6"
                        p="$5"
                        w={Math.min(SCREEN_WIDTH * 0.75, 320)}
                        borderWidth={2}
                        borderColor={config.color}
                        gap="$3"
                        ai="center"
                        shadowColor="black"
                        shadowOpacity={0.5}
                        shadowRadius={20}
                        elevation={10}
                    >
                        <Text fontSize={48} mb="$1">{config.icon}</Text>

                        <YStack ai="center" gap="$0.5">
                            <Text fontSize="$6" fontWeight="900" color="$color" textAlign="center">
                                {config.title}
                            </Text>
                            <Text fontSize="$3" color="$gray10" textAlign="center">
                                {subtitleText}
                            </Text>
                            {currentEvent.type === 'SECOND_PLACE' && (
                                <Text fontSize="$3" color="$gray10" textAlign="center">
                                    Prejebo te <Text fontWeight="900" color="$color">{winnerName}.</Text>
                                </Text>
                            )}
                        </YStack>

                        {highlightNumber !== undefined && (
                            <YStack
                                bg={config.color + '20'}
                                px="$4"
                                py="$1.5"
                                borderRadius="$4"
                                mt="$1"
                                ai="center"
                            >
                                <Text fontSize="$8" fontWeight="900" color={config.color}>
                                    {highlightNumber}
                                </Text>
                                {currentEvent.type.includes('PLACE') && (
                                    <Text fontSize="$1" fontWeight="700" color={config.color} textTransform="uppercase">
                                        Total Reps
                                    </Text>
                                )}
                            </YStack>
                        )}

                        <Button
                            mt="$2"
                            w="100%"
                            size="$4"
                            bg={config.color}
                            pressStyle={{ opacity: 0.8 }}
                            onPress={handleDismiss}
                        >
                            <Text color="white" fontWeight="900" fontSize="$4">AWESOME</Text>
                        </Button>
                    </YStack>
                </Animated.View>
            </YStack>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalContent: {
        zIndex: 100,
    }
});
