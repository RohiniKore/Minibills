package com.minibill.service;

import com.minibill.dto.CategoryRequest;
import com.minibill.exception.ConflictException;
import com.minibill.exception.ResourceNotFoundException;
import com.minibill.model.Category;
import com.minibill.repository.CategoryRepository;
import com.minibill.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public CategoryService(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<Category> getCategories(boolean activeOnly) {
        if (activeOnly) {
            return categoryRepository.findByActiveTrue();
        }
        return categoryRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Category getCategoryById(UUID id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));
    }

    public Category createCategory(CategoryRequest request) {
        if (categoryRepository.existsByName(request.getName())) {
            throw new ConflictException("Category name already exists: " + request.getName());
        }

        Category category = Category.builder()
                .name(request.getName())
                .description(request.getDescription())
                .defaultGstPercent(request.getDefaultGstPercent() != null ? request.getDefaultGstPercent() : java.math.BigDecimal.ZERO)
                .active(request.isActive())
                .build();

        return categoryRepository.save(category);
    }

    public Category updateCategory(UUID id, CategoryRequest request) {
        Category category = getCategoryById(id);

        if (categoryRepository.existsByNameAndIdNot(request.getName(), id)) {
            throw new ConflictException("Category name already exists: " + request.getName());
        }

        // If trying to deactivate, check if there are active products
        if (!request.isActive() && category.isActive() && productRepository.existsByCategoryIdAndActiveTrue(id)) {
            throw new ConflictException("Cannot deactivate category that has active products associated with it");
        }

        category.setName(request.getName());
        category.setDescription(request.getDescription());
        if (request.getDefaultGstPercent() != null) {
            category.setDefaultGstPercent(request.getDefaultGstPercent());
        }
        category.setActive(request.isActive());

        return categoryRepository.save(category);
    }

    public void softDeleteCategory(UUID id) {
        Category category = getCategoryById(id);

        if (productRepository.existsByCategoryIdAndActiveTrue(id)) {
            throw new ConflictException("Cannot delete/deactivate category because it contains active products");
        }

        category.setActive(false);
        categoryRepository.save(category);
    }
}
