import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { DashboardState } from '@/types';
import { dummyRevenueData, dummyOrderStatus, dummyTopProducts, dummyActivityLogs, dummyProducts } from '@/lib/dummyData';

const calculateMetrics = () => {
  const totalOrders = 550;
  const revenue = dummyRevenueData.reduce((sum, item) => sum + item.revenue, 0);
  const activeProducts = dummyProducts.filter(p => p.isActive).length;
  const pendingDeliveries = 24;

  return { totalOrders, revenue, activeProducts, pendingDeliveries };
};

const initialState: DashboardState = {
  metrics: calculateMetrics(),
  revenueData: dummyRevenueData,
  orderStatus: dummyOrderStatus,
  topProducts: dummyTopProducts,
  activityLogs: dummyActivityLogs,
  loading: false,
  error: null,
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setMetrics: (state, action: PayloadAction<DashboardState['metrics']>) => {
      state.metrics = action.payload;
    },
    setRevenueData: (state, action: PayloadAction<DashboardState['revenueData']>) => {
      state.revenueData = action.payload;
    },
    setOrderStatus: (state, action: PayloadAction<DashboardState['orderStatus']>) => {
      state.orderStatus = action.payload;
    },
    setTopProducts: (state, action: PayloadAction<DashboardState['topProducts']>) => {
      state.topProducts = action.payload;
    },
    setActivityLogs: (state, action: PayloadAction<DashboardState['activityLogs']>) => {
      state.activityLogs = action.payload;
    },
  },
});

export const {
  setLoading,
  setError,
  setMetrics,
  setRevenueData,
  setOrderStatus,
  setTopProducts,
  setActivityLogs,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;
