import { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { register, loginMagicLink } from '../../services/auth.service';

const DEBOUNCE_MS = 60_000;

export default function CheckEmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode: 'register' | 'magic-link'; email: string }>();
  const mode = params.mode ?? 'register';
  const email = params.email ?? '';

  const [resendDisabled, setResendDisabled] = useState(false);
  const [resendError, setResendError] = useState<string | null>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const message =
    mode === 'register'
      ? `Un email de confirmation a été envoyé à ${email}. Cliquez sur le lien pour activer votre compte.`
      : `Un lien de connexion a été envoyé à ${email}. Cliquez sur le lien dans l'email pour vous connecter.`;

  async function handleResend() {
    if (resendDisabled) return;
    setResendError(null);
    setResendDisabled(true);

    try {
      if (mode === 'register') {
        await register(email, '', '');
      } else {
        await loginMagicLink(email);
      }
    } catch {
      setResendError("Impossible d'envoyer l'email. Veuillez réessayer.");
    }

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => setResendDisabled(false), DEBOUNCE_MS);
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Vérifiez votre email</Text>
        <Text style={styles.message}>{message}</Text>
        <Text style={styles.hint}>Le lien fonctionne sur n'importe quel appareil.</Text>

        {resendError ? <Text style={styles.error}>{resendError}</Text> : null}

        <TouchableOpacity
          style={[styles.button, resendDisabled && styles.buttonDisabled]}
          onPress={handleResend}
          disabled={resendDisabled}
        >
          <Text style={styles.buttonText}>Renvoyer l'email</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
          <Text style={styles.link}>Retour à la connexion</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
    color: '#111',
  },
  message: {
    fontSize: 16,
    color: '#444',
    lineHeight: 24,
    marginBottom: 12,
  },
  hint: {
    fontSize: 13,
    color: '#888',
    marginBottom: 32,
  },
  error: {
    color: '#d32f2f',
    fontSize: 14,
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  link: {
    color: '#2563eb',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
});
