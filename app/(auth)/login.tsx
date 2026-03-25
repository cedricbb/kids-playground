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
import { login, loginMagicLink } from '../../services/auth.service';
import { loginSchema, magicLinkSchema } from '../../lib/validators/auth.validators';
import { ZodError } from 'zod';

function getAuthErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    if (msg.includes('invalid_credentials') || msg.includes('invalid login credentials')) {
      return 'Email ou mot de passe incorrect.';
    }
    if (msg.includes('email_not_confirmed') || msg.includes('email not confirmed')) {
      return 'Vérifiez votre email avant de vous connecter.';
    }
    if (msg.includes('network') || msg.includes('fetch')) {
      return 'Impossible de joindre le serveur. Vérifiez votre connexion.';
    }
    if (msg.includes('no account') || msg.includes('user not found')) {
      return 'Aucun compte trouvé pour cet email.';
    }
  }
  return 'Une erreur est survenue. Veuillez réessayer.';
}

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailErrors, setEmailErrors] = useState<string[]>([]);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [magicMode, setMagicMode] = useState(false);
  const [magicEmail, setMagicEmail] = useState('');
  const [magicEmailErrors, setMagicEmailErrors] = useState<string[]>([]);
  const [magicLoading, setMagicLoading] = useState(false);
  const [magicServerError, setMagicServerError] = useState<string | null>(null);

  async function handleLogin() {
    setEmailErrors([]);
    setPasswordErrors([]);
    setServerError(null);

    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const fieldErrors = (result.error as ZodError).flatten().fieldErrors as Record<string, string[] | undefined>;
      setEmailErrors(fieldErrors['email'] ?? []);
      setPasswordErrors(fieldErrors['password'] ?? []);
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setServerError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleMagicLink() {
    setMagicEmailErrors([]);
    setMagicServerError(null);

    const result = magicLinkSchema.safeParse({ email: magicEmail });
    if (!result.success) {
      const fieldErrors = (result.error as ZodError).flatten().fieldErrors as Record<string, string[] | undefined>;
      setMagicEmailErrors(fieldErrors['email'] ?? []);
      return;
    }

    setMagicLoading(true);
    try {
      await loginMagicLink(magicEmail);
      router.push({ pathname: '/(auth)/check-email', params: { mode: 'magic-link', email: magicEmail } });
    } catch (err) {
      setMagicServerError(getAuthErrorMessage(err));
    } finally {
      setMagicLoading(false);
    }
  }

  if (magicMode) {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView behavior="padding" style={styles.inner}>
          <ScrollView contentContainerStyle={styles.scroll}>
            <Text style={styles.title}>Connexion sans mot de passe</Text>

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={magicEmail}
              onChangeText={setMagicEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              placeholder="votre@email.com"
            />
            {magicEmailErrors.map((e) => (
              <Text key={e} style={styles.fieldError}>{e}</Text>
            ))}

            {magicServerError ? <Text style={styles.serverError}>{magicServerError}</Text> : null}

            <TouchableOpacity
              style={[styles.button, magicLoading && styles.buttonDisabled]}
              onPress={handleMagicLink}
              disabled={magicLoading}
            >
              {magicLoading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.buttonText}>Envoyer le lien</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setMagicMode(false)}>
              <Text style={styles.link}>Retour à la connexion</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior="padding" style={styles.inner}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.title}>Connexion</Text>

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
            placeholder="••••••••"
          />
          {passwordErrors.map((e) => (
            <Text key={e} style={styles.fieldError}>{e}</Text>
          ))}

          {serverError ? <Text style={styles.serverError}>{serverError}</Text> : null}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.buttonText}>Se connecter</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setMagicMode(true)}>
            <Text style={styles.link}>Connexion sans mot de passe</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.link}>Créer un compte</Text>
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
