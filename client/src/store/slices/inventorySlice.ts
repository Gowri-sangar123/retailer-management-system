import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { InventoryState, Product, ProductFilters } from '@/types';
import { dummyProducts } from '@/lib/dummyData';

const initialState: InventoryState = {
  products: dummyProducts,
  loading: false,
  error: null,
  pagination: {
    currentPage: 1,
    pageSize: 10,
    total: dummyProducts.length,
  },
  filters: {},
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.products = action.payload;
      state.pagination.total = action.payload.length;
    },
    addProduct: (state, action: PayloadAction<Product>) => {
      state.products.unshift(action.payload);
      state.pagination.total += 1;
    },
    updateProduct: (state, action: PayloadAction<Product>) => {
      const index = state.products.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.products[index] = action.payload;
      }
    },
    deleteProduct: (state, action: PayloadAction<string>) => {
      state.products = state.products.filter(p => p.id !== action.payload);
      state.pagination.total -= 1;
    },
    setFilters: (state, action: PayloadAction<ProductFilters>) => {
      state.filters = action.payload;
      state.pagination.currentPage = 1;
    },
    setSortBy: (state, action: PayloadAction<{ sortBy: 'name' | 'price' | 'stock' | 'createdAt'; sortOrder: 'asc' | 'desc' }>) => {
      state.sortBy = action.payload.sortBy;
      state.sortOrder = action.payload.sortOrder;
    },
    setPagination: (state, action: PayloadAction<{ currentPage: number; pageSize: number }>) => {
      state.pagination.currentPage = action.payload.currentPage;
      state.pagination.pageSize = action.payload.pageSize;
    },
  },
});

export const {
  setLoading,
  setError,
  setProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  setFilters,
  setSortBy,
  setPagination,
} = inventorySlice.actions;

export default inventorySlice.reducer;
