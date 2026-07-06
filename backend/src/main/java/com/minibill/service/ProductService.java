package com.minibill.service;

import com.minibill.dto.ProductRequest;
import com.minibill.dto.ProductResponse;
import com.minibill.exception.ConflictException;
import com.minibill.exception.ResourceNotFoundException;
import com.minibill.model.Category;
import com.minibill.model.Product;
import com.minibill.repository.CategoryRepository;
import com.minibill.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public Page<ProductResponse> getProducts(String search, Pageable pageable) {
        Page<Product> products = productRepository.searchActiveProducts(search, pageable);
        return products.map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public ProductResponse getProductDtoById(UUID id) {
        Product product = getProductById(id);
        return mapToResponse(product);
    }

    @Transactional(readOnly = true)
    public Product getProductById(UUID id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));
    }

    public ProductResponse createProduct(ProductRequest request) {
        if (productRepository.existsBySku(request.getSku())) {
            throw new ConflictException("SKU already exists: " + request.getSku());
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + request.getCategoryId()));

        Product product = Product.builder()
                .name(request.getName())
                .sku(request.getSku())
                .price(request.getPrice())
                .taxPercent(request.getTaxPercent() != null ? request.getTaxPercent() : java.math.BigDecimal.ZERO)
                .stock(request.getStock())
                .category(category)
                .active(request.isActive())
                .build();

        Product savedProduct = productRepository.save(product);
        return mapToResponse(savedProduct);
    }

    public ProductResponse updateProduct(UUID id, ProductRequest request) {
        Product product = getProductById(id);

        if (productRepository.existsBySkuAndIdNot(request.getSku(), id)) {
            throw new ConflictException("SKU already exists: " + request.getSku());
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + request.getCategoryId()));

        product.setName(request.getName());
        product.setSku(request.getSku());
        product.setPrice(request.getPrice());
        if (request.getTaxPercent() != null) {
            product.setTaxPercent(request.getTaxPercent());
        }
        product.setStock(request.getStock());
        product.setCategory(category);
        product.setActive(request.isActive());

        Product updatedProduct = productRepository.save(product);
        return mapToResponse(updatedProduct);
    }

    public void softDeleteProduct(UUID id) {
        Product product = getProductById(id);
        product.setActive(false);
        productRepository.save(product);
    }

    private ProductResponse mapToResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .sku(product.getSku())
                .price(product.getPrice())
                .taxPercent(product.getTaxPercent())
                .stock(product.getStock())
                .categoryId(product.getCategory().getId())
                .categoryName(product.getCategory().getName())
                .active(product.isActive())
                .build();
    }
}
