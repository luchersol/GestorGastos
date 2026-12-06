
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { PrivacyProvider } from "../../contexts/PrivacyProvider";
import { StatisticsPreferencesProvider } from "../../contexts/StatisticsPreferencesProvider";
import { ThemeProvider } from "../../contexts/ThemeProvider";

import "./AppLayout.css";

function AppLayout() {
    return (
        <ThemeProvider>
            <PrivacyProvider>
                <StatisticsPreferencesProvider>
                    <div className="app-layout">
                        <Sidebar />

                        <div className="app-main">
                            <Header />

                            <main className="app-content">
                                <Outlet />
                            </main>
                        </div>
                    </div>
                </StatisticsPreferencesProvider>
            </PrivacyProvider>
        </ThemeProvider>
    );
}

export default AppLayout;
