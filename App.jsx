
// import React, { useState } from 'react';
// import { SafeAreaProvider } from 'react-native-safe-area-context';

// import LoginScreen from './src/screens/auth/LoginScreen';
// import RegisterScreen from './src/screens/auth/RegisterScreen';
// import DashboardScreen from './src/screens/dashboard/DashboardScreen';
// import AddPropertyScreen from './src/screens/owner/AddPropertyScreen';
// import { clearTokens } from './src/storage/tokenStorage';

// export default function App() {
//   const [screen, setScreen] = useState('login');
//   const [user, setUser] = useState(null);

//   const handleLoginSuccess = data => {
//     setUser(data);
//     setScreen('dashboard');
//   };

//   const handleLogout = async () => {
//     await clearTokens();
//     setUser(null);
//     setScreen('login');
//   };

//   return (
//     <SafeAreaProvider>
//       {screen === 'login' && (
//         <LoginScreen
//           onLoginSuccess={handleLoginSuccess}
//           onRegisterPress={() => setScreen('register')}
//         />
//       )}

//       {screen === 'register' && (
//         <RegisterScreen
//           onRegisterSuccess={() => setScreen('login')}
//           onLoginPress={() => setScreen('login')}
//         />
//       )}

//       {screen === 'dashboard' && (
//         <DashboardScreen
//           user={user}
//           onLogout={handleLogout}
//         />
//       )}
//     </SafeAreaProvider>
//   );
// }



import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <RootNavigator />
    </SafeAreaProvider>
  );
}
