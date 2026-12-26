// import { useState } from 'react'
// import heroImg from './assets/hero.png'
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import './App.css'

// function App() {
//   const [count, setCount] = useState(0)

//   return (
//     <>
//       <section id="center">
//         <div className="hero">
//           <img src={heroImg} className="base" width="170" height="179" alt="" />
//           <img src={reactLogo} className="framework" alt="React logo" />
//           <img src={viteLogo} className="vite" alt="Vite logo" />
//         </div>
//         <div>
//           <h1>Get started</h1>
//           <p>
//             Edit <code>src/App.tsx</code> and save to test <code>HMR</code>
//           </p>
//         </div>
//         <button
//           type="button"
//           className="counter"
//           onClick={() => setCount((count) => count + 1)}
//         >
//           Count is {count}
//         </button>
//       </section>

//       <div className="ticks"></div>

//       <section id="next-steps">
//         <div id="docs">
//           <svg className="icon" role="presentation" aria-hidden="true">
//             <use href="/icons.svg#documentation-icon"></use>
//           </svg>
//           <h2>Documentation</h2>
//           <p>Your questions, answered</p>
//           <ul>
//             <li>
//               <a href="https://vite.dev/" target="_blank">
//                 <img className="logo" src={viteLogo} alt="" />
//                 Explore Vite
//               </a>
//             </li>
//             <li>
//               <a href="https://react.dev/" target="_blank">
//                 <img className="button-icon" src={reactLogo} alt="" />
//                 Learn more
//               </a>
//             </li>
//           </ul>
//         </div>
//         <div id="social">
//           <svg className="icon" role="presentation" aria-hidden="true">
//             <use href="/icons.svg#social-icon"></use>
//           </svg>
//           <h2>Connect with us</h2>
//           <p>Join the Vite community</p>
//           <ul>
//             <li>
//               <a href="https://github.com/vitejs/vite" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#github-icon"></use>
//                 </svg>
//                 GitHub
//               </a>
//             </li>
//             <li>
//               <a href="https://chat.vite.dev/" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#discord-icon"></use>
//                 </svg>
//                 Discord
//               </a>
//             </li>
//             <li>
//               <a href="https://x.com/vite_js" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#x-icon"></use>
//                 </svg>
//                 X.com
//               </a>
//             </li>
//             <li>
//               <a href="https://bsky.app/profile/vite.dev" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#bluesky-icon"></use>
//                 </svg>
//                 Bluesky
//               </a>
//             </li>
//           </ul>
//         </div>
//       </section>

//       <div className="ticks"></div>
//       <section id="spacer"></section>
//     </>
//   )
// }

// export default App
import { useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { AuthContext, useAuth, useAuthState } from "./AuthContext";
import AuthModal from "./components/AuthModal";
import MyAppointments from "./pages/MyAppointments";
import { BrowserRouter, Routes, Route, Outlet, useNavigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import Services from "./pages/Service";
import BeautyPlan from "./pages/BeautyPlan";
import PlanReview from "./pages/PlanReview";


function AuthRoute({ mode }: { mode: "login" | "register" | "verify-email" }) {
  const [open, setOpen] = useState(true);
  return <>
    <HomePage />
    {open && <AuthModal initialMode={mode} onClose={() => setOpen(false)} />}
  </>;
}

function ProtectedRoute() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  if (loading) return <p role="status">Checking session…</p>;
  return user ? <Outlet /> : <>
    <HomePage />
    <AuthModal onClose={() => navigate("/", { replace: true })} />
  </>;
}

function App() {
  const auth = useAuthState();
  return (
    <AuthContext.Provider value={auth}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<AuthRoute mode="login" />} />
          <Route path="/register" element={<AuthRoute mode="register" />} />
          <Route path="/verify-email" element={<AuthRoute mode="verify-email" />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/my-appointments" element={<MyAppointments />} />
          </Route>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<Services />} />
          <Route path="/beauty-plan" element={<BeautyPlan />} />
          <Route path="/plan-review" element={<PlanReview />} />
        </Routes>
        <Analytics beforeSend={(event) => {
          const { origin, pathname } = new URL(event.url);
          return { ...event, url: origin + pathname };
        }} />
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

export default App;
