import { Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import {
  OnboardingOnly,
  PublicOnly,
  RequireAdmin,
  RequireAuth,
  RequireOnboarded,
  RequireStudent,
} from './components/RouteGuards'
import Admin from './pages/Admin'
import Groups from './pages/Groups'
import Home from './pages/Home'
import Login from './pages/Login'
import More from './pages/More'
import MomoFees from './pages/MomoFees'
import NotFound from './pages/NotFound'
import Onboarding from './pages/Onboarding'
import Save from './pages/Save'
import Signup from './pages/Signup'
import Spend from './pages/Spend'
import Trends from './pages/Trends'
import './pages/pages.css'

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicOnly>
            <Login />
          </PublicOnly>
        }
      />
      <Route
        path="/signup"
        element={
          <PublicOnly>
            <Signup />
          </PublicOnly>
        }
      />

      <Route element={<RequireAuth />}>
        <Route
          path="/onboarding"
          element={
            <OnboardingOnly>
              <Onboarding />
            </OnboardingOnly>
          }
        />

        <Route element={<AppShell />}>
          <Route element={<RequireStudent />}>
            <Route element={<RequireOnboarded />}>
              <Route path="/" element={<Home />} />
              <Route path="/spend" element={<Spend />} />
              <Route path="/spend/trends" element={<Trends />} />
              <Route path="/momo-fees" element={<MomoFees />} />
              <Route path="/save" element={<Save />} />
              <Route path="/groups" element={<Groups />} />
            </Route>
          </Route>

          <Route path="/more" element={<More />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <Admin />
              </RequireAdmin>
            }
          />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
