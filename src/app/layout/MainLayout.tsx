import { Outlet } from "react-router-dom";
import { MainTopBar } from "./MainTopBar.tsx";

export function MainLayout() {
  return (
    <>
      <MainTopBar />
      <main style={{padding:"16px"}}>
        <Outlet />
      </main>
    </>
  );
}
