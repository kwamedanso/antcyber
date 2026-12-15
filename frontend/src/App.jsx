import { lazy, Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { createBrowserRouter, RouterProvider, ScrollRestoration, Outlet, useLocation } from "react-router-dom";
import ProtectedRoutes from "./utils/ProtectedRoutes";
import { AuthProvider } from "./utils/AuthProvider";
import AuthInitializer from "./utils/AuthInitializer";
import Authorize from "./utils/Authorize";
import RequirePermission from "./utils/RequirePermission";
import Loader from "./components/loader/Loader";

const Home = lazy(() => import("./pages/public/Home"));
const Login = lazy(() => import("./pages/public/Login"));
const Register = lazy(() => import("./pages/public/Register"));
const MainLayout = lazy(() => import("./components/dashboard-layout/MainLayout"));
const Dashboard = lazy(() => import("./pages/private/Dashboard"));
const Profile = lazy(() => import("./pages/private/Profile"));
const ContactMessages = lazy(() => import("./pages/private/ContactMessages"));
const OrgStructure = lazy(() => import("./pages/private/OrgStructure"));
const Users = lazy(() => import("./pages/private/Users"));
// const CreateUser = lazy(() => import("./pages/private/CreateUser"));
const Settings = lazy(() => import("./pages/private/Settings"));
const NotFound = lazy(() => import("./pages/public/NotFound"));
const About = lazy(() => import("./pages/public/About"));
const Services = lazy(() => import("./pages/public/Services"));
const Contact = lazy(() => import("./pages/public/Contact"));
const PublicProjects = lazy(() => import("./pages/public/Projects"));
const ProjectDetails = lazy(() => import("./pages/public/ProjectDetails"));
const Terms = lazy(() => import("./pages/public/Terms"));
const ERPInfrastructure = lazy(() => import("./pages/public/ERPInfrastructure"));
const AIOrchestration = lazy(() => import("./pages/public/AIOrchestration"));
const AgriTech = lazy(() => import("./pages/public/AgriTech"));
const HealthEdTech = lazy(() => import("./pages/public/HealthEdTech"));
const TechStrategy = lazy(() => import("./pages/public/TechStrategy"));
const WebEngineering = lazy(() => import("./pages/public/WebEngineering"));
const CloudCybersecurity = lazy(() => import("./pages/public/CloudCybersecurity"));
const SetPassword = lazy(() => import("./pages/public/SetPassword"));
const ForgotPassword = lazy(() => import("./pages/public/ForgotPassword"));
const CreateTask = lazy(() => import("./pages/private/CreateTask"));
const EditTask = lazy(() => import("./pages/private/EditTask"));
const CreateProject = lazy(() => import("./pages/private/CreateProject"));
const EditProject = lazy(() => import("./pages/private/EditProject"));
const Tasks = lazy(() => import("./pages/private/Tasks"));
const ViewTask = lazy(() => import("./pages/private/ViewTask"));
const Projects = lazy(() => import("./pages/private/Projects"));
const ViewProject = lazy(() => import("./pages/private/ViewProject"));
const CreateReport = lazy(() => import("./pages/private/CreateReport"));
const Reports = lazy(() => import("./pages/private/Reports"));
const EditReport = lazy(() => import("./pages/private/EditReport"));
const ViewReport = lazy(() => import("./pages/private/ViewReport"));

const CreateRole = lazy(() => import("./pages/private/CreateRole"));
const EditRole = lazy(() => import("./pages/private/EditRole"));
const Roles = lazy(() => import("./pages/private/Roles"));

const CreateStaff = lazy(() => import("./pages/private/CreateStaff"));
const EditStaff = lazy(() => import("./pages/private/EditStaff"));
const Staff = lazy(() => import("./pages/private/Staff"));
const ViewStaff = lazy(() => import("./pages/private/ViewStaff"));
const Setup = lazy(() => import("./pages/public/Setup"));
const ForcedChangePassword = lazy(() => import("./pages/public/ForcedChangePassword"));

const Attendance = lazy(() => import("./pages/private/Attendance"))
const MyAttendance = lazy(() => import("./pages/private/MyAttendance"))
const StaffAttendance = lazy(() => import("./pages/private/StaffAttendance"))
const AttendanceDetails = lazy(() => import("./pages/private/AttendanceDetails"))

const LeaveTypes = lazy(() => import("./pages/private/leave/LeaveTypes"));
const CreateLeaveType = lazy(() => import("./pages/private/leave/CreateLeaveType"));
const EditLeaveType = lazy(() => import("./pages/private/leave/EditLeaveType"));
const PublicHolidays = lazy(() => import("./pages/private/leave/PublicHolidays"));
const LeaveRequests = lazy(() => import("./pages/private/leave/LeaveRequests"));
const RequestLeave = lazy(() => import("./pages/private/leave/RequestLeave"));
const LeaveRequestDetail = lazy(() => import("./pages/private/leave/LeaveRequestDetail"));
const StaffBalances = lazy(() => import("./pages/private/leave/StaffBalances"));
const LeaveBalances = lazy(() => import("./pages/private/leave/LeaveBalances"));
const EditLeaveRequest = lazy(() => import("./pages/private/leave/EditLeaveRequest"));
const MyLeaveRequests = lazy(() => import("./pages/private/leave/MyLeaveRequests"));

// 1. Create a Root Layout to wrap the application and inject ScrollRestoration
function RootLayout() {
  const location = useLocation();
  const suspenseKey = location.pathname.startsWith("/admin")
    ? "admin"
    : location.pathname;

  return (
    <>
      <ScrollRestoration />
      <Suspense key={suspenseKey} fallback={<Loader />}>
        <Outlet />
      </Suspense>
    </>
  );
}

// 2. Wrap all existing routes inside this RootLayout
const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      // public routes
      {
        path: "*",
        element: <NotFound />,
      },
      {
        index: true, // Replaced path: "/" with index: true for the home page
        element: <Home />,
      },
      {
        path: "about",
        element: <About />,
      },
      {
        path: "services",
        element: <Services />,
      },
      {
        path: "services/web-engineering",
        element: <WebEngineering />,
      },
      {
        path: "services/cloud-cybersecurity",
        element: <CloudCybersecurity />,
      },
      {
        path: "services/erp-infrastructure",
        element: <ERPInfrastructure />,
      },
      {
         path: "services/ai",
        element: <AIOrchestration />,
      },
      {
        path: "services/agritech",
        element: <AgriTech />,
      },
      {
        path: "services/health-edtech",
        element: <HealthEdTech />,
      },
      {
        path: "services/tech-strategy",
        element: <TechStrategy />,
      },
      {
        path: "contact",
        element: <Contact />,
      },
      {
        path: "projects",
        element: <PublicProjects />,
      },
      {
        path: "projects/:id",
        element: <ProjectDetails />,
      },
      {
        path: "legal/terms",
        element: <Terms />,
      },
      {
        path: "login",
        element: <Login />,
      },
      {
        path: "setup",
        element: <Setup />,
      },
      {
        path: "main",
        element: <MainLayout />,
      },
      {
        path: "set-password",
        element: <SetPassword />,
      },
      {
        path: "reset-password",
        element: <SetPassword />,
      },
      {
        path: "forgot-password",
        element: <ForgotPassword />,
      },
      {
        path: "/change-default-password",
        element: <ForcedChangePassword />
      },

      // protected routes
      {
        element: <ProtectedRoutes />,
        path: "admin",
        children: [
          {
            element: <MainLayout />,
            children: [
              {
                path: "dashboard",
                element: <Dashboard />,
              },
              {
                path: "profile",
                element: <Profile />,
              },
              {
                path: "contact-messages",
                element: (
                  <RequirePermission any={[['contact_messages', 'view'], ['roles', 'view'], ['staff', 'view']]}>
                    <ContactMessages />
                  </RequirePermission>
                ),
              },
              {
                path: "org-structure",
                element: (
                  <RequirePermission any={[['org_units', 'view'], ['staff', 'view'], ['roles', 'view']]}>
                    <OrgStructure />
                  </RequirePermission>
                ),
              },
              {
                path: "users",
                element: <Users />,
              },
              {
                path: "settings",
                element: <Settings />,
              },
              {
                path: "tasks",
                element: (
                  <RequirePermission resource="tasks" action="view">
                    <Tasks />
                  </RequirePermission>
                ),
              },
              {
                path: "tasks/create",
                element: (
                  <RequirePermission resource="tasks" action="create">
                    <CreateTask />
                  </RequirePermission>
                ),
              },
              {
                path: "tasks/:id",
                element: (
                  <RequirePermission resource="tasks" action="view">
                    <ViewTask />
                  </RequirePermission>
                ),
              },
              {
                path: "tasks/:id/edit",
                element: (
                  <RequirePermission resource="tasks" action="update">
                    <EditTask />
                  </RequirePermission>
                ),
              },
              {
                path: "projects",
                element: (
                  <RequirePermission resource="projects" action="view">
                    <Projects />
                  </RequirePermission>
                ),
              },
              {
                path: "projects/create",
                element: (
                  <RequirePermission resource="projects" action="create">
                    <CreateProject />
                  </RequirePermission>
                ),
              },
              {
                path: "projects/:id/edit",
                element: (
                  <RequirePermission resource="projects" action="update">
                    <EditProject />
                  </RequirePermission>
                ),
              },
              {
                path: "projects/:id",
                element: (
                  <RequirePermission resource="projects" action="view">
                    <ViewProject />
                  </RequirePermission>
                ),
              },
              {
                path: "reports",
                element: (
                  <RequirePermission resource="reports" action="view">
                    <Reports />
                  </RequirePermission>
                ),
              },
              {
                path: "reports/create",
                element: (
                  <RequirePermission resource="reports" action="create">
                    <CreateReport />
                  </RequirePermission>
                ),
              },
              {
                path: "reports/:id/edit",
                element: (
                  <RequirePermission resource="reports" action="update">
                    <EditReport />
                  </RequirePermission>
                ),
              },
              {
                path: "reports/:id",
                element: (
                  <RequirePermission resource="reports" action="view">
                    <ViewReport />
                  </RequirePermission>
                ),
              },
              {
                path: "roles/create",
                element: (
                  <RequirePermission resource="roles" action="create">
                    <CreateRole />
                  </RequirePermission>
                ),
              },
              {
                path: "roles/:id/edit",
                element: (
                  <RequirePermission resource="roles" action="update">
                    <EditRole />
                  </RequirePermission>
                ),
              },
              {
                path: "roles",
                element: (
                  <RequirePermission resource="roles" action="view">
                    <Roles />
                  </RequirePermission>
                ),
              },
              {
                path: "staff/create",
                element: (
                  <RequirePermission resource="staff" action="create">
                    <CreateStaff />
                  </RequirePermission>
                ),
              },
              {
                path: "staff/:id",
                element: (
                  <RequirePermission resource="staff" action="view">
                    <ViewStaff />
                  </RequirePermission>
                ),
              },
              {
                path: "staff/:id/edit",
                element: (
                  <RequirePermission resource="staff" action="update">
                    <EditStaff />
                  </RequirePermission>
                ),
              },
              {
                path: "staff",
                element: (
                  <RequirePermission resource="staff" action="view">
                    <Staff />
                  </RequirePermission>
                ),
              },
              {
                path: "attendance",
                element: (
                  <RequirePermission resource="attendance" action="view">
                    <Attendance />
                  </RequirePermission>
                ),
              },
              {
                path: "my-attendance",
                element: (
                  <RequirePermission resource="attendance" action="view">
                    <MyAttendance />
                  </RequirePermission>
                ),
              },
              {
                path: "staff-attendance",
                element: (
                  <RequirePermission resource="attendance" action="view_all">
                    <StaffAttendance />
                  </RequirePermission>
                ),
              },
              {
                path: "attendance/:id",
                element: (
                  <RequirePermission any={[['attendance', 'view'], ['attendance', 'view_all']]}>
                    <AttendanceDetails />
                  </RequirePermission>
                ),
              },
              {
                path: 'leave/types',
                element: (
                  <RequirePermission resource="leave_type" action="view">
                    <LeaveTypes />
                  </RequirePermission>
                ),
              },
              {
                path: 'leave/types/create',
                element: (
                  <RequirePermission resource="leave_type" action="create">
                    <CreateLeaveType />
                  </RequirePermission>
                ),
              },
              {
                path: 'leave/types/:id/edit',
                element: (
                  <RequirePermission resource="leave_type" action="update">
                    <EditLeaveType />
                  </RequirePermission>
                ),
              },
              {
                path: 'public-holidays',
                element: (
                  <RequirePermission resource="leave_holiday" action="view">
                    <PublicHolidays />
                  </RequirePermission>
                ),
              },
              {
                path: 'leave/holidays',
                element: (
                  <RequirePermission resource="leave_holiday" action="view">
                    <PublicHolidays />
                  </RequirePermission>
                ),
              },
              {
                path: 'leave/requests',
                element: (
                  <RequirePermission resource="leave_request" action="view_all">
                    <LeaveRequests />
                  </RequirePermission>
                ),
              },
              {
                path: 'leave/requests/create',
                element: (
                  <RequirePermission resource="leave_request" action="create">
                    <RequestLeave />
                  </RequirePermission>
                ),
              },
              {
                path: 'leave/requests/my-leave',
                element: (
                  <RequirePermission any={[['leave_request', 'view'], ['leave_request', 'create']]}>
                    <MyLeaveRequests />
                  </RequirePermission>
                ),
              },
              {
                path: 'leave/requests/:id',
                element: (
                  <RequirePermission any={[['leave_request', 'view'], ['leave_request', 'view_all']]}>
                    <LeaveRequestDetail />
                  </RequirePermission>
                ),
              },
              {
                path: 'leave/requests/:id/edit',
                element: (
                  <RequirePermission resource="leave_request" action="update">
                    <EditLeaveRequest />
                  </RequirePermission>
                ),
              },
              {
                path: 'leave-requests/:id',
                element: (
                  <RequirePermission any={[['leave_request', 'view'], ['leave_request', 'view_all']]}>
                    <LeaveRequestDetail />
                  </RequirePermission>
                ),
              },
              {
                path: 'leave/balances',
                element: (
                  <RequirePermission resource="leave_balance" action="view_all">
                    <LeaveBalances />
                  </RequirePermission>
                ),
              },
              {
                path: 'leave/balances/staff/:staffId',
                element: (
                  <RequirePermission any={[['leave_balance', 'view'], ['leave_balance', 'view_all']]}>
                    <StaffBalances />
                  </RequirePermission>
                ),
              },
              {
                path: 'leave-requests/:id/edit',
                element: (
                  <RequirePermission resource="leave_request" action="update">
                    <EditLeaveRequest />
                  </RequirePermission>
                ),
              },
              // {
              //   element: <Authorize allowedRoles={["administrator", "super_admin"]} />,
              //   children: [
              //     {
              //       path: "users/create",
              //       element: <CreateUser />,
              //     },
              //   ],
              // },
            ],
          },
        ],
      },
    ],
  },
]);

function App() {
  return (
    <ErrorBoundary fallback={<div>Something went wrong</div>}>
      <AuthProvider>
        <AuthInitializer>
          <Suspense fallback={<Loader />}>
            <RouterProvider router={router} />
          </Suspense>
        </AuthInitializer>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
