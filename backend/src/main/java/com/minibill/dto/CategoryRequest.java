package com.minibill.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class CategoryRequest {

    @NotBlank(message = "Category name is required")
    private String name;

    private String description;

    @DecimalMin(value = "0.0", message = "Default GST percent cannot be negative")
    private BigDecimal defaultGstPercent = BigDecimal.ZERO;

    private boolean active = true;
}
