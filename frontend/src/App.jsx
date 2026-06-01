import { Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout.jsx";

import Dashboard from "./pages/Dashboard";
import Watchlist from "./pages/Watchlist";
import Portfolio from "./pages/Portfolio";
import Analytics from "./pages/Analytics";
import News from "./pages/News";

const Layout = ({ children }) => (
  <MainLayout>{children}</MainLayout>
);

export default function App() {
  return (
    <Routes>

      <Route path="/" element={<Layout><Dashboard /></Layout>} />
      <Route path="/watchlist" element={<Layout><Watchlist /></Layout>} />
      <Route path="/portfolio" element={<Layout><Portfolio /></Layout>} />
      <Route path="/analytics" element={<Layout><Analytics /></Layout>} />
      <Route path="/news" element={<Layout><News /></Layout>} />

    </Routes>
  );
}