import { Switch, Route } from "wouter";
import { ThemeProvider } from "next-themes";
import AppLayout from "@/components/layout/AppLayout";
import Home from "@/pages/home";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Temples from "@/pages/temples";
import TempleDetail from "@/pages/temples/detail";
import PilgrimagePlanner from "@/pages/pilgrimage";
import Mantras from "@/pages/mantras";
import AiAssistant from "@/pages/ai-assistant";
import Stories from "@/pages/stories";
import DivineArt from "@/pages/art";
import Profile from "@/pages/profile";
import AdminDashboard from "@/pages/admin";
import NotFound from "@/pages/not-found";

export default function AppRouter() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <AppLayout>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/temples" component={Temples} />
          <Route path="/temples/:id" component={TempleDetail} />
          <Route path="/pilgrimage" component={PilgrimagePlanner} />
          <Route path="/mantras" component={Mantras} />
          <Route path="/ai-assistant" component={AiAssistant} />
          <Route path="/stories" component={Stories} />
          <Route path="/art" component={DivineArt} />
          <Route path="/profile" component={Profile} />
          <Route path="/admin" component={AdminDashboard} />
          <Route component={NotFound} />
        </Switch>
      </AppLayout>
    </ThemeProvider>
  );
}