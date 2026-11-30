
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { PrivacyProvider } from "../../contexts/PrivacyProvider";
import { ThemeProvider } from "../../contexts/ThemeProvider";

import "./AppLayout.css";

function AppLayout() {
    return (
        <ThemeProvider>
            <PrivacyProvider>
                <div className="app-layout">
                    <Sidebar />

                    <div className="app-main">
                        <Header />

                        <main className="app-content">
                            <Outlet />
                        </main>
                    </div>
                </div>
            </PrivacyProvider>
        </ThemeProvider>
    );
}

export default AppLayout;
