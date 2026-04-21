import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useProducts } from '@/hooks/useProducts';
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
});

type ProductFormInputs = z.infer<typeof productSchema>;

interface AddProductFormProps {
  onSuccess: () => void;
}

export const AddProductForm = ({ onSuccess }: AddProductFormProps) => {
  const { createProduct, loading } = useProducts();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const {
    register,
    handleSubmit,
    formState: { errors },
    trigger,
    watch,
  } = useForm<ProductFormInputs>({
    resolver: zodResolver(productSchema),
    mode: 'onChange',
  });

  const formData = watch();

  const handleStepOne = async () => {
    const isValid = await trigger(['name', 'sku', 'category']);
    if (isValid) setStep(2);
  };

  const handleStepTwo = async () => {
    const isValid = await trigger(['price', 'costPrice', 'stock', 'lowStockThreshold']);
    if (isValid) setStep(3);
  };

  const handleStepThree = async () => {
    const isValid = await trigger(['description', 'tags']);
    if (isValid) setStep(4);
  };

  const onSubmit = async (data: ProductFormInputs) => {
    const result = await createProduct({
      name: data.name,
      sku: data.sku,
      category: data.category,
      price: data.price,
      costPrice: data.costPrice,
      stock: data.stock,
      lowStockThreshold: data.lowStockThreshold,
      images: [],
      description: data.description || '',
      tags: data.tags ? data.tags.split(',').map(t => t.trim()) : [],
      isActive: true,
    });

    if (result.success) {
      toast.success('Product created successfully');
      onSuccess();
    } else {
      toast.error(result.error || 'Failed to create product');
    }
  };

  return (
    <div className="space-y-6">
      {/* Step Indicator */}
      <div className="flex justify-between">
        {[1, 2, 3, 4].map(s => (
          <div
            key={s}
            className={`flex-1 h-2 mx-1 rounded-full transition-colors ${
              s <= step ? 'bg-primary' : 'bg-muted'
            }`}
          />
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="space-y-4">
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

            <Button onClick={handleStepOne} className="w-full">
              Continue
            </Button>
          </div>
        )}

        {/* Step 2: Pricing & Stock */}
        {step === 2 && (
          <div className="space-y-4">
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

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                Back
              </Button>
              <Button onClick={handleStepTwo} className="flex-1">
                Continue
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Details */}
        {step === 3 && (
          <div className="space-y-4">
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

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                Back
              </Button>
              <Button onClick={handleStepThree} className="flex-1">
                Review
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: Review */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="bg-muted p-4 rounded-lg space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Product:</span>
                <span className="font-medium">{formData.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">SKU:</span>
                <span className="font-medium">{formData.sku}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Price:</span>
                <span className="font-medium">${formData.price}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Stock:</span>
                <span className="font-medium">{formData.stock} units</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(3)} className="flex-1">
                Back
              </Button>
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Product'
                )}
              </Button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
