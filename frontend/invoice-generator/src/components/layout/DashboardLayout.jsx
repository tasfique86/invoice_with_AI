import { useState, useEffect } from "react";
import { Briefcase, LogOut, Menu, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ProfileDropdown from "./ProfileDropdown";
import { NAVIGATION_MENU } from "../../utils/data";
import {
  DRAFTS_UPDATED_EVENT,
  getDraftStorageKey,
  getDrafts,
} from "../../utils/invoiceDrafts";

const NavigationItems = ({ item, isActive, isCollapse, onClick, badgeCount }) => {
  const Icon = item.icon;

  return (
    <button
      onClick={() => onClick(item.id)}
      className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 group ${
        isActive
          ? "bg-blue-50 text-blue-900 shadow-sm shadow-blue-50"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      } `}
    >
      <Icon
        className={`h-5 w-5 shrink-0 ${
          isActive ? "text-blue-900" : "text-gray-500"
        }`}
      />
      {!isCollapse && (
        <>
          <span className="ml-3 truncate flex-1 text-left">{item.name}</span>
          {badgeCount > 0 && (
            <span className="ml-2 inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
              {badgeCount}
            </span>
          )}
        </>
      )}
    </button>
  );
};

const DashboardLayout = ({ children, activeMenu }) => {
  const { user, logout } = useAuth();

  console.log("User ", user);
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [draftCount, setDraftCount] = useState(() => getDrafts(user).length);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const currentPath = location.pathname.replace(/^\//, "");
  const matchedNav = NAVIGATION_MENU.find((item) => item.id === currentPath);
  const activeNavItem =
    matchedNav?.id ||
    (currentPath.startsWith("invoices/")
      ? "invoices"
      : activeMenu || "dashboard");

  useEffect(() => {
    const updateDraftCount = () => {
      setDraftCount(getDrafts(user).length);
    };

    const handleStorage = (event) => {
      if (!event.key || event.key === getDraftStorageKey(user)) {
        updateDraftCount();
      }
    };

    window.addEventListener(DRAFTS_UPDATED_EVENT, updateDraftCount);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(DRAFTS_UPDATED_EVENT, updateDraftCount);
      window.removeEventListener("storage", handleStorage);
    };
  }, [user]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  //Close dropdown when clicked outside
  useEffect(() => {
    const handleClickOutside = () => {
      if (profileDropdownOpen) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [profileDropdownOpen]);

  const handleNavigation = (itemId) => {
    navigate(`/${itemId}`);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const sidebarCollapsed = !isMobile && false;

  //
  return (
    <div className="flex h-screen bg-gray-50">
      {/** Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 transition-transform duration-300 z-50 
        ${
          isMobile
            ? sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full"
            : "translate-x-0"
        }
        ${sidebarCollapsed ? "w-16" : "w-64"} bg-white border-r border-gray-200`}
      >
        {/*company logo*/}
        <div className="flex items-center h-16 border-gray-200 px-6 ">
          <Link className="flex items-center space-x-3" to="/dashboard">
            <div className="h-8 w-8 bg-linear-to-br from-blue-900 to-blue-700 rounded-lg flex items-center justify-center">
              <Briefcase className="h-5 w-5 text-white" />
            </div>
            {!sidebarCollapsed && (
              <span className="text-gray-900 font-bold text-xl">
                AI Invoice App
              </span>
            )}
          </Link>
        </div>

        {/**Navigation */}
        <nav className="p-4 space-y-2">
          {NAVIGATION_MENU.map((item) => (
            <NavigationItems
              key={item.id}
              item={item}
              isActive={activeNavItem === item.id}
              onClick={handleNavigation}
              isCollapse={sidebarCollapsed}
              badgeCount={item.id === "drafts" ? draftCount : 0}
            />
          ))}
        </nav>

        <div className="absolute bottom-4 left-4 right-4 ">
          <button
            className="w-full flex items-center px-3  py-2.5 text-sm font-medium rounded-lg text-gray-50 hover:text-gray-900 transition-all duration-200"
            onClick={logout}
          >
            <LogOut className="h-5 w-5 shrink-0 text-gray-500 " />
            {!sidebarCollapsed && <span className="">Logout</span>}
          </button>
        </div>
      </div>

      {/* Mobile overlay */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/10 z-40 bg-opacity-25 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      {/* Main content */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 
        ${isMobile ? "ml-0" : sidebarCollapsed ? "ml-16" : "ml-64"}
        `}
      >
        {/*Header*/}
        <header className="bg-white/80 backdrop-blur-sm border-gray-200 h-16 flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center space-x-4">
            {isMobile && (
              <button
                onClick={toggleSidebar}
                className="p-2 rounded-xl hover:bg-gray-100 transition-all duration-200"
              >
                {sidebarOpen ? (
                  <X className="h-5 w-5 text-gray-600" />
                ) : (
                  <Menu className="h-5 w-5 text-gray-600" />
                )}
              </button>
            )}
            <div>
              <h1 className="text-base font-semibold text-gray-900">
                Welcome beck , {user?.fullName || "User"}
              </h1>
              <p className="text-sm hidden sm:block text-gray-500">
                Here's your invoices overview.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/*profile dropdown */}
            <ProfileDropdown
              isOpen={profileDropdownOpen}
              onToggle={(e) => {
                e.stopPropagation();
                setProfileDropdownOpen(!profileDropdownOpen);
              }}
              avatar={user?.avatar || ""}
              companyName={user?.name || ""}
              email={user?.email}
              onLogout={logout}
            />
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
