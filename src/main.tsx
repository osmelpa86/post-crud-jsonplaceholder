import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import "./index.css";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import "primereact/resources/primereact.css";
import "primeicons/primeicons.css";
import "primeflex/primeflex.css";
import { AppProvider } from "./app/provider/AppProvider.tsx";
import { AppRoute } from "./app/router/AppRoute.tsx";

createRoot(document.getElementById("root")!).render(
  <AppProvider>
    <RouterProvider router={AppRoute} />
  </AppProvider>,
);
