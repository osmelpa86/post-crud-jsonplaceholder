import { Menubar } from "primereact/menubar";
import type { MenuItem } from "primereact/menuitem/menuitem";
import { useNavigate } from "react-router-dom";

export const MainTopBar = () => {
  const navigate = useNavigate();
  const items: MenuItem[] = [
    {
      label: "Home",
      icon: "pi pi-home",
      command: () => navigate("/"),
    },
    {
      label: "Post",
      icon: "pi pi-file",
      command: () => navigate("/posts"),
    },
  ];
  return <Menubar model={items} />;
};
