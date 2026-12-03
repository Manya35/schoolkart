import { useEffect, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Shell } from "./components/Shell";
import { useStore } from "./store/store";
import { useToast } from "./components/ui";
import { Splash, Onboarding, Login, Register, Verify, RoleSelect, SchoolSelect, ClassSelect } from "./screens/Auth";
import Home from "./screens/Home";
import SearchScreen from "./screens/Search";
import { Learn, NoteDetail, Library, Reader } from "./screens/Learn";
import { Buy, ProductDetail } from "./screens/Buy";
import { Cart, Checkout, OrderSuccess } from "./screens/Cart";
import { Orders, OrderDetail } from "./screens/Orders";
import Wishlist from "./screens/Wishlist";
import { Sell, UploadNotes } from "./screens/Sell";
import SellerDashboard from "./screens/Seller";
import { Schools, SchoolDetail } from "./screens/Schools";
import { Profile, Notifications, Support } from "./screens/Account";
import { AdminOverview, AdminApprovals, AdminUsers, AdminOrders, AdminMore } from "./screens/admin/Admin";

function RequireAuth({ children, role }: { children: ReactNode; role?: "admin" | "seller" }) {
  const { user, can } = useStore();
  const toast = useToast();
  const loc = useLocation();
  const denied = !user || (role === "admin" && !can("admin")) || (role === "seller" && !can("sell"));
  useEffect(() => {
    if (!user) toast("Sign in to continue", "info");
    else if (denied) toast(role === "admin" ? "Admin access only" : "Your account can't sell yet", "bad");
  }, [denied]); // eslint-disable-line
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  if (denied) return <Navigate to={user.role === "admin" ? "/admin" : "/home"} replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify" element={<Verify />} />
        <Route path="/role" element={<RoleSelect />} />
        <Route path="/select-school" element={<SchoolSelect />} />
        <Route path="/select-class" element={<ClassSelect />} />

        <Route path="/home" element={<Home />} />
        <Route path="/search" element={<SearchScreen />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/learn/:id" element={<NoteDetail />} />
        <Route path="/library" element={<RequireAuth><Library /></RequireAuth>} />
        <Route path="/library/:id" element={<RequireAuth><Reader /></RequireAuth>} />
        <Route path="/buy" element={<Buy />} />
        <Route path="/buy/:id" element={<ProductDetail />} />
        <Route path="/schools" element={<Schools />} />
        <Route path="/schools/:id" element={<SchoolDetail />} />

        <Route path="/cart" element={<RequireAuth><Cart /></RequireAuth>} />
        <Route path="/checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
        <Route path="/order-success/:id" element={<RequireAuth><OrderSuccess /></RequireAuth>} />
        <Route path="/orders" element={<RequireAuth><Orders /></RequireAuth>} />
        <Route path="/orders/:id" element={<RequireAuth><OrderDetail /></RequireAuth>} />
        <Route path="/wishlist" element={<RequireAuth><Wishlist /></RequireAuth>} />
        <Route path="/sell" element={<RequireAuth role="seller"><Sell /></RequireAuth>} />
        <Route path="/sell/notes" element={<RequireAuth role="seller"><UploadNotes /></RequireAuth>} />
        <Route path="/seller" element={<RequireAuth role="seller"><SellerDashboard /></RequireAuth>} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/notifications" element={<RequireAuth><Notifications /></RequireAuth>} />
        <Route path="/support" element={<RequireAuth><Support /></RequireAuth>} />

        <Route path="/admin" element={<RequireAuth role="admin"><AdminOverview /></RequireAuth>} />
        <Route path="/admin/approvals" element={<RequireAuth role="admin"><AdminApprovals /></RequireAuth>} />
        <Route path="/admin/users" element={<RequireAuth role="admin"><AdminUsers /></RequireAuth>} />
        <Route path="/admin/orders" element={<RequireAuth role="admin"><AdminOrders /></RequireAuth>} />
        <Route path="/admin/more" element={<RequireAuth role="admin"><AdminMore /></RequireAuth>} />

        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </Shell>
  );
}
