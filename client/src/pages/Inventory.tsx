import { useState } from 'react';
import { useProducts } from '@/hooks/useProducts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Edit2, Trash2, Download, Search, Filter } from 'lucide-react';
import { formatCurrency, debounce, exportToCSV, getStockStatus } from '@/utils/helpers';
import { AddProductForm } from '@/features/inventory/AddProductForm';
import { EditProductForm } from '@/features/inventory/EditProductForm';
import { toast } from 'sonner';

export default function Inventory() {
  const {
    paginatedProducts,
    filteredProducts,
    loading,
    pagination,
    filters,
    applyFilters,
    applySorting,
    changePage,
    removeProduct,
  } = useProducts();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const handleSearch = (term: string) => {
    applyFilters({ ...filters, searchTerm: term });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    handleSearch(value);
  };

  const handleCategoryFilter = (category: string) => {
    setSelectedCategory(category);
    applyFilters({ ...filters, category: category || undefined });
  };

  const handleSort = (column: 'name' | 'price' | 'stock' | 'createdAt') => {
    const newOrder = column === 'name' ? 'asc' : 'desc';
    applySorting(column, newOrder);
  };

  const handleDeleteProduct = async (productId: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      const result = await removeProduct(productId);
      if (result.success) {
        toast.success('Product deleted successfully');
      } else {
        toast.error(result.error || 'Failed to delete product');
      }
    }
  };

  const handleExportCSV = () => {
    const exportData = filteredProducts.map(p => ({
      Name: p.name,
      SKU: p.sku,
      Category: p.category,
      Price: p.price,
      'Cost Price': p.costPrice,
      Stock: p.stock,
      Status: getStockStatus(p.stock, p.lowStockThreshold),
      'Created At': new Date(p.createdAt).toLocaleDateString(),
    }));
    exportToCSV(exportData, 'products');
    toast.success('Products exported successfully');
  };

  const categories = ['Electronics', 'Accessories'];

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Inventory</h1>
              <p className="text-muted-foreground mt-1">Manage your products</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleExportCSV}
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </Button>
              <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Add Product
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add New Product</DialogTitle>
                  </DialogHeader>
                  <AddProductForm onSuccess={() => setAddDialogOpen(false)} />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Filters */}
          <Card className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <select
                  value={selectedCategory}
                  onChange={e => handleCategoryFilter(e.target.value)}
                  className="px-3 py-2 border border-input rounded-md bg-background text-foreground"
                >
                  <option value="">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          {/* Products Table */}
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead
                      onClick={() => handleSort('name')}
                      className="cursor-pointer hover:bg-muted"
                    >
                      Product Name
                    </TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead
                      onClick={() => handleSort('price')}
                      className="cursor-pointer hover:bg-muted"
                    >
                      Price
                    </TableHead>
                    <TableHead
                      onClick={() => handleSort('stock')}
                      className="cursor-pointer hover:bg-muted"
                    >
                      Stock
                    </TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : paginatedProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No products found
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedProducts.map(product => {
                      const stockStatus = getStockStatus(product.stock, product.lowStockThreshold);
                      const statusColor = {
                        'in-stock': 'bg-green-100 text-green-800',
                        'low-stock': 'bg-orange-100 text-orange-800',
                        'out-of-stock': 'bg-red-100 text-red-800',
                      }[stockStatus];

                      return (
                        <TableRow key={product.id}>
                          <TableCell className="font-medium">{product.name}</TableCell>
                          <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                          <TableCell>{formatCurrency(product.price)}</TableCell>
                          <TableCell>{product.stock} units</TableCell>
                          <TableCell>
                            <span className={`text-xs font-semibold px-2 py-1 rounded ${statusColor}`}>
                              {stockStatus === 'in-stock' && 'In Stock'}
                              {stockStatus === 'low-stock' && 'Low Stock'}
                              {stockStatus === 'out-of-stock' && 'Out of Stock'}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Dialog open={editDialogOpen && editingProduct === product.id} onOpenChange={open => {
                                setEditDialogOpen(open);
                                if (!open) setEditingProduct(null);
                              }}>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setEditingProduct(product.id)}
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                  <DialogHeader>
                                    <DialogTitle>Edit Product</DialogTitle>
                                  </DialogHeader>
                                  <EditProductForm
                                    product={product}
                                    onSuccess={() => setEditDialogOpen(false)}
                                  />
                                </DialogContent>
                              </Dialog>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteProduct(product.id)}
                              >
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between p-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                Showing {paginatedProducts.length} of {filteredProducts.length} products
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => changePage(pagination.currentPage - 1, pagination.pageSize)}
                  disabled={pagination.currentPage === 1}
                >
                  Previous
                </Button>
                <span className="flex items-center px-3 text-sm">
                  Page {pagination.currentPage}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => changePage(pagination.currentPage + 1, pagination.pageSize)}
                  disabled={pagination.currentPage * pagination.pageSize >= filteredProducts.length}
                >
                  Next
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
