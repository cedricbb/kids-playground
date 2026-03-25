import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { register } from '../../services/auth.service';
import { registerSchema } from '../../lib/validators/auth.validators';
import { ZodError } from 'zod';

function getRegisterErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    if (msg.includes('user already registered') || msg.includes('already been registered')) {
      return 'Un compte existe déjà avec cet email.';
    }
    if (msg.includes('weak_password') || msg.includes('password')) {
      return 'Mot de passe trop faible.';
    }
    if (msg.includes('network') || msg.includes('fetch')) {
      return 'Impossible de joindre le serveur. Vérifiez votre connexion.';
    }
  }
  return 'Une erreur est survenue. Veuillez réessayer.';
}

export default function RegisterScreen() {
  const router = useRouter();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayNameErrors, setDisplayNameErrors] = useState<string[]>([]);
  const [emailErrors, setEmailErrors] = useState<string[]>([]);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    setDisplayNameErrors([]);
    setEmailErrors([]);
    setPasswordErrors([]);
    setServerError(null);

    const result = registerSchema.safeParse({ displayName, email, password });
    if (!result.success) {
      const fieldErrors = (result.error as ZodError).flatten().fieldErrors as Record<string, string[] | undefined>;
      setDisplayNameErrors(fieldErrors['displayName'] ?? []);
      setEmailErrors(fieldErrors['email'] ?? []);
      setPasswordErrors(fieldErrors['password'] ?? []);
      return;
    }

    setLoading(true);
    try {
      await register(email, password, displayName);
      router.push({ pathname: '/(auth)/check-email', params: { mode: 'register', email } });
    } catch (err) {
      setServerError(getRegisterErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior="padding" style={styles.inner}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.title}>Créer un compte</Text>

          <Text style={styles.label}>Prénom ou pseudo</Text>
          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            autoCapitalize="words"
            placeholder="Votre prénom"
          />
          {displayNameErrors.map((e) => (
            <Text key={e} style={styles.fieldError}>{e}</Text>
          ))}

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            placeholder="votre@email.com"
          />
          {emailErrors.map((e) => (
            <Text key={e} style={styles.fieldError}>{e}</Text>
          ))}

          <Text style={styles.label}>Mot de passe</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="8 caractères minimum"
          />
          {passwordErrors.map((e) => (
            <Text key={e} style={styles.fieldError}>{e}</Text>
          ))}

          {serverError ? <Text style={styles.serverError}>{serverError}</Text> : null}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.buttonText}>Créer un compte</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.link}>J'ai déjà un compte</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  inner: {
    flex: 1,
  },
  scroll: {
    padding: 24,
    flexGrow: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 32,
    color: '#111',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#111',
  },
  fieldError: {
    color: '#d32f2f',
    fontSize: 12,
    marginTop: 4,
  },
  serverError: {
    color: '#d32f2f',
    fontSize: 14,
    marginTop: 16,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonDisabled: {
    opacity: 0.6,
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
    marginTop: 16,
  },
});
