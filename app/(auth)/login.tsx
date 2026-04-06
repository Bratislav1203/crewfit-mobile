import { MyButton } from "@/components/ui/MyButton";
import { MyInput } from "@/components/ui/MyInput";
import { Link } from "expo-router";
import { useState } from "react";
import { Text, XStack, YStack } from "tamagui";
import { useAuthStore } from "../../src/auth/auth.store";

export default function LoginScreen() {
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
    } catch (e: any) {
      if (e?.status === 401) {
        setError("Invalid email or password.");
      } else {
        setError(e.message ?? "Login failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <YStack f={1} jc="center" px="$4" gap="$4">
      <YStack gap="$2" mb="$4">
        <Text fontSize="$5" ta="center" color="$colorFocus">
          Welcome back.
        </Text>
      </YStack>

      <YStack gap="$4">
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
            placeholder="Enter your password"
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

        <MyButton onPress={onLogin} disabled={loading} mt="$2">
          <Text color="$accentColor" fontWeight="700" fontSize="$4">
            {loading ? "Signing in..." : "Login"}
          </Text>
        </MyButton>
      </YStack>

      <XStack jc="center" mt="$6">
        <Link href="/(auth)/register">
          <Text color="$gray10">
            No account? <Text color="$accent" fontWeight="700">Register</Text>
          </Text>
        </Link>
      </XStack>
    </YStack>
  );
}
