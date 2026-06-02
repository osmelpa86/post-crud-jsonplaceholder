import type { RouteObject } from "react-router-dom";
import { UserListPage } from "./pages/UserListPage.tsx";
import { UserCreatePage } from "./pages/UserCreatePage.tsx";
import { UserEditPage } from "./pages/UserEditPage.tsx";
export const userRoutes: RouteObject = {
  path: "/posts",
  children: [
    {
      index: true,
      element: <UserListPage />,
    },
    {
      path: "new",
      element: <UserCreatePage />,
    },
    {
      path: ":id/edit",
      element: <UserEditPage />,
    },
  ],
};
