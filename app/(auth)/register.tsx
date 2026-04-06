import { MyButton } from "@/components/ui/MyButton";
import { MyInput } from "@/components/ui/MyInput";
import { Link } from "expo-router";
import { useState } from "react";
import { Text, XStack, YStack } from "tamagui";
import { useAuthStore } from "../../src/auth/auth.store";

export default function RegisterScreen() {
  const register = useAuthStore((s) => s.register);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onRegister = async () => {
    setError(null);
    setLoading(true);
    try {
      await register(email, password, username);
    } catch (e: any) {
      setError(e.message ?? "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <YStack f={1} jc="center" px="$4" gap="$4">
      <YStack gap="$2" mb="$4">
        <Text fontSize="$9" fontWeight="800" ta="center" color="$accent">
          CREWFIT
        </Text>
        <Text fontSize="$5" ta="center" color="$colorFocus">
          Join the Crew.
        </Text>
      </YStack>

      <YStack gap="$4">
        <YStack gap="$2">
          <Text fontSize="$3" ml="$1" fontWeight="600" color="$color">Username</Text>
          <MyInput
            placeholder="Choose a username"
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
          />
        </YStack>

        <YStack gap="$2">
          <Text fontSize="$3" ml="$1" fontWeight="600" color="$color">Email</Text>
          <MyInput
            placeholder="Enter your email"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
        </YStack>

        <YStack gap="$2">
          <Text fontSize="$3" ml="$1" fontWeight="600" color="$color">Password</Text>
          <MyInput
            placeholder="Create a password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </YStack>

        {error && (
          <Text color="$error" ta="center" fontSize="$3">
            {error}
          </Text>
        )}

        <MyButton onPress={onRegister} disabled={loading} mt="$2">
          <Text color="$accentColor" fontWeight="700" fontSize="$4">
            {loading ? "Creating account..." : "Register"}
          </Text>
        </MyButton>
      </YStack>

      <XStack jc="center" mt="$6">
        <Link href="/(auth)/login">
          <Text color="$gray10">
            Already have an account? <Text color="$accent" fontWeight="700">Login</Text>
          </Text>
        </Link>
      </XStack>
    </YStack>
  );
}
