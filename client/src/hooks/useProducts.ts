import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import {
  setLoading,
  setError,
  addProduct,
  updateProduct,
  deleteProduct,
  setFilters,
  setSortBy,
  setPagination,
} from '@/store/slices/inventorySlice';
import { Product, ProductFilters } from '@/types';
import { simulateApiDelay } from '@/lib/dummyData';

export const useProducts = () => {
  const dispatch = useDispatch<AppDispatch>();
  const inventory = useSelector((state: RootState) => state.inventory);

  const createProduct = async (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      await simulateApiDelay(800);

      const newProduct: Product = {
        ...productData,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      dispatch(addProduct(newProduct));
      return { success: true, product: newProduct };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create product';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    } finally {
      dispatch(setLoading(false));
    }
  };

  const editProduct = async (productId: string, productData: Partial<Product>) => {
    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      await simulateApiDelay(800);

      const existingProduct = inventory.products.find(p => p.id === productId);
      if (!existingProduct) {
        throw new Error('Product not found');
      }

      const updatedProduct: Product = {
        ...existingProduct,
        ...productData,
        updatedAt: new Date(),
      };

      dispatch(updateProduct(updatedProduct));
      return { success: true, product: updatedProduct };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update product';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    } finally {
      dispatch(setLoading(false));
    }
  };

  const removeProduct = async (productId: string) => {
    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      await simulateApiDelay(600);

      dispatch(deleteProduct(productId));
      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete product';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    } finally {
      dispatch(setLoading(false));
    }
  };

  const applyFilters = (filters: ProductFilters) => {
    dispatch(setFilters(filters));
  };

  const applySorting = (sortBy: 'name' | 'price' | 'stock' | 'createdAt', sortOrder: 'asc' | 'desc') => {
    dispatch(setSortBy({ sortBy, sortOrder }));
  };

  const changePage = (page: number, pageSize: number) => {
    dispatch(setPagination({ currentPage: page, pageSize }));
  };

  const getFilteredAndSortedProducts = () => {
    let filtered = [...inventory.products];

    // Apply filters
    if (inventory.filters.searchTerm) {
      const term = inventory.filters.searchTerm.toLowerCase();
      filtered = filtered.filter(
        p =>
          p.name.toLowerCase().includes(term) ||
          p.sku.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term)
      );
    }

    if (inventory.filters.category) {
      filtered = filtered.filter(p => p.category === inventory.filters.category);
    }

    if (inventory.filters.priceRange) {
      const [min, max] = inventory.filters.priceRange;
      filtered = filtered.filter(p => p.price >= min && p.price <= max);
    }

    if (inventory.filters.stockStatus === 'low') {
      filtered = filtered.filter(p => p.stock > 0 && p.stock <= p.lowStockThreshold);
    } else if (inventory.filters.stockStatus === 'out') {
      filtered = filtered.filter(p => p.stock === 0);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: string | number = 0;
      let bValue: string | number = 0;

      switch (inventory.sortBy) {
        case 'name':
          aValue = a.name;
          bValue = b.name;
          break;
        case 'price':
          aValue = a.price;
          bValue = b.price;
          break;
        case 'stock':
          aValue = a.stock;
          bValue = b.stock;
          break;
        case 'createdAt':
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
          break;
      }

      if (inventory.sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  };

  const getPaginatedProducts = () => {
    const filtered = getFilteredAndSortedProducts();
    const start = (inventory.pagination.currentPage - 1) * inventory.pagination.pageSize;
    const end = start + inventory.pagination.pageSize;
    return filtered.slice(start, end);
  };

  return {
    products: inventory.products,
    filteredProducts: getFilteredAndSortedProducts(),
    paginatedProducts: getPaginatedProducts(),
    loading: inventory.loading,
    error: inventory.error,
    pagination: inventory.pagination,
    filters: inventory.filters,
    sortBy: inventory.sortBy,
    sortOrder: inventory.sortOrder,
    createProduct,
    editProduct,
    removeProduct,
    applyFilters,
    applySorting,
    changePage,
  };
};
