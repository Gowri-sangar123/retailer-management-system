import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useProducts } from '@/hooks/useProducts';
import { Product } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const productSchema = z.object({
  name: z.string().min(2, 'Product name is required'),
  sku: z.string().min(1, 'SKU is required'),
  category: z.string().min(1, 'Category is required'),
  price: z.number().min(0.01, 'Price must be greater than 0'),
  costPrice: z.number().min(0, 'Cost price must be positive'),
  stock: z.number().min(0, 'Stock must be non-negative'),
  lowStockThreshold: z.number().min(0, 'Threshold must be non-negative'),
  description: z.string().optional(),
  tags: z.string().optional(),
  isActive: z.boolean().optional(),
});

type ProductFormInputs = z.infer<typeof productSchema>;

interface EditProductFormProps {
  product: Product;
  onSuccess: () => void;
}

export const EditProductForm = ({ product, onSuccess }: EditProductFormProps) => {
  const { editProduct, loading } = useProducts();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormInputs>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: product.price,
      costPrice: product.costPrice,
      stock: product.stock,
      lowStockThreshold: product.lowStockThreshold,
      description: product.description,
      tags: product.tags.join(', '),
      isActive: product.isActive,
    },
  });

  const onSubmit = async (data: ProductFormInputs) => {
    const result = await editProduct(product.id, {
      ...product,
      name: data.name,
      sku: data.sku,
      category: data.category,
      price: data.price,
      costPrice: data.costPrice,
      stock: data.stock,
      lowStockThreshold: data.lowStockThreshold,
      description: data.description || '',
      tags: data.tags ? data.tags.split(',').map(t => t.trim()) : [],
      isActive: data.isActive !== false,
    });

    if (result.success) {
      toast.success('Product updated successfully');
      onSuccess();
    } else {
      toast.error(result.error || 'Failed to update product');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="text-sm font-medium block mb-1">Product Name</label>
        <Input
          {...register('name')}
          placeholder="e.g., Wireless Headphones"
          className={errors.name ? 'border-destructive' : ''}
        />
        {errors.name && <p className="text-xs text-destructive mt-1">{errors.name.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium block mb-1">SKU</label>
          <Input
            {...register('sku')}
            placeholder="e.g., WH-001"
            className={errors.sku ? 'border-destructive' : ''}
          />
          {errors.sku && <p className="text-xs text-destructive mt-1">{errors.sku.message}</p>}
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Category</label>
          <select
            {...register('category')}
            className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
          >
            <option value="">Select Category</option>
            <option value="Electronics">Electronics</option>
            <option value="Accessories">Accessories</option>
          </select>
          {errors.category && <p className="text-xs text-destructive mt-1">{errors.category.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium block mb-1">Price ($)</label>
          <Input
            {...register('price', { valueAsNumber: true })}
            type="number"
            step="0.01"
            placeholder="0.00"
            className={errors.price ? 'border-destructive' : ''}
          />
          {errors.price && <p className="text-xs text-destructive mt-1">{errors.price.message}</p>}
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Cost Price ($)</label>
          <Input
            {...register('costPrice', { valueAsNumber: true })}
            type="number"
            step="0.01"
            placeholder="0.00"
            className={errors.costPrice ? 'border-destructive' : ''}
          />
          {errors.costPrice && <p className="text-xs text-destructive mt-1">{errors.costPrice.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium block mb-1">Stock Quantity</label>
          <Input
            {...register('stock', { valueAsNumber: true })}
            type="number"
            placeholder="0"
            className={errors.stock ? 'border-destructive' : ''}
          />
          {errors.stock && <p className="text-xs text-destructive mt-1">{errors.stock.message}</p>}
        </div>

        <div>
          <label className="text-sm font-medium block mb-1">Low Stock Threshold</label>
          <Input
            {...register('lowStockThreshold', { valueAsNumber: true })}
            type="number"
            placeholder="0"
            className={errors.lowStockThreshold ? 'border-destructive' : ''}
          />
          {errors.lowStockThreshold && <p className="text-xs text-destructive mt-1">{errors.lowStockThreshold.message}</p>}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium block mb-1">Description</label>
        <textarea
          {...register('description')}
          placeholder="Product description..."
          rows={4}
          className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
        />
      </div>

      <div>
        <label className="text-sm font-medium block mb-1">Tags (comma-separated)</label>
        <Input
          {...register('tags')}
          placeholder="e.g., wireless, audio, premium"
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          {...register('isActive')}
          type="checkbox"
          id="isActive"
          className="rounded border-input"
        />
        <label htmlFor="isActive" className="text-sm text-muted-foreground">
          Active
        </label>
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Updating...
          </>
        ) : (
          'Update Product'
        )}
      </Button>
    </form>
  );
};
