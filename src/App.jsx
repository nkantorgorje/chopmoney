
import { useState } from 'react'
import Login from './auth/Login'
import Signup from './auth/Signup'
import './App.css'

function App() {
  const [showSignup, setShowSignup] = useState(false)

  return (
    <main>
      {showSignup ? (
        <Signup onSwitchToLogin={() => setShowSignup(false)} />
      ) : (
        <Login onSwitchToSignup={() => setShowSignup(true)} />
      )}
    </main>
  )
}

export default App
