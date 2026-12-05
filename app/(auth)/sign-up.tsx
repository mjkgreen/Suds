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

export default function SignUpScreen() {
  const { signUpWithEmail, signInWithApple, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [legalAgeConfirmed, setLegalAgeConfirmed] = useState(false);
  const [tosConfirmed, setTosConfirmed] = useState(false);

  async function handleSignUp() {
    setError(null);
    if (!email.trim() || !username.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (username.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (!/^[a-z0-9_]+$/.test(username.toLowerCase())) {
      setError('Username can only contain letters, numbers, and underscores.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (!legalAgeConfirmed) {
      setError('You must confirm that you are of legal drinking age.');
      return;
    }
    if (!tosConfirmed) {
      setError('You must accept the Terms of Service and Privacy Policy.');
      return;
    }
    setLoading(true);
    try {
      await signUpWithEmail(
        email.trim().toLowerCase(),
        password,
        username.toLowerCase().trim(),
      );
      setSuccess(true);
    } catch (err: any) {
      setError(err.message ?? 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  async function handleAppleSignUp() {
    setError(null);
    setLoading(true);
    try {
      await signInWithApple();
    } catch (err: any) {
      if (err.code !== 'ERR_REQUEST_CANCELED') {
        setError(err.message ?? 'Apple sign-up failed.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Head>
        <title>Sign Up | Suds</title>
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
            <View className="items-center mb-10">
              <Image
                source={require('../../assets/Suds.png')}
                style={{ width: 180, height: 80 }}
                contentFit="contain"
              />
              <Text className="text-muted-foreground text-sm mt-2">Track your drinks. Follow friends.</Text>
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
                <Text className="text-foreground font-medium mb-1.5 text-sm">Username</Text>
                <TextInput
                  className="bg-card border border-border rounded-xl px-4 py-3 text-base text-foreground"
                  placeholder="craft_beer_fan"
                  placeholderTextColor="#9ca3af"
                  value={username}
                  onChangeText={(t) => setUsername(t.toLowerCase())}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <Text className="text-muted-foreground text-xs mt-1">
                  Letters, numbers, underscores only
                </Text>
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
                  autoComplete="new-password"
                />
                <Text className="text-muted-foreground text-xs mt-1">Minimum 8 characters</Text>
              </View>

              {/* Legal age confirmation */}
              <Pressable
                onPress={() => setLegalAgeConfirmed(v => !v)}
                className="flex-row items-start gap-3 py-1"
              >
                <View className={`w-5 h-5 rounded border-2 mt-0.5 items-center justify-center flex-shrink-0 ${legalAgeConfirmed ? 'bg-amber-500 border-amber-500' : 'border-border bg-card'}`}>
                  {legalAgeConfirmed && <Ionicons name="checkmark" size={13} color="#fff" />}
                </View>
                <Text className="text-muted-foreground text-sm flex-1">
                  I confirm that I am of legal drinking age in my jurisdiction
                </Text>
              </Pressable>

              {/* TOS + Privacy Policy */}
              <Pressable
                onPress={() => setTosConfirmed(v => !v)}
                className="flex-row items-start gap-3 py-1"
              >
                <View className={`w-5 h-5 rounded border-2 mt-0.5 items-center justify-center flex-shrink-0 ${tosConfirmed ? 'bg-amber-500 border-amber-500' : 'border-border bg-card'}`}>
                  {tosConfirmed && <Ionicons name="checkmark" size={13} color="#fff" />}
                </View>
                <Text className="text-muted-foreground text-sm flex-1">
                  {'I have read and agree to the '}
                  <Link href="/terms" asChild>
                    <Text className="text-primary font-semibold">Terms of Service</Text>
                  </Link>
                  {' and '}
                  <Link href="/privacy" asChild>
                    <Text className="text-primary font-semibold">Privacy Policy</Text>
                  </Link>
                </Text>
              </Pressable>

              {error && (
                <View className="bg-destructive/10 border border-destructive/20 rounded-xl px-4 py-3">
                  <Text className="text-destructive text-sm">{error}</Text>
                </View>
              )}

              {success && (
                <View className="bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3">
                  <Text className="text-green-700 dark:text-green-400 text-sm font-medium">Check your email!</Text>
                  <Text className="text-green-600 dark:text-green-400 text-sm mt-0.5">
                    We sent you a confirmation link. Tap it to activate your account.
                  </Text>
                </View>
              )}

              <Button
                label="Create Account"
                onPress={handleSignUp}
                loading={loading}
                disabled={success}
                size="lg"
                className="mt-2"
              />

              <View className="flex-row items-center justify-center mt-2 mb-2">
                <View className="flex-1 h-[1px] bg-border" />
                <Text className="text-muted-foreground px-4 font-medium text-sm">Or</Text>
                <View className="flex-1 h-[1px] bg-border" />
              </View>

              {Platform.OS === 'ios' && !success && (
                <AppleAuthentication.AppleAuthenticationButton
                  buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_UP}
                  buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                  cornerRadius={12}
                  style={{ width: '100%', height: 56, marginBottom: 12 }}
                  onPress={handleAppleSignUp}
                />
              )}

              {Platform.OS === 'web' && !success && (
                <Button
                  label="Sign up with Apple"
                  onPress={handleAppleSignUp}
                  disabled={loading}
                  variant="apple"
                  size="lg"
                  icon={<Ionicons name="logo-apple" size={20} color="#fff" />}
                />
              )}

              {!success && (
                <Button
                  label="Sign up with Google"
                  onPress={async () => {
                    setLoading(true);
                    try {
                      await signInWithGoogle();
                    } catch (err: any) {
                      setError(err.message ?? 'Google sign-up failed.');
                    } finally {
                      setLoading(false);
                    }
                  }}
                  disabled={loading}
                  variant="google"
                  size="lg"
                  icon={<Image source={require('../../assets/google-logo.svg')} style={{ width: 20, height: 20 }} contentFit="contain" />}
                />
              )}
            </View>

            {/* Footer */}
            <View className="flex-row justify-center mt-8">
              <Text className="text-muted-foreground">Already have an account? </Text>
              <Link href="/(auth)/sign-in" asChild>
                <Pressable>
                  <Text className="text-primary font-semibold">Sign in</Text>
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
