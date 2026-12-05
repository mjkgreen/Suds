import { Link } from 'expo-router';
import Head from 'expo-router/head';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';
import * as AppleAuthentication from 'expo-apple-authentication';
import { PendingInviteBanner } from '@/components/invite/PendingInviteBanner';

export default function SignInScreen() {
  const { signInWithEmail, signInWithApple, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      await signInWithEmail(email.trim().toLowerCase(), password);
    } catch (err: any) {
      setError(err.message ?? 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  async function handleAppleSignIn() {
    setError(null);
    setLoading(true);
    try {
      await signInWithApple();
    } catch (err: any) {
      if (err.code !== 'ERR_REQUEST_CANCELED') {
        setError(err.message ?? 'Apple sign-in failed.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Head>
        <title>Sign In | Suds</title>
        <meta name="robots" content="noindex" />
      </Head>
      <SafeAreaView className="flex-1 bg-background">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 px-6 pt-16 pb-10" style={{ maxWidth: 480, width: '100%', alignSelf: 'center' }}>
            {/* Header */}
            <View className="items-center mb-12">
              <Image
                source={require('../../assets/Suds.png')}
                style={{ width: 180, height: 80 }}
                contentFit="contain"
              />
              <Text className="text-muted-foreground text-base mt-2">Social drinking tracker</Text>
            </View>

            <PendingInviteBanner />

            {/* Form */}
            <View className="gap-4">
              <View>
                <Text className="text-foreground font-medium mb-1.5 text-sm">Email</Text>
                <TextInput
                  className="bg-card border border-border rounded-xl px-4 py-3 text-base text-foreground"
                  placeholder="you@example.com"
                  placeholderTextColor="#9ca3af"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                />
              </View>

              <View>
                <Text className="text-foreground font-medium mb-1.5 text-sm">Password</Text>
                <TextInput
                  className="bg-card border border-border rounded-xl px-4 py-3 text-base text-foreground"
                  placeholder="••••••••"
                  placeholderTextColor="#9ca3af"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoComplete="password"
                />
              </View>

              {error && (
                <View className="bg-destructive/10 border border-destructive/20 rounded-xl px-4 py-3">
                  <Text className="text-destructive text-sm">{error}</Text>
                </View>
              )}

              <Button
                label="Sign In"
                onPress={handleSignIn}
                loading={loading}
                size="lg"
                className="mt-2"
              />

              <View className="flex-row items-center justify-center mt-2 mb-2">
                <View className="flex-1 h-[1px] bg-border" />
                <Text className="text-muted-foreground px-4 font-medium text-sm">Or</Text>
                <View className="flex-1 h-[1px] bg-border" />
              </View>

              {Platform.OS === 'ios' && (
                <AppleAuthentication.AppleAuthenticationButton
                  buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
                  buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                  cornerRadius={12}
                  style={{ width: '100%', height: 56, marginBottom: 12 }}
                  onPress={handleAppleSignIn}
                />
              )}

              {Platform.OS === 'web' && (
                <Button
                  label="Sign in with Apple"
                  onPress={handleAppleSignIn}
                  disabled={loading}
                  variant="apple"
                  size="lg"
                  icon={<Ionicons name="logo-apple" size={20} color="#fff" />}
                />
              )}

              <Button
                label="Sign in with Google"
                onPress={async () => {
                  setLoading(true);
                  try {
                    await signInWithGoogle();
                  } catch (err: any) {
                    setError(err.message ?? 'Google sign-in failed.');
                  } finally {
                    setLoading(false);
                  }
                }}
                disabled={loading}
                variant="google"
                size="lg"
                icon={<Image source={require('../../assets/google-logo.svg')} style={{ width: 20, height: 20 }} contentFit="contain" />}
              />
            </View>

            {/* Footer */}
            <View className="flex-row justify-center mt-8">
              <Text className="text-muted-foreground">Don't have an account? </Text>
              <Link href="/(auth)/sign-up" asChild>
                <Pressable>
                  <Text className="text-primary font-semibold">Sign up</Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}
