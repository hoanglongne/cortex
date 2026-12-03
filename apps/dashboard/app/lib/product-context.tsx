'use client';

import { createContext, useContext } from 'react';
import { DEFAULT_PRODUCT, productById, type Product } from './products';

export const ProductContext = createContext<{ product: Product; setProduct: (id: string) => void }>({
    product: productById(DEFAULT_PRODUCT),
    setProduct: () => undefined,
});

export const useProduct = () => useContext(ProductContext);
