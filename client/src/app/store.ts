import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import userFilterReducer from "../features/user/userSlice";
import ticketsReducer from "../features/tickets/ticketsSlice";
import inventoryReducer from "../features/inventory/inventorySlice";
import settingsReducer from "../features/settings/settingsSlice";
import dashboardReducer from "../features/dashboard/dashboardSlice";
import reportsReducer from "../features/Reports/reportsSlice";
import notificationReducer from "../features/notifications/notificationSlice";

import clientAssetsReducer from "../features/Clientassets/clientAssetsSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    userFilter: userFilterReducer,
    tickets: ticketsReducer,
    inventory: inventoryReducer,
    settings: settingsReducer,
    dashboard: dashboardReducer,
    reports: reportsReducer,
    notifications: notificationReducer,
    clientAssets: clientAssetsReducer,
  },
});

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
