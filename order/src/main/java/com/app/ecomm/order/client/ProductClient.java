package com.app.ecomm.order.client;

import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
public class ProductClient {

    @Value("${product.service.url}")
    private String productServiceUrl;

    private final RestClient.Builder restClientBuilder;

    public ProductResponse getProductById(Long productId) {

        return restClientBuilder
                .baseUrl(productServiceUrl)
                .build()
                .get()
                .uri("/api/products/{id}", productId)
                .retrieve()
                .body(ProductResponse.class);
    }

    public boolean reduceStock(Long productId, Integer quantity) {

        try {
            restClientBuilder
                    .baseUrl(productServiceUrl)
                    .build()
                    .put()
                    .uri(uriBuilder -> uriBuilder
                            .path("/api/products/{id}/reduce-stock")
                            .queryParam("quantity", quantity)
                            .build(productId))
                    .retrieve()
                    .toBodilessEntity();

            return true;

        } catch (org.springframework.web.client.RestClientException e) {
            return false;
        }
    }

    @Data
    public static class ProductResponse {
        private Long id;
        private String productName;
        private BigDecimal productPrice;
        private Integer productStockQuantity;
        private boolean active;
    }
}