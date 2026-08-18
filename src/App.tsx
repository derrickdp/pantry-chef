import { Routes, Route } from "react-router-dom";
import SiteLayout from "./components/SiteLayout";
import LandingPage from "./pages/LandingPage";
import RecipesPage from "./pages/RecipesPage";
import SavedRecipesPage from "./pages/SavedRecipesPage";

export default function App() {
  return (
    <SiteLayout>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/recipes" element={<RecipesPage />} />
        <Route path="/saved" element={<SavedRecipesPage />} />
      </Routes>
    </SiteLayout>
  );
}
