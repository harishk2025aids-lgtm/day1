import Home from "./pages/Home.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import { ChatProvider } from "./context/ChatContext.jsx";

export default function App() {
  const { user, isInitializing } = useAuth();

  if (isInitializing) {
    return <main className="auth-page"><p className="auth-copy">Checking your account...</p></main>;
  }
  if (!user) return <AuthPage />;

  return (
    <ChatProvider key={user.id} user={user}>
      <Home user={user} />
    </ChatProvider>
  );
}

