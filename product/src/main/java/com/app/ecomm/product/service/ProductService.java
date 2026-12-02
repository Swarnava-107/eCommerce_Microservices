package com.app.ecomm.product.service;

import com.app.ecomm.product.dto.ProductRequest;
import com.app.ecomm.product.dto.ProductResponse;
import com.app.ecomm.product.model.Product;
import com.app.ecomm.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    public ProductResponse addProduct(ProductRequest productRequest) {
        Product product = new Product();
        updateProductFromRequest(product, productRequest);
        Product savedProduct = productRepository.save(product);
        return mapToProductResponse(savedProduct);
    }

    public List<ProductResponse> getAllProducts() {
        return productRepository.findByActiveTrue().stream()
                .map(this::mapToProductResponse)
                .collect(Collectors.toList());
    }

    public Optional<ProductResponse> getProductById(Long id) {
        return productRepository.findById(id)
                .filter(Product::getActive)
                .map(this::mapToProductResponse);
    }

    public boolean reduceStock(Long productId, Integer quantity) {

        return productRepository.findById(productId)
                .filter(Product::getActive)
                .filter(product ->
                        product.getProductStockQuantity() >= quantity)
                .map(product -> {
                    product.setProductStockQuantity(
                            product.getProductStockQuantity() - quantity
                    );

                    productRepository.save(product);
                    return true;
                })
                .orElse(false);
    }

    public Optional<ProductResponse> updateProduct(Long id, ProductRequest productRequest) {
        return productRepository.findById(id)
                .map(existingProduct -> {
                    updateProductFromRequest(existingProduct, productRequest);
                    Product savedProduct = productRepository.save(existingProduct);
                    return mapToProductResponse(savedProduct);
                });
    }

    public boolean deleteProduct(Long id) {
        return productRepository.findById(id)
                .map(product -> {
                    product.setActive(false);
                    productRepository.save(product);
                    return true;
                }).orElse(false);
    }

    public List<ProductResponse> searchProducts(String keyword) {
        return productRepository.searchProducts(keyword).stream()
                .map(this::mapToProductResponse)
                .collect(Collectors.toList());
    }



    private void updateProductFromRequest(Product product, ProductRequest productRequest) {
        product.setProductName(productRequest.getProductName());
        product.setProductDescription(productRequest.getProductDescription());
        product.setProductPrice(productRequest.getProductPrice());
        product.setProductCategory(productRequest.getProductCategory());
        product.setProductStockQuantity(productRequest.getProductStockQuantity());
        product.setProductImage(productRequest.getProductImage());

    }

    private ProductResponse mapToProductResponse(Product savedProduct) {
        ProductResponse productResponse = new ProductResponse();
        productResponse.setId(savedProduct.getId());
        productResponse.setProductName(savedProduct.getProductName());
        productResponse.setProductDescription(savedProduct.getProductDescription());
        productResponse.setProductPrice(savedProduct.getProductPrice());
        productResponse.setProductCategory(savedProduct.getProductCategory());
        productResponse.setProductImage(savedProduct.getProductImage());
        productResponse.setProductStockQuantity(savedProduct.getProductStockQuantity());
        productResponse.setActive(savedProduct.getActive());
        return productResponse;
    }
}
