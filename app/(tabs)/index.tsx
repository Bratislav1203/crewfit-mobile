import { Card } from "@/components/ui/Card";
import { ScreenLayout } from "@/components/ui/ScreenLayout";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { ScrollView, Text, XStack, YStack } from "tamagui";
import { useAuthStore } from "../../src/auth/auth.store";

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);

  return (
    <ScreenLayout>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
        <YStack f={1} gap="$5" pb="$8" px="$4">

          {/* HEADER */}
          <YStack pt="$4" pb="$2">
            <Text fontSize="$3" color="$colorFocus" textTransform="uppercase" letterSpacing={1} mb="$1">
              Welcome back to
            </Text>
            <Text fontSize={42} fontWeight="900" color="$color" lineHeight={44}>
              IRON
            </Text>
            <Text fontSize={42} fontWeight="900" color="$accent" lineHeight={44} mt={-5}>
              SQUAD
            </Text>
            <Text fontSize="$4" color="$gray10" mt="$2">
              Stay consistent. Stay hard.
            </Text>
          </YStack>

          {/* STATS CARDS (Vertical Stack) */}
          <YStack gap="$3">

            {/* CARD 1: Workout Status */}
            <Card variant="elevated" p="$0" borderWidth={1} borderColor="$borderColor">
              <XStack ai="center" p="$4" gap="$4">
                <YStack w={48} h={48} borderRadius="$12" bg="$surface" jc="center" ai="center" borderColor="$borderColor" borderWidth={1}>
                  <IconSymbol name="figure.run" size={24} color="#a3e635" />
                </YStack>
                <YStack f={1}>
                  <Text fontSize="$6" fontWeight="800" color="$color">
                    3/5
                  </Text>
                  <Text fontSize="$3" color="$colorFocus">
                    Workouts completed this week
                  </Text>
                </YStack>
              </XStack>
            </Card>

            {/* CARD 2: Streak */}
            <Card variant="elevated" p="$0" borderWidth={1} borderColor="$borderColor">
              <XStack ai="center" p="$4" gap="$4">
                <YStack w={48} h={48} borderRadius="$12" bg="$surface" jc="center" ai="center" borderColor="$borderColor" borderWidth={1}>
                  <IconSymbol name="flame.fill" size={24} color="#FACC15" />
                </YStack>
                <YStack f={1}>
                  <Text fontSize="$6" fontWeight="800" color="$color">
                    7 Day
                  </Text>
                  <Text fontSize="$3" color="$colorFocus">
                    Active Streak
                  </Text>
                </YStack>
              </XStack>
            </Card>

          </YStack>




          {/* ACTIVITY FEED */}
          <YStack mt="$4" gap="$3">
            <XStack jc="space-between" ai="center">
              <Text fontSize="$5" fontWeight="700" color="$color">
                Today in the crew
              </Text>
              <Text fontSize="$3" color="$accent">
                View all
              </Text>
            </XStack>

            <YStack>
              {/* Activity Item 1 */}
              <XStack ai="center" py="$3" borderBottomWidth={1} borderColor="$borderColor" gap="$3">
                <YStack w={40} h={40} borderRadius="$10" bg="$gray5" jc="center" ai="center">
                  <Text fontSize="$4" fontWeight="bold">M</Text>
                </YStack>
                <YStack f={1}>
                  <Text color="$color" fontSize="$3">
                    <Text fontWeight="700">Marko</Text> finished Upper Body
                  </Text>
                </YStack>
                <Text color="$gray9" fontSize="$2">2h ago</Text>
              </XStack>

              {/* Activity Item 2 */}
              <XStack ai="center" py="$3" borderBottomWidth={1} borderColor="$borderColor" gap="$3">
                <YStack w={40} h={40} borderRadius="$10" bg="$gray5" jc="center" ai="center">
                  <Text fontSize="$4" fontWeight="bold">N</Text>
                </YStack>
                <YStack f={1}>
                  <Text color="$color" fontSize="$3">
                    <Text fontWeight="700">Nikola</Text> hit a PR on Bench
                  </Text>
                </YStack>
                <Text color="$gray9" fontSize="$2">4h ago</Text>
              </XStack>
            </YStack>
          </YStack>

        </YStack>
      </ScrollView>
    </ScreenLayout>
  );
}
