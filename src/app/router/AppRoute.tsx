import { createBrowserRouter } from "react-router-dom";
import { MainLayout } from "../layout/MainLayout.tsx";
import { HomePage } from "../../feature/home/HomePage.tsx";
import { userRoutes } from "../../feature/post/userRoutes.tsx";

export const AppRoute = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      userRoutes,
    ],
  },
]);
