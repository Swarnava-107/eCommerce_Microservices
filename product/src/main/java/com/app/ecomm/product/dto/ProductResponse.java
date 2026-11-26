package com.app.ecomm.product.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductResponse {
    private Long id;
    private String productName;
    private String productDescription;
    private BigDecimal productPrice;
    private String productCategory;
    private String productImage;
    private Integer productStockQuantity;
    private boolean active;
}
